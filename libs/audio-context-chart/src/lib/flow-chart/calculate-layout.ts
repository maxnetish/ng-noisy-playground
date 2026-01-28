import { AudioNodeOptions } from '../nodes/common/persistent';
import { graphlib, layout } from '@dagrejs/dagre';
import { nodeTypesMap } from './node-types-map';
import { appNanoId } from '../utils/id';
import { GraphRankDirection } from '../utils/graph';
import { AudioNodeChartModel } from '../nodes/common/viewmodel';

export type ChartPlacement = ReturnType<typeof calculateFlowChartLayout>['nodes'][number];

export function calculateFlowChartLayout({nodes, rankdir = 'LR'}: {nodes: AudioNodeChartModel[]; rankdir?: GraphRankDirection}) {
  // Height of absolute elements that places out of node box
  const heightOfNodeExtentionElements = 8;
  const graph = new graphlib.Graph({
    // set to true to get a directed graph and false to get
    // an undirected graph. An undirected graph does not treat
    // the order of nodes in an edge as significant. In other words,
    // g.edge("a", "b") === g.edge("b", "a") for an undirected graph.
    // Default: true
    directed: true,
    // set to true to allow a graph to have multiple edges
    // between the same pair of nodes. Default: false.
    multigraph: true,
    // set to true to allow a graph to have compound
    // nodes - nodes which can be the parent of other nodes.
    compound: false,
  });

  graph.setGraph({
    // Direction for rank nodes. Can be
    // TB, BT, LR, or RL,
    // where T = top, B = bottom, L = left, and R = right.
    rankdir: rankdir,
    // Alignment for rank nodes. Can be
    // UL, UR, DL, or DR,
    // where U = up, D = down, L = left, and R = right.
    // align: 'DL',
    // Type of algorithm to assigns a rank to each node
    // in the input graph. Possible values:
    // network-simplex, tight-tree or longest-path
    ranker: 'network-simplex',
    // Number of pixels that separate nodes horizontally in the layout.
    nodesep: 64,
    // Number of pixels that separate edges horizontally in the layout.
    edgesep: 32,
    // Number of pixels between each rank in the layout.
    ranksep: 64,
    // Number of pixels to use as a margin around the left and right of the graph.
    marginx: 48,
    // Number of pixels to use as a margin around the top and bottom of the graph.
    marginy: 48,
    // If set to greedy, uses a greedy heuristic for finding a feedback arc
    // set for a graph. A feedback arc set is a set of edges that can be
    // removed to make a graph acyclic.
    acyclicer: undefined,
  });

  // Накладываем в dagre graph узлы с размерами
  (nodes || []).forEach((entry) => {
    const nodeTypeInfo = nodeTypesMap[entry.persistentData.type];
    const width = nodeTypeInfo.dimensions.width;
    const height = nodeTypeInfo.dimensions.height + heightOfNodeExtentionElements;
    graph.setNode(entry.id, {
      id: entry.id,
      width,
      height,
    });
  });

  // Туда же покладем ребра
  (nodes || []).forEach((entry) => {
    (entry.destination || []).forEach((oneDestination) => {
      graph.setEdge(entry.id, oneDestination.id, {}, appNanoId(4));
    })
  });

  // Магия
  layout(graph);

  const outGraphInfo = graph.graph();

  // И возвращаем расчет для поддерева
  return {
    nodes: (nodes || []).map((entry) => {
      const graphNode = graph.node(entry.id);
      return {
        id: entry.id,
        // dagre выдает координаты центра узла, но нам нужен левый верхний угол
        x: graphNode.x - graphNode.width / 2,
        y: graphNode.y - graphNode.height / 2,
        width: graphNode.width,
        height: graphNode.height,
      };
    }),
    // Ширина всего (с полями!)
    width: outGraphInfo.width,
    // Высота всего
    height: outGraphInfo.height,
  };
}
