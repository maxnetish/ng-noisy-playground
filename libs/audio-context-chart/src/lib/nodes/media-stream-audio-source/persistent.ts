import { AudioNodeType } from '../common/type';
import { AudioNodeOptions } from '../common/persistent';

export interface MediaStreamAudioSourceNodePersistent extends AudioNodeOptions {
  type: AudioNodeType.MediaStreamAudioSourceNode;
  constraints: MediaTrackConstraints;
}
