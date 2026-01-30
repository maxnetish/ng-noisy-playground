import {
  ChangeDetectionStrategy,
  Component, effect,
  inject, viewChild,
} from '@angular/core';
import {
  EFConnectionBehavior,
  EFConnectionType,
  EFMarkerType, FCreateConnectionEvent, FFlowComponent,
  FFlowModule, FReassignConnectionEvent,
} from '@foblex/flow';
import { nodeTypesMap } from './node-types-map';
import { NgComponentOutlet } from '@angular/common';
import { FlowChartStore } from './store';
import { FlowCard } from '../flow-card/flow-card';
import { FlowChartControlPanel } from '../flow-chart-control-panel/flow-chart-control-panel';
import { TUI_CONFIRM, TuiConfirmData } from '@taiga-ui/kit';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { AudioNodeType } from '../nodes/common/type';
import { appNanoId } from '../utils/id';
import { GainNodeChartModel } from '../nodes/gain/viewmodel';

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule, NgComponentOutlet, FlowCard, FlowChartControlPanel],
  providers: [FlowChartStore],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  private readonly dialogs = inject(TuiResponsiveDialogService);
  protected readonly store = inject(FlowChartStore);

  protected readonly flowComponentRef = viewChild<FFlowComponent>('flowComponentRef');

  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
  protected readonly EFMarkerType = EFMarkerType;
  protected readonly nodeTypesMap = nodeTypesMap;

  constructor() {

    effect(() => {
      if (this.store.audioContext()) {
        // Wait creation of audio context.
        // Nodes will add after audio context instantiation, so calculate layout after...
        this.store.autoLayout();
      }
    });

  }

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

  protected handleAddSourceNode() {
    const placement = this.defaultNewNodePlacement(AudioNodeType.MediaStreamAudioSourceNode);
    const id = appNanoId();
    this.store.addMediaStreamAudioSourceNode({
      model: {
        type: AudioNodeType.MediaStreamAudioSourceNode,
        id,
        constraints: {},
      },
      atChartPosition: {
        ...placement,
        id,
      },
    });
  }

  protected handleAddGainNode() {
    const placement = this.defaultNewNodePlacement(AudioNodeType.GainNode);
    const id = appNanoId();
    const audioContext = this.store.audioContext();

    if (!audioContext) {
      throw new Error('Missing audio context');
    }

    const audioNode = audioContext.createGain();
    const gainNodeChartModel = new GainNodeChartModel(
      id,
      {
        id,
        gain: audioNode.gain.value,
        type: AudioNodeType.GainNode,
      },
      audioNode,
    )

    this.store.addNode({
      nodeModel: gainNodeChartModel,
      placement: {
        ...placement,
        id,
      },
    });
  }

  protected handleFlowLoaded($event: string) {
  }

  private defaultNewNodePlacement(type: AudioNodeType) {
    const boundingBox = this.flowComponentRef()?.getNodesBoundingBox();
    const nodeDimentions = nodeTypesMap[type].dimensions;

    const x = (boundingBox?.x || 0);
    const y = (boundingBox?.y || 0) + (boundingBox?.height || 0) + 64;

    return {
      x,
      y,
      width: nodeDimentions.width,
      height: nodeDimentions.height,
    };
  }
}
