import { AudioNodeOptions } from './persistent';
import { IAudioContext, IAudioNode } from 'standardized-audio-context';
import { NodeDestinationInfo } from './connection';

export abstract class AudioNodeChartModel {

  destination: NodeDestinationInfo[] = [];

  constructor(
    public id: string,
    /**
     * Persistent audio node options.
     */
    public options: AudioNodeOptions,
    public audioNode?: IAudioNode<IAudioContext>,
    destination?: NodeDestinationInfo[],
  ) {
    if (destination) {
      this.destination = destination;
    }
  }

  abstract dispose(): void;

  abstract clone(patch?: Partial<AudioNodeChartModel>): AudioNodeChartModel;

}
