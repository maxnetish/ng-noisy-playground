import { AudioNodePersistent } from './persistent';
import { IAudioContext, IAudioNode } from 'standardized-audio-context';

// export interface AudioNodeChartModel {
//   id: string;
//   persistentData: AudioNodePersistent;
//   audioNode?: IAudioNode<IAudioContext>;
// }

export abstract class AudioNodeChartModel {
  constructor(
    public id: string,
    public persistentData: AudioNodePersistent,
    public audioNode?: IAudioNode<IAudioContext>,
  ) {
  }

  abstract dispose(): void;

  abstract clone(options?: Partial<AudioNodeChartModel>): AudioNodeChartModel;
}
