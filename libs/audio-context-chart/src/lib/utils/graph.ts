/**
 * Direction for rank nodes. Can be
 * TB, BT, LR, or RL,
 * where T = top, B = bottom, L = left, and R = right.
 * @see GraphLabel.rankdir
 */
export type GraphRankDirection = 'TB' | 'BT' | 'LR' | 'RL';

export const graphRankDirectionMap: Record<GraphRankDirection, { label: string }> = {
  LR: {
    label: 'Left to right',
  },
  RL: {
    label: 'Right to left',
  },
  TB: {
    label: 'Top to bottom',
  },
  BT: {
    label: 'Bottom to top',
  },
}
