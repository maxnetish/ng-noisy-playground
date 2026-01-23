// character that not includes in id uniq strings
const separator = '-';

export function serializeToConnectionNestId({ nodeId, connectionIndex }: { nodeId: string; connectionIndex: number; }) {
  return `${nodeId}${separator}${connectionIndex}`;
}

export function deserializeFromConnectionNestId({ connectionId }: { connectionId: string; }): {
  nodeId: string;
  connectionIndex: number;
} {
  const splitted = connectionId.split(separator, 2);
  return {
    nodeId: splitted[0],
    connectionIndex: parseInt(splitted[1], 10),
  };
}

export function serializeToConnectionId({ sourceNodeId, sourceOutputIndex, sinkNodeId, sinkInputIndex }: {
  sourceNodeId: string;
  sourceOutputIndex: number;
  sinkNodeId: string;
  sinkInputIndex: number
}) {
  const sourceNestId = serializeToConnectionNestId({
    nodeId: sourceNodeId,
    connectionIndex: sourceOutputIndex,
  });
  const sinkNestId = serializeToConnectionNestId({
    nodeId: sinkNodeId,
    connectionIndex: sinkInputIndex,
  });
  return `${sourceNestId}${separator}${sinkNestId}`;
}
