import { AudioNodeChartModel } from '../common/viewmodel';
import { MediaStreamAudioSourceNodePersistent } from './persistent';
import { IAudioContext, IMediaStreamAudioSourceNode } from 'standardized-audio-context';
import { NodeDestinationInfo } from '../common/connection';

export class MediaStreamAudioSourceNodeChartModel extends AudioNodeChartModel {

  constructor(
    override id: string,
    override persistentData: MediaStreamAudioSourceNodePersistent,
    override audioNode?: IMediaStreamAudioSourceNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    super(id, persistentData, audioNode);
    this.destination = destination || [];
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
      options?.destination || this.destination,
    );
    return cloned;
  }
}
