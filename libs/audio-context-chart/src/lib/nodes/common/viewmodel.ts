import { AudioNodePersistent } from './persistent';
import { IAudioContext, IAudioNode } from 'standardized-audio-context';

export interface AudioNodeViewmodel {
  id: string;
  persistentData: AudioNodePersistent;
  audioNode?: IAudioNode<IAudioContext>;
}
