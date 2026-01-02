import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import {
  EFConnectionBehavior,
  EFConnectionType,
  EFMarkerType,
  FFlowModule,
} from '@foblex/flow';
import { calculateFlowChartLayout } from './calculate-layout';
import { nodeTypesMap } from './node-types-map';
import { NgComponentOutlet } from '@angular/common';
import { CONTEXT_DESTINATION, FlowChartStore } from './store';
import { AudioNodeType } from '../nodes/common/type';
import { nanoid } from 'nanoid';
import { FlowCard } from '../flow-card/flow-card';

interface NodeConnection {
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

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule, NgComponentOutlet, FlowCard],
  providers: [FlowChartStore],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  // readonly audioContext = input<IAudioContext>();

  protected readonly store = inject(FlowChartStore);

  protected readonly connections = computed(() => {
    const result: NodeConnection[] = [];

    this.store.chartNodes().forEach((entry) => {
      (entry.persistentData.destination || []).forEach((oneDestination) => {
        result.push({
          output: {
            outputNodeId: entry.id,
            outputIndex: oneDestination.outputIndex,
            outputId: `${entry.id}-${oneDestination.outputIndex}`,
          },
          input: {
            inputNodeId: oneDestination.id,
            inputIndex: oneDestination.inputIndex,
            inputId: `${oneDestination.id}-${oneDestination.inputIndex}`,
          },
          id: `${entry.id}-${oneDestination.inputIndex}-${oneDestination.id}-${oneDestination.inputIndex}`,
        });
      });
    });

    return result;
  });

  protected readonly layout = computed(() => {
    return calculateFlowChartLayout({
      nodes: this.store.chartNodes().map((entry) => entry.persistentData),
    });
  });

  protected readonly layoutByNode = computed(() => {
    return this.layout().nodes.reduce((acc, entry) => {
      return {
        ...acc,
        [entry.id]: { ...entry },
      };
    }, {} as Record<string, ReturnType<typeof calculateFlowChartLayout>['nodes'][number]>);
  });

  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
  protected readonly EFMarkerType = EFMarkerType;
  protected readonly nodeTypesMap = nodeTypesMap;

  protected addSourceNode() {
    this.store.addMediaStreamAudioSourceNode({
      type: AudioNodeType.MediaStreamAudioSourceNode,
      id: nanoid(),
      destination: [
        {
          id: CONTEXT_DESTINATION,
          outputIndex: 0,
          inputIndex: 0,
        },
      ],
    });
  }
}
