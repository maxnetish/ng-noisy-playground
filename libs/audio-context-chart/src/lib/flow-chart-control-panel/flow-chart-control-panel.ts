import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import {
  TuiButton, TuiDataList,
  TuiGroup, TuiHint,
  TuiTextfield,
} from '@taiga-ui/core';
import { FlowChartStore } from '../flow-chart/store';
import { AudioNodeType } from '../nodes/common/type';
import { appNanoId } from '../utils/id';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TuiChevron, TuiSelect } from '@taiga-ui/kit';
import { GraphRankDirection, graphRankDirectionMap } from '../utils/graph';
import { TuiStringHandler } from '@taiga-ui/cdk';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mx-flow-chart-control-panel',
  imports: [
    TuiButton,
    TuiGroup,
    TuiDataList,
    TuiSelect,
    TuiHint,
    FormsModule,
    ReactiveFormsModule,
    TuiChevron,
    TuiTextfield,
  ],
  templateUrl: './flow-chart-control-panel.html',
  styleUrl: './flow-chart-control-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlowChartControlPanel {
  protected readonly store = inject(FlowChartStore);

  protected readonly graphDirectionControl = new FormControl<GraphRankDirection>('LR');

  private readonly graphDirectionValue = toSignal(
    this.graphDirectionControl.valueChanges,
    {
      initialValue: this.graphDirectionControl.value,
    },
  );

  protected readonly graphDirectionOptions: {
    code: GraphRankDirection;
    label: string;
  }[] = (['LR', 'RL', 'TB', 'BT'] as GraphRankDirection[]).map((dir) => {
    return {
      code: dir,
      label: graphRankDirectionMap[dir]?.label || dir,
    };
  });

  constructor() {
    effect(() => {
      const rankDirection = this.store.graphRankDirection();
      if (rankDirection !== this.graphDirectionControl.value) {
        this.graphDirectionControl.setValue(rankDirection);
      }
    });

    effect(() => {
      this.store.changeGraphRankDirection({ value: this.graphDirectionValue() || 'LR' });
    });
  }

  protected readonly directionToLabel: TuiStringHandler<string> = (direction: string) => {
    return graphRankDirectionMap[direction as GraphRankDirection]?.label || direction;
  };

  protected addSourceNode() {
    this.store.addMediaStreamAudioSourceNode({
      type: AudioNodeType.MediaStreamAudioSourceNode,
      id: appNanoId(),
      constraints: {},
      destination: [],
    });
  }
}
