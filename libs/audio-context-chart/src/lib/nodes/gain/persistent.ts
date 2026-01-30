import { AudioNodeOptions } from '../common/persistent';
import { AudioNodeType } from '../common/type';

export interface GainNodeOptions extends AudioNodeOptions {
  type: AudioNodeType.GainNode,
  gain: number;
}
