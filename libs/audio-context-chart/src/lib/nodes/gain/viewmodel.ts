import { AudioNodeChartModel } from '../common/viewmodel';
import { IAudioContext, IGainNode, IMediaStreamAudioSourceNode } from 'standardized-audio-context';
import { NodeDestinationInfo } from '../common/connection';
import { GainNodeOptions } from './persistent';

export class GainNodeChartModel extends AudioNodeChartModel {
  constructor(
    override id: string,
    override options: GainNodeOptions,
    override audioNode?: IGainNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    super(id, options, audioNode, destination);
  }

  override dispose() {
    // empty
  }

  override clone(patch?: Partial<GainNodeChartModel>): GainNodeChartModel {
    const cloned = new GainNodeChartModel(
      patch?.id || this.id,
      patch?.options || this.options,
      patch?.audioNode || this.audioNode,
      patch?.destination || this.destination,
    );
    return cloned;
  }
}
