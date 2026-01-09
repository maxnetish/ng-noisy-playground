export interface NodeConnection {
  id: string;
  output: {
    outputNodeId: string;
    outputIndex: number;
    outputId: string;
  };
  input: {
    inputNodeId: string;
    inputIndex: number;
    inputId: string;
  };
}
