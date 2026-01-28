import { AudioNodeOptions, AudioNodeType } from '@ng-noisy-playground/audio-context-chart';

export interface AudioDestinationNodeOptions extends AudioNodeOptions {
  type: AudioNodeType.AudioDestinationNode;
}
