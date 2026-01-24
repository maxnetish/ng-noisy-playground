import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AudioNodeChartModel } from '../nodes/common/viewmodel';
import { EFConnectableSide, FFlowModule } from '@foblex/flow';
import { nodeTypesMap } from '../flow-chart/node-types-map';
import { TuiIcon } from '@taiga-ui/core';
import { serializeToConnectionNestId } from '../utils/connection-id';
import { GraphRankDirection } from '../utils/graph';

const inputConnectableSideByRankdir: Record<GraphRankDirection, EFConnectableSide> = {
  LR: EFConnectableSide.LEFT,
  RL: EFConnectableSide.RIGHT,
  TB: EFConnectableSide.TOP,
  BT: EFConnectableSide.BOTTOM,
}

const outputConnectableSideByRankdir: Record<GraphRankDirection, EFConnectableSide> = {
  LR: EFConnectableSide.RIGHT,
  RL: EFConnectableSide.LEFT,
  TB: EFConnectableSide.BOTTOM,
  BT: EFConnectableSide.TOP,
}

@Component({
  selector: 'mx-flow-card',
  imports: [FFlowModule, TuiIcon],
  templateUrl: './flow-card.html',
  styleUrl: './flow-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlowCard {
  readonly nodeData = input<AudioNodeChartModel>();
  /**
   * Graph orientation
   */
  readonly graphRankdir = input<GraphRankDirection>('LR');

  protected readonly inputNestConnectableSide = computed((): EFConnectableSide => {
    return inputConnectableSideByRankdir[this.graphRankdir()];
  });

  protected readonly outputNestConnectableSide = computed((): EFConnectableSide => {
    return outputConnectableSideByRankdir[this.graphRankdir()];
  });

  protected readonly nodeTypeInfo = computed(() => {
    const nodeData = this.nodeData();
    return nodeData ? nodeTypesMap[nodeData.persistentData.type] : null;
  });

  protected readonly inputNests = computed(() => {
    const numberOfInputs =
      this.nodeData()?.audioNode?.numberOfInputs ||
      this.nodeTypeInfo()?.numberOfInputs ||
      0;
    const nodeId = this.nodeData()?.id || 'UNKNOWN';
    const result: string[] = [];
    for (let inputIndex = 0; inputIndex < numberOfInputs; inputIndex++) {
      result.push(serializeToConnectionNestId({
        nodeId,
        connectionIndex: inputIndex,
      }));
    }
    return result;
  });

  protected readonly outputNests = computed(() => {
    const numberOfOutputs =
      this.nodeData()?.audioNode?.numberOfOutputs ||
      this.nodeTypeInfo()?.numberOfOutputs ||
      0;
    const nodeId = this.nodeData()?.id || 'UNKNOWN';
    const result: string[] = [];
    for (let outputIdex = 0; outputIdex < numberOfOutputs; outputIdex++) {
      result.push(serializeToConnectionNestId({
        nodeId,
        connectionIndex: outputIdex,
      }));
    }
    return result;
  });
}
