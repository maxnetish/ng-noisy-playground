import { AudioNodeChartModel } from '../common/viewmodel';
import { MediaStreamAudioSourceNodePersistent } from './persistent';
import { IAudioContext, IMediaStreamAudioSourceNode } from 'standardized-audio-context';

export class MediaStreamAudioSourceNodeChartModel extends AudioNodeChartModel {

  constructor(
    override id: string,
    override persistentData: MediaStreamAudioSourceNodePersistent,
    override audioNode?: IMediaStreamAudioSourceNode<IAudioContext>,
  ) {
    super(id, persistentData, audioNode);
  }

  dispose() {
    if (this.audioNode) {
      this.audioNode.mediaStream.getTracks().forEach((entry) => {
        entry.stop();
      })
    }
  }

  override clone(options?: Partial<MediaStreamAudioSourceNodeChartModel>): MediaStreamAudioSourceNodeChartModel {
    const cloned = new MediaStreamAudioSourceNodeChartModel(
      options?.id || this.id,
      options?.persistentData || this.persistentData,
      options?.audioNode || this.audioNode,
    );
    return cloned;
  }
}
