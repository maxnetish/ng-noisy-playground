import { AudioNodeType } from './type';

export interface AudioNodePersistent {
  id: string;
  destination: {
    id: string;
    outputIndex: number;
    inputIndex: number;
  }[];
  type: AudioNodeType;
}
