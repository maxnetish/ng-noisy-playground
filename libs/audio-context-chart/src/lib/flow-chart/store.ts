import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods, withProps,
  withState,
} from '@ngrx/signals';
import { AudioNodeChartModel } from '../nodes/common/viewmodel';
import {
  AudioContext,
  IAudioContext, IAudioNode,
  IMediaStreamAudioSourceNode,
  isSupported,
  MediaStreamAudioSourceNode, TAudioContextState,
} from 'standardized-audio-context';
import { AudioNodeType } from './../nodes/common/type';
import { computed, effect, inject } from '@angular/core';
import { MediaStreamAudioSourceNodeOptions } from '../nodes/media-stream-audio-source/persistent';
import { NodeConnection } from '../nodes/common/connection';
import { calculateFlowChartLayout, ChartPlacement } from './calculate-layout';
import { MediaDevicesService } from '@maxnetish/media-devices';
import {
  IMinimalBaseAudioContextEventMap,
} from 'standardized-audio-context/src/interfaces/minimal-base-audio-context-event-map';
import { MediaStreamAudioSourceNodeChartModel } from '../nodes/media-stream-audio-source/viewmodel';
import { AudioDestinationNodeChartModel } from '../nodes/audio-destination/viewmodel';
import {
  deserializeFromConnectionNestId,
  serializeToConnectionId,
  serializeToConnectionNestId,
} from '../utils/connection-id';
import { GraphRankDirection } from '../utils/graph';
import { AudioNodeOptions } from '../nodes/common/persistent';
import { TUI_CONFIRM, TuiConfirmData } from '@taiga-ui/kit';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';

export const CONTEXT_DESTINATION = 'CONTEXT_DESTINATION';

interface FlowChartState {
  chartNodes: AudioNodeChartModel[];
  audioContext: IAudioContext | null;
  audioSupported: boolean;
  audioContextState: TAudioContextState | null;
  graphRankDirection: GraphRankDirection;
  layoutByNode: Record<string, ReturnType<typeof calculateFlowChartLayout>['nodes'][number]>;
}

const initialState: FlowChartState = {
  chartNodes: [],
  audioContext: null,
  audioSupported: false,
  audioContextState: null,
  graphRankDirection: 'LR',
  layoutByNode: {},
};

export const FlowChartStore = signalStore(
  withState({ ...initialState }),
  withProps((store) => {
    return {
      audioContextListeners: {
        statechange: () => {
          patchState(store, (state) => {
            return {
              audioContextState: state.audioContext?.state || null,
            };
          });
        },
      } as { [K in keyof IMinimalBaseAudioContextEventMap]: (e: IMinimalBaseAudioContextEventMap[K]) => void },
    };
  }),
  withHooks({
    onInit: (store) => {
      // Instantiate audio context
      (async () => {
        const isSupportedResult = await isSupported();
        const audioContextOrNull = isSupportedResult
          ? new AudioContext()
          : null;

        if (audioContextOrNull) {
          Object.entries(store.audioContextListeners).forEach(([eventType, listener]) => {
            audioContextOrNull.addEventListener(eventType, listener, { passive: true });
          });
        }

        patchState(store, {
          audioSupported: isSupportedResult,
          audioContext: audioContextOrNull,
          audioContextState: audioContextOrNull?.state || null,
        });
      })();

      // place destination node from audio context
      effect(() => {
        const audioContext = store.audioContext();
        if (audioContext) {
          const destination = new AudioDestinationNodeChartModel(
            CONTEXT_DESTINATION,
            {
              id: CONTEXT_DESTINATION,
              type: AudioNodeType.AudioDestinationNode,
            },
            audioContext.destination,
          );

          patchState(store, (state) => {
            return {
              chartNodes: [...state.chartNodes, destination],
            };
          });
        }
      });
    },
    onDestroy: (store) => {
      const audioContext = store.audioContext();

      if (audioContext) {
        Object.entries(store.audioContextListeners).forEach(([eventType, listener]) => {
          audioContext.removeEventListener(eventType, listener);
        });
      }
    },
  }),

  withMethods((store) => {
    const mediaDevicesService = inject(MediaDevicesService);
    const dialogs = inject(TuiResponsiveDialogService);
    return {
      /**
       * Add new node and its positions
       * @param nodeModel
       * @param placement
       */
      addNode({ nodeModel, placement }: { nodeModel: AudioNodeChartModel; placement: ChartPlacement }) {
        patchState(store, (state) => {
          return {
            chartNodes: [...state.chartNodes, nodeModel],
            layoutByNode: {
              ...state.layoutByNode,
              [nodeModel.id]: placement,
            },
          };
        });
      },
      /**
       * Update node options (that is persistent node data).
       * Also replace audio node if passed. With replace corresponding connections.
       * @param options
       * @param audioNode
       */
      updateNodeOptions({ options, audioNode }: { options: AudioNodeOptions, audioNode?: IAudioNode<IAudioContext> }) {
        const audioContext = store.audioContext();
        if (!audioContext) {
          throw new Error(`Missing AudioContext`);
        }
        const currentNode = store
          .chartNodes()
          .find((entry) => entry.id === options.id);
        if (!currentNode) {
          throw new Error(`Missing node ${options.id}`);
        }

        // Drop connections from context if we will replace audio node.
        // And establish connections from replacing node
        if (audioNode && currentNode.audioNode) {
          const currentAudioNode = currentNode.audioNode as MediaStreamAudioSourceNode<IAudioContext>;
          (currentNode.destination || []).forEach((entry) => {
            currentAudioNode.disconnect(entry.outputIndex);
          });

          currentNode.destination.forEach((entryDestination) => {
            const connectionTarget = store
              .chartNodes()
              .find((entryNode) => entryNode.id === entryDestination.id);
            if (connectionTarget?.audioNode) {
              audioNode.connect(
                connectionTarget.audioNode,
                entryDestination.outputIndex,
                entryDestination.inputIndex,
              );
            }
          });
        }

        patchState(store, (state) => {
          return {
            chartNodes: [
              ...state.chartNodes.filter((entry) => {
                return entry.id !== options.id;
              }),
              currentNode.clone({
                options: options,
                audioNode: audioNode || currentNode.audioNode,
              }),
            ],
          };
        });
      },
      async addMediaStreamAudioSourceNode({ model, atChartPosition }: {
          model: MediaStreamAudioSourceNodeOptions;
          atChartPosition: ChartPlacement;
        },
      ) {
        const audioContext = store.audioContext();
        if (!audioContext) {
          throw new Error('Missing AudioContext');
        }

        try {
          const stream = await mediaDevicesService.openUserMediaStream(model.constraints);

          const audioNode = new MediaStreamAudioSourceNode(audioContext, {
            mediaStream: stream,
          });

          const persistentData = {
            ...model,
          };

          const node = new MediaStreamAudioSourceNodeChartModel(
            model.id,
            persistentData,
            audioNode,
          );

          this.addNode({
            nodeModel: node,
            placement: atChartPosition,
          });

        } catch (error) {
          console.warn('Cannot create MediaStreamAudioSourceNode', error);
        }
      },
      // Установка constraints не всегда работает. Бразуер может открыть track один хрен
      // по своему. Особенно в хроме не все применяется.
      async updateMediaStreamAudioSourceNode(
        options: MediaStreamAudioSourceNodeOptions,
      ) {
        const audioContext = store.audioContext();
        if (!audioContext) {
          throw new Error(`Missing AudioContext`);
        }
        // extract existing node model in chart
        const currentNodeModel = store
          .chartNodes()
          .find((entry) => entry.id === options.id);
        if (!currentNodeModel) {
          throw new Error(`Missing node ${options.id}`);
        }

        try {
          // We will recreate media stream and audio node because Chrome won't apply contrains without recreating stream
          const stream = await mediaDevicesService.openUserMediaStream({
            ...options.constraints,
          });

          if (!stream) {
            throw new Error('Cannot create MedaiStream');
          }

          // TODO
          //  В Сафари некорректно работает upmix:
          //  стрим из микрофонного входа создается с двумя channels,
          //  но реально звук идет из одного левого канала.
          //  В Хроме, Фаерфоксе такая нода дает выход на оба канала.
          //  Стрим дает моно 1 канал, нода в режиме speaker должна сделать из него два канала
          //  но в Сафари нет.
          //  В сафари надо добавлять явно ChannelMergerNode или GainNode в этом случае.
          const newAudioNode = new MediaStreamAudioSourceNode(audioContext, {
            mediaStream: stream,
          });

          this.updateNodeOptions({
            options: options,
            audioNode: newAudioNode,
          });

        } catch (e) {
          console.warn(`Cannot update node ${options.id}`, e);
        }
      },
      /**
       * Removes node from chart by node id.
       */
      removeNode({ id }: { id: string }) {

        dialogs.open<boolean>(TUI_CONFIRM, {
          label: 'Delete audio node?',
          size: 's',
          bar: true,
          data: {
            content: 'Will delete node and its connections.',
            yes: 'Delete',
            no: 'Cancel',
          } as TuiConfirmData,
        }).subscribe((confirm) => {
          if (!confirm) {
            return;
          }

          const nodeToRemove = (store.chartNodes() || []).find((entry) => entry.id === id);

          if (!nodeToRemove) {
            throw new Error(`Node ${id} not found.`);
          }

          // Remove output connections
          nodeToRemove.destination.forEach((dest) => {
            nodeToRemove.audioNode?.disconnect(dest.outputIndex);
          });

          patchState(store, (state) => {
            const updatedNodes = state.chartNodes
              .filter((entry) => entry !== nodeToRemove)
              .map((entry) => {
                // Remove connections TO removing node
                const updatedDestination = entry.destination
                  .filter((entryDest) => {
                    if (entryDest.id === nodeToRemove.id) {
                      entry.audioNode?.disconnect(entryDest.outputIndex);
                      return false;
                    }
                    return true;
                  });
                return entry.clone({
                  destination: updatedDestination,
                });
              });
            return {
              chartNodes: updatedNodes,
            };
          });

          // dispose
          nodeToRemove.dispose();
        });
      },
      /**
       * Establish new connect
       * @param outputId source connection id
       * @param inputId sink connection id
       */
      createConnection({ outputId, inputId }: { outputId: string; inputId: string; }) {
        // extract source node
        const {
          nodeId: sourceNodeId,
          connectionIndex: sourceOutputIndex,
        } = deserializeFromConnectionNestId({ connectionId: outputId });
        const sourceNodeModel = store.chartNodes().find((entry) => {
          return entry.id === sourceNodeId;
        });
        const sourceAudioNode = sourceNodeModel?.audioNode;

        if (!sourceAudioNode) {
          throw new Error(`Missing audio node ${sourceNodeId}`);
        }

        // extract sink node
        const {
          nodeId: sinkNodeId,
          connectionIndex: sinkInputIndex,
        } = deserializeFromConnectionNestId({ connectionId: inputId });
        const sinkNodeModel = store.chartNodes().find((entry) => {
          return entry.id === sinkNodeId;
        });
        const sinkAudioNode = sinkNodeModel?.audioNode;

        if (!sinkAudioNode) {
          throw new Error(`Missing audio node ${sinkNodeId}`);
        }

        // connect source and sink
        sourceAudioNode.connect(sinkAudioNode, sourceOutputIndex, sinkInputIndex);

        // update store
        patchState(store, (state) => {
          // We should update source node data
          const updatedSourceNode = sourceNodeModel.clone({
            destination: [
              ...sourceNodeModel.destination,
              {
                id: sinkNodeId,
                outputIndex: sourceOutputIndex,
                inputIndex: sinkInputIndex,
              },
            ],
          });

          return {
            chartNodes: state.chartNodes
              .filter((entry) => entry.id !== sourceNodeId)
              .concat(updatedSourceNode),
          };
        });
      },
      /**
       * Change graph direction
       * @see GraphLabel.rankdir
       */
      changeGraphRankDirection({ value }: { value: GraphRankDirection }) {
        if (value !== store.graphRankDirection()) {
          patchState(store, {
            graphRankDirection: value,
          });
          this.autoLayout();
        }
      },
      /**
       * Remove connection between nests with passed id
       * @param outputId
       * @param inputId
       */
      removeConnection({ outputId, inputId }: { outputId: string; inputId: string; }) {
        // extract source node
        const {
          nodeId: sourceNodeId,
          connectionIndex: sourceOutputIndex,
        } = deserializeFromConnectionNestId({ connectionId: outputId });
        const sourceNodeModel = store.chartNodes().find((entry) => {
          return entry.id === sourceNodeId;
        });
        const sourceAudioNode = sourceNodeModel?.audioNode;

        if (!sourceAudioNode) {
          throw new Error(`Missing audio node ${sourceNodeId}`);
        }

        // extract sink node
        const {
          nodeId: sinkNodeId,
          connectionIndex: sinkInputIndex,
        } = deserializeFromConnectionNestId({ connectionId: inputId });
        const sinkNodeModel = store.chartNodes().find((entry) => {
          return entry.id === sinkNodeId;
        });
        const sinkAudioNode = sinkNodeModel?.audioNode;

        if (!sinkAudioNode) {
          throw new Error(`Missing audio node ${sinkNodeId}`);
        }

        // update audio context
        sourceAudioNode.disconnect(sourceOutputIndex);

        // update store
        patchState(store, (state) => {
          // We should update source node data
          const updatedSourceNode = sourceNodeModel.clone({
            destination: [
              ...sourceNodeModel.destination.filter((entry) => {
                return entry.outputIndex !== sourceOutputIndex;
              }),
            ],
          });

          return {
            chartNodes: state.chartNodes
              .filter((entry) => entry.id !== sourceNodeId)
              .concat(updatedSourceNode),
          };
        });
      },
      autoLayout() {
        patchState(store, (state) => {
          const layout = calculateFlowChartLayout({
            nodes: state.chartNodes || [],
            rankdir: state.graphRankDirection,
          });

          const updatedLayout: Record<string, ReturnType<typeof calculateFlowChartLayout>['nodes'][number]> = layout.nodes.reduce((acc, entry) => {
            return {
              ...acc,
              [entry.id]: { ...entry },
            };
          }, {});

          return {
            layoutByNode: updatedLayout,
          };
        });
      },
    };
  }),
  withComputed((store) => {
    return {
      connections: computed(() => {
        const result: NodeConnection[] = [];

        store.chartNodes().forEach((entry) => {
          (entry.destination || []).forEach((oneDestination) => {
            result.push({
              output: {
                outputNodeId: entry.id,
                outputIndex: oneDestination.outputIndex,
                outputId: serializeToConnectionNestId({
                  nodeId: entry.id,
                  connectionIndex: oneDestination.outputIndex,
                }),
              },
              input: {
                inputNodeId: oneDestination.id,
                inputIndex: oneDestination.inputIndex,
                inputId: serializeToConnectionNestId({
                  nodeId: oneDestination.id,
                  connectionIndex: oneDestination.inputIndex,
                }),
              },
              id: serializeToConnectionId({
                sourceNodeId: entry.id,
                sourceOutputIndex: oneDestination.outputIndex,
                sinkNodeId: oneDestination.id,
                sinkInputIndex: oneDestination.inputIndex,
              }),
            });
          });
        });

        return result;
      }),
    };
  }),
);
