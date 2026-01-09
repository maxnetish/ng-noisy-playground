import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods, withProps,
  withState,
} from '@ngrx/signals';
import { AudioNodeViewmodel } from '../nodes/common/viewmodel';
import {
  AudioContext,
  IAudioContext,
  IMediaStreamAudioSourceNode,
  isSupported,
  MediaStreamAudioSourceNode, TAudioContextState,
} from 'standardized-audio-context';
import { AudioNodeType } from './../nodes/common/type';
import { computed, effect, inject } from '@angular/core';
import { MediaStreamAudioSourceNodePersistent } from '../nodes/media-stream-audio-source/persistent';
import { NodeConnection } from '../nodes/common/connection';
import { calculateFlowChartLayout } from './calculate-layout';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe } from 'rxjs';
import { MediaDevicesService } from '@maxnetish/media-devices';
import {
  IMinimalBaseAudioContextEventMap,
} from 'standardized-audio-context/src/interfaces/minimal-base-audio-context-event-map';

export const CONTEXT_DESTINATION = 'CONTEXT_DESTINATION';

interface FlowChartState {
  chartNodes: AudioNodeViewmodel[];
  audioContext: IAudioContext | null;
  audioSupported: boolean;
  audioContextState: TAudioContextState | null;
}

const initialState: FlowChartState = {
  chartNodes: [],
  audioContext: null,
  audioSupported: false,
  audioContextState: null,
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
          const destination: AudioNodeViewmodel = {
            id: CONTEXT_DESTINATION,
            persistentData: {
              id: CONTEXT_DESTINATION,
              destination: [],
              type: AudioNodeType.AudioDestinationNode,
            },
            audioNode: audioContext.destination,
          };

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
    return {
      async addMediaStreamAudioSourceNode(
        model: MediaStreamAudioSourceNodePersistent,
      ) {
        const audioContext = store.audioContext();
        if (!audioContext) {
          throw new Error('Missing AudioContext');
        }

        try {
          const stream = await mediaDevicesService.openUserMediaStream({
            deviceId: model.deviceId,
          });

          const audioNode = new MediaStreamAudioSourceNode(audioContext, {
            mediaStream: stream,
          });

          model.destination.forEach((destinationEntry) => {
            const targetNode = store.chartNodes().find((nodeEntry) => nodeEntry.id === destinationEntry.id);
            if (targetNode?.audioNode) {
              audioNode.connect(targetNode.audioNode, destinationEntry.outputIndex, destinationEntry.inputIndex);
            }
          });

          const persistentData = {
            ...model,
          };

          const node: AudioNodeViewmodel = {
            persistentData: persistentData,
            id: model.id,
            audioNode: audioNode,
          };

          patchState(store, (state) => {
            return {
              chartNodes: [...state.chartNodes, node],
            };
          });
        } catch (error) {
          console.warn('Cannot create MediaStreamAudioSourceNode', error);
        }
      },
      async updateMediaStreamAudioSourceNode(
        model: MediaStreamAudioSourceNodePersistent,
      ) {
        const audioContext = store.audioContext();
        if (!audioContext) {
          throw new Error(`Missing AudioContext`);
        }
        const currentNode = store
          .chartNodes()
          .find((entry) => entry.id === model.id);
        if (!currentNode) {
          throw new Error(`Missing node ${model.id}`);
        }
        const currentModel =
          currentNode.persistentData as MediaStreamAudioSourceNodePersistent;

        if (currentNode.audioNode) {
          const currentAudioNode =
            currentNode.audioNode as MediaStreamAudioSourceNode<IAudioContext>;
          (currentModel.destination || []).forEach((entry) => {
            // currentAudioNode.disconnect(entry.outputIndex);
            // DEBUG
            console.log('Disconnect audioNode...');
            currentAudioNode.disconnect();
          });
        }

        let newAudioNode: IMediaStreamAudioSourceNode<IAudioContext>;

        const constraints = {
          deviceId: model.deviceId
            ? {
              exact: model.deviceId,
            }
            : model.deviceId,
          noiseSuppression: false,
          echoCancellation: false,
          autoGainControl: false,
        };

        try {
          if (model.deviceId) {
            const stream = await mediaDevicesService.openUserMediaStream(constraints);
            // DEBUG
            console.log('Opened media stream: ', stream);
            if (stream) {
              // TODO
              //  В Сафари некорректно работает upmix:
              //  стрим из микрофонного входа создается с двумя channels,
              //  но реально звук идет из одного левого канала.
              //  В Хроме, Фаерфоксе такая нода дает выход на оба канала.
              //  Стрим дает моно 1 канал, нода в режиме speaker должна сделать из него два канала
              //  но в Сафари нет.
              //  В сафари надо добавлять явно ChannelMergerNode или GainNode в этом случае.
              newAudioNode = new MediaStreamAudioSourceNode(audioContext, {
                mediaStream: stream,
              });
              model.destination.forEach((entryDestination) => {
                const connectionTarget = store
                  .chartNodes()
                  .find((entryNode) => entryNode.id === entryDestination.id);
                if (connectionTarget?.audioNode) {
                  // DEBUG
                  console.log('Connect new audio node to: ', connectionTarget.audioNode);
                  newAudioNode.connect(
                    connectionTarget.audioNode,
                    entryDestination.outputIndex,
                    entryDestination.inputIndex,
                  );
                }
              });
            }
          }

          patchState(store, (state) => {
            const currentNodeIndex = state.chartNodes.findIndex(
              (entry) => entry.id === model.id,
            );
            const newChartNodes = [
              ...state.chartNodes.slice(0, currentNodeIndex),
              ...state.chartNodes.slice(currentNodeIndex + 1),
            ];
            newChartNodes.push({
              ...currentNode,
              audioNode: newAudioNode,
              persistentData: {
                ...currentModel,
                deviceId: model.deviceId,
              } as MediaStreamAudioSourceNodePersistent,
            });
            return {
              chartNodes: newChartNodes,
            };
          });

        } catch (e) {
          console.warn(`Cannot update node ${model.id}`, e);
        }
      },
    };
  }),
  withComputed((store) => {
    return {
      connections: computed(() => {
        const result: NodeConnection[] = [];

        store.chartNodes().forEach((entry) => {
          (entry.persistentData.destination || []).forEach((oneDestination) => {
            result.push({
              output: {
                outputNodeId: entry.id,
                outputIndex: oneDestination.outputIndex,
                outputId: `${entry.id}-${oneDestination.outputIndex}`,
              },
              input: {
                inputNodeId: oneDestination.id,
                inputIndex: oneDestination.inputIndex,
                inputId: `${oneDestination.id}-${oneDestination.inputIndex}`,
              },
              id: `${entry.id}-${oneDestination.inputIndex}-${oneDestination.id}-${oneDestination.inputIndex}`,
            });
          });
        });

        return result;
      }),
      layoutByNode: computed(() => {
        const layout = calculateFlowChartLayout({
          nodes: store.chartNodes().map((entry) => entry.persistentData),
        });
        return layout.nodes.reduce((acc, entry) => {
          return {
            ...acc,
            [entry.id]: { ...entry },
          };
        }, {} as Record<string, ReturnType<typeof calculateFlowChartLayout>['nodes'][number]>);
      }),
    };
  }),
);
