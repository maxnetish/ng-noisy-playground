import { AudioNodePersistent } from './persistent';

export interface AudioNodeViewmodel<T extends AudioNodePersistent> {
  persistentData: T;
  audioNode?: AudioNode;
}
