import { AudioNodeChartModel } from '../common/viewmodel';
import { IAudioContext, IAudioDestinationNode } from 'standardized-audio-context';
import { AudioDestinationNodePersistent } from './persistent';
import { AudioDestinationNodeChartComponent } from './audio-destination-node/audio-destination-node';

export class AudioDestinationNodeChartModel extends AudioNodeChartModel {
  constructor(
    override id: string,
    override persistentData: AudioDestinationNodePersistent,
    override audioNode?: IAudioDestinationNode<IAudioContext>,
  ) {
    super(id, persistentData, audioNode);
  }

  dispose() { /* empty */ }

  override clone(options?: Partial<AudioDestinationNodeChartModel>): AudioDestinationNodeChartModel {
    const cloned = new AudioDestinationNodeChartModel(
      options?.id || this.id,
      options?.persistentData || this.persistentData,
      options?.audioNode || this.audioNode,
    );
    return cloned;
  }
}
