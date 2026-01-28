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

export interface NodeDestinationInfo {
  id: string;
  outputIndex: number;
  inputIndex: number;
}
