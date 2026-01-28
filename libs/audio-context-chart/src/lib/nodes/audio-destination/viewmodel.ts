import { AudioNodeChartModel } from '../common/viewmodel';
import { IAudioContext, IAudioDestinationNode } from 'standardized-audio-context';
import { AudioDestinationNodePersistent } from './persistent';
import { NodeDestinationInfo } from '../common/connection';

export class AudioDestinationNodeChartModel extends AudioNodeChartModel {
  constructor(
    override id: string,
    override persistentData: AudioDestinationNodePersistent,
    override audioNode?: IAudioDestinationNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    super(id, persistentData, audioNode);
    this.destination = destination || [];
  }

  dispose() { /* empty */ }

  override clone(options?: Partial<AudioDestinationNodeChartModel>): AudioDestinationNodeChartModel {
    const cloned = new AudioDestinationNodeChartModel(
      options?.id || this.id,
      options?.persistentData || this.persistentData,
      options?.audioNode || this.audioNode,
      options?.destination || this.destination,
    );
    return cloned;
  }
}
