import { AudioNodeChartModel } from '../common/viewmodel';
import { IAudioContext, IAudioDestinationNode } from 'standardized-audio-context';
import { AudioDestinationNodeOptions } from './persistent';
import { NodeDestinationInfo } from '../common/connection';

export class AudioDestinationNodeChartModel extends AudioNodeChartModel {
  constructor(
    override id: string,
    override options: AudioDestinationNodeOptions,
    override audioNode?: IAudioDestinationNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    super(id, options, audioNode);
    this.destination = destination || [];
  }

  dispose() { /* empty */ }

  override clone(patch?: Partial<AudioDestinationNodeChartModel>): AudioDestinationNodeChartModel {
    const cloned = new AudioDestinationNodeChartModel(
      patch?.id || this.id,
      patch?.options || this.options,
      patch?.audioNode || this.audioNode,
      patch?.destination || this.destination,
    );
    return cloned;
  }
}
