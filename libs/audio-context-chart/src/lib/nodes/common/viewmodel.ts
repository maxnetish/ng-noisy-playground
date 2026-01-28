import { AudioNodeOptions } from './persistent';
import { IAudioContext, IAudioNode } from 'standardized-audio-context';
import { NodeDestinationInfo } from './connection';

export abstract class AudioNodeChartModel {

  destination: NodeDestinationInfo[] = [];

  constructor(
    public id: string,
    public persistentData: AudioNodeOptions,
    public audioNode?: IAudioNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    if (destination) {
      this.destination = destination;
    }
  }

  abstract dispose(): void;

  abstract clone(options?: Partial<AudioNodeChartModel>): AudioNodeChartModel;
}
