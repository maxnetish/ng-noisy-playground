import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import {
  EFConnectionBehavior,
  EFConnectionType,
  EFMarkerType, FCreateConnectionEvent,
  FFlowModule,
} from '@foblex/flow';
import { nodeTypesMap } from './node-types-map';
import { NgComponentOutlet } from '@angular/common';
import { FlowChartStore } from './store';
import { FlowCard } from '../flow-card/flow-card';
import { FlowChartControlPanel } from '../flow-chart-control-panel/flow-chart-control-panel';

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule, NgComponentOutlet, FlowCard, FlowChartControlPanel],
  providers: [FlowChartStore],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  protected readonly store = inject(FlowChartStore);

  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
  protected readonly EFMarkerType = EFMarkerType;
  protected readonly nodeTypesMap = nodeTypesMap;

  protected addConnection($event: FCreateConnectionEvent) {
    if ($event.fInputId) {
      try {
        this.store.createConnection({
          inputId: $event.fInputId,
          outputId: $event.fOutputId,
        });
      } catch (e) {
        console.warn('Cannot create connection.', e);
      }
    }
  }
}
