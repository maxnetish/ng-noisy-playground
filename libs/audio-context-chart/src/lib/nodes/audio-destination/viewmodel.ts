import { AudioNodeChartModel } from '../common/viewmodel';
import { IAudioContext, IAudioDestinationNode } from 'standardized-audio-context';
import { AudioDestinationNodePersistent } from './persistent';

export class AudioDestinationNodeChartModel extends AudioNodeChartModel {
  constructor(
    override id: string,
    override persistentData: AudioDestinationNodePersistent,
    override audioNode?: IAudioDestinationNode<IAudioContext>,
  ) {
    super(id, persistentData, audioNode);
  }

  dispose() { /* empty */ }
}
