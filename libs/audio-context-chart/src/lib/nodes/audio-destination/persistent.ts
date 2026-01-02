import { AudioNodePersistent, AudioNodeType } from '@ng-noisy-playground/audio-context-chart';

export interface AudioDestinationNodePersistent extends AudioNodePersistent {
  type: AudioNodeType.AudioDestinationNode;
}
