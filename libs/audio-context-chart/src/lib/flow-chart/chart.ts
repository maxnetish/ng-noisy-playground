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
import { AudioNodeType } from '../nodes/common/type';
import { FlowCard } from '../flow-card/flow-card';
import { TuiButton, TuiGroup, TuiHint } from '@taiga-ui/core';
import { appNanoId } from '../utils/id';

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule, NgComponentOutlet, FlowCard, TuiButton, TuiGroup, TuiHint],
  providers: [FlowChartStore],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  // readonly audioContext = input<IAudioContext>();

  protected readonly store = inject(FlowChartStore);

  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
  protected readonly EFMarkerType = EFMarkerType;
  protected readonly nodeTypesMap = nodeTypesMap;

  protected addSourceNode() {
    this.store.addMediaStreamAudioSourceNode({
      type: AudioNodeType.MediaStreamAudioSourceNode,
      id: appNanoId(),
      // deviceId: undefined,
      constraints: {},
      destination: [
        // {
        //   id: CONTEXT_DESTINATION,
        //   outputIndex: 0,
        //   inputIndex: 0,
        // },
      ],
    });
  }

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
