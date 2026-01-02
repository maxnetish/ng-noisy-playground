import {
  patchState,
  signalStore,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { AudioNodeViewmodel } from '../nodes/common/viewmodel';
import {
  AudioContext,
  IAudioContext,
  isSupported,
} from 'standardized-audio-context';
import { AudioNodeType } from '@ng-noisy-playground/audio-context-chart';
import { effect } from '@angular/core';
import { MediaStreamAudioSourceNodePersistent } from '../nodes/media-stream-audio-source/persistent';
import { nanoid } from 'nanoid';

export const CONTEXT_DESTINATION = 'CONTEXT_DESTINATION';

interface FlowChartState {
  chartNodes: AudioNodeViewmodel[];
  audioContext: IAudioContext | null;
  audioSupported: boolean;
}

const initialState: FlowChartState = {
  chartNodes: [],
  audioContext: null,
  audioSupported: false,
}

export const FlowChartStore = signalStore(
  withState({...initialState}),
  withHooks({
    onInit: (store) => {
      // Instantiate audio context
      (async () => {
        const isSupportedResult = await isSupported();
        const audioContextOrNull = isSupportedResult
          ? new AudioContext()
          : null;
        patchState(store, {
          audioSupported: isSupportedResult,
          audioContext: audioContextOrNull,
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
          }
          patchState(store, (state) => {
              return {
                chartNodes: [
                  ...state.chartNodes,
                  destination,
                ],
              };
            },
          );
        }
      });

    },
  }),
  withMethods((store) => {
    return {
      addMediaStreamAudioSourceNode(model: MediaStreamAudioSourceNodePersistent) {
        const node: AudioNodeViewmodel = {
          persistentData: {...model},
          id: model.id,
        };
        patchState(store, (state) => {
          return {
            chartNodes: [
              ...state.chartNodes,
              node,
            ],
          };
        });
      },
    }
  }),

)
