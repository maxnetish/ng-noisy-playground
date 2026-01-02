import { AudioNodeType } from '../nodes/common/type';
import { Type } from '@angular/core';
import { MediaStreamAudioSourceNodeChartComponent } from '../nodes/media-stream-audio-source/media-stream-audio-source-node/media-stream-audio-source-node';
import {
  IAudioContext,
  MediaStreamAudioSourceNode,
  IAudioNode,
} from 'standardized-audio-context';
import { AudioNodePersistent } from '@ng-noisy-playground/audio-context-chart';
import { AudioDestinationNodeChartComponent } from '../nodes/audio-destination/audio-destination-node/audio-destination-node';

export interface AudioNodeFactory {
  ({
    audioContext,
    persistentData,
  }: {
    audioContext: IAudioContext;
    persistentData: AudioNodePersistent;
  }): IAudioNode<IAudioContext>;
}

export const nodeTypesMap: Record<
  AudioNodeType,
  {
    component: Type<
      | MediaStreamAudioSourceNodeChartComponent
      | AudioDestinationNodeChartComponent
    >;
    dimentions: {
      width: number;
      height: number;
    },
    numberOfInputs?: number;
    numberOfOutputs?: number;
  }
> = {
  [AudioNodeType.MediaStreamAudioSourceNode]: {
    component: MediaStreamAudioSourceNodeChartComponent,
    dimentions: {
      width: 300,
      height: 200,
    },
    numberOfInputs: 0,
    numberOfOutputs: 1,
  },
  [AudioNodeType.AudioDestinationNode]: {
    component: AudioDestinationNodeChartComponent,
    dimentions: {
      width: 200,
      height: 48,
    },
    numberOfInputs: 1,
    numberOfOutputs: 0,
  },
};
