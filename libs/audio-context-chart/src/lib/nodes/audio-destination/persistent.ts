import { AudioNodeOptions, AudioNodeType } from '@ng-noisy-playground/audio-context-chart';

export interface AudioDestinationNodePersistent extends AudioNodeOptions {
  type: AudioNodeType.AudioDestinationNode;
}
