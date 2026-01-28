import { AudioNodeChartModel } from '../common/viewmodel';
import { MediaStreamAudioSourceNodeOptions } from './persistent';
import { IAudioContext, IMediaStreamAudioSourceNode } from 'standardized-audio-context';
import { NodeDestinationInfo } from '../common/connection';

export class MediaStreamAudioSourceNodeChartModel extends AudioNodeChartModel {

  constructor(
    override id: string,
    override options: MediaStreamAudioSourceNodeOptions,
    override audioNode?: IMediaStreamAudioSourceNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    super(id, options, audioNode);
    this.destination = destination || [];
  }

  dispose() {
    if (this.audioNode) {
      this.audioNode.mediaStream.getTracks().forEach((entry) => {
        entry.stop();
      })
    }
  }

  override clone(patch?: Partial<MediaStreamAudioSourceNodeChartModel>): MediaStreamAudioSourceNodeChartModel {
    const cloned = new MediaStreamAudioSourceNodeChartModel(
      patch?.id || this.id,
      patch?.options || this.options,
      patch?.audioNode || this.audioNode,
      patch?.destination || this.destination,
    );
    return cloned;
  }

}
