import { AudioNodeType } from '../common/type';
import { AudioNodePersistent } from '../common/persistent';

export interface MediaStreamAudioSourceNodePersistent extends AudioNodePersistent {
  type: AudioNodeType.MediaStreamAudioSourceNode;
  constraints: MediaTrackConstraints;
}
