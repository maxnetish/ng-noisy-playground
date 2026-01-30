import { AudioNodeType } from '../nodes/common/type';
import { Type } from '@angular/core';
import { MediaStreamAudioSourceNodeChartComponent } from '../nodes/media-stream-audio-source/media-stream-audio-source-node/media-stream-audio-source-node';
import {
  IAudioContext,
  MediaStreamAudioSourceNode,
  IAudioNode,
} from 'standardized-audio-context';
import { AudioNodeOptions } from '@ng-noisy-playground/audio-context-chart';
import { AudioDestinationNodeChartComponent } from '../nodes/audio-destination/audio-destination-node/audio-destination-node';
import { GainNodeChartComponent } from '../nodes/gain/gain-node/gain-node';

export interface AudioNodeFactory {
  ({
    audioContext,
    persistentData,
  }: {
    audioContext: IAudioContext;
    persistentData: AudioNodeOptions;
  }): IAudioNode<IAudioContext>;
}

export const nodeTypesMap: Record<
  AudioNodeType,
  {
    component: Type<
      | MediaStreamAudioSourceNodeChartComponent
      | AudioDestinationNodeChartComponent
    >;
    dimensions: {
      width: number;
      height: number;
    },
    numberOfInputs?: number;
    numberOfOutputs?: number;
  }
> = {
  [AudioNodeType.MediaStreamAudioSourceNode]: {
    component: MediaStreamAudioSourceNodeChartComponent,
    dimensions: {
      width: 300,
      height: 100,
    },
    numberOfInputs: 0,
    numberOfOutputs: 1,
  },
  [AudioNodeType.AudioDestinationNode]: {
    component: AudioDestinationNodeChartComponent,
    dimensions: {
      width: 200,
      height: 64,
    },
    numberOfInputs: 1,
    numberOfOutputs: 0,
  },
  [AudioNodeType.GainNode]: {
    component: GainNodeChartComponent,
    dimensions: {
      width: 200,
      height: 100,
    },
    numberOfInputs: 1,
    numberOfOutputs: 1,
  }
};
