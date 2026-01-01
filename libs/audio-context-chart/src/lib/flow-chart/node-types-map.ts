import { AudioNodeType } from '../nodes/common/type';
import { Type } from '@angular/core';
import {
  MediaStreamAudioSourceNodeChartComponent
} from '../nodes/media-stream-audio-source/media-stream-audio-source-node/media-stream-audio-source-node';
import { IAudioContext, MediaStreamAudioSourceNode, IAudioNode } from 'standardized-audio-context';
import { AudioNodePersistent } from '@ng-noisy-playground/audio-context-chart';

export interface AudioNodeFactory {
  ({audioContext, persistentData}: {audioContext: IAudioContext; persistentData: AudioNodePersistent}): IAudioNode<IAudioContext>;
}

export const nodeTypesMap: Record<AudioNodeType, {
  component: Type<MediaStreamAudioSourceNodeChartComponent>;
}> = {
  [AudioNodeType.MediaStreamAudioSourceNode]: {
    component: MediaStreamAudioSourceNodeChartComponent,
  }
}
