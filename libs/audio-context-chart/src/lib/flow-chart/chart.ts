import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import {
  EFConnectionBehavior,
  EFConnectionType,
  EFMarkerType, FConnectionContent, FCreateConnectionEvent,
  FFlowModule, FReassignConnectionEvent,
} from '@foblex/flow';
import { nodeTypesMap } from './node-types-map';
import { NgComponentOutlet } from '@angular/common';
import { FlowChartStore } from './store';
import { FlowCard } from '../flow-card/flow-card';
import { FlowChartControlPanel } from '../flow-chart-control-panel/flow-chart-control-panel';
import { TuiButton } from '@taiga-ui/core';
import { TUI_CONFIRM, TuiConfirmData } from '@taiga-ui/kit';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule, NgComponentOutlet, FlowCard, FlowChartControlPanel, FConnectionContent, TuiButton],
  providers: [FlowChartStore],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  private readonly dialogs = inject(TuiResponsiveDialogService);
  protected readonly store = inject(FlowChartStore);

  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
  protected readonly EFMarkerType = EFMarkerType;
  protected readonly nodeTypesMap = nodeTypesMap;

  protected handleCreateConnection($event: FCreateConnectionEvent) {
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

  protected handleReassignConnection($event: FReassignConnectionEvent) {
    if ($event.isTargetReassign && $event.oldTargetId && !$event.newTargetId) {
      // remove connection
      this.removeConnection({
        outputId: $event.oldSourceId,
        inputId: $event.oldTargetId,
      });
    }
  }

  private removeConnection({ outputId, inputId }: { outputId: string; inputId: string; }) {
    this.dialogs.open<boolean>(TUI_CONFIRM, {
      label: 'Delete connection?',
      size: 's',
      bar: true,
      data: {
        content: 'Will delete connection.',
        yes: 'Delete',
        no: 'Cancel',
      } as TuiConfirmData,
    }).subscribe((confirm) => {
      if (confirm) {
        this.store.removeConnection({ outputId, inputId });
      }
    });
  }
}
