import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import {
  EFConnectionBehavior,
  EFConnectionType, EFMarkerType,
  FFlowModule
} from '@foblex/flow';
import { IPoint } from '@foblex/2d';
import { AudioNodePersistent } from '../nodes/common/persistent';
import { calculateFlowChartLayout } from './calculate-layout';
import { nodeTypesMap } from './node-types-map';
import { NgComponentOutlet } from '@angular/common';
import { IAudioContext } from 'standardized-audio-context';

interface NodeConnection {
  id: string;
  output: {
    outputNodeId: string;
    outputIndex: number;
  };
  input: {
    inputNodeId: string;
    inputIndex: number;
  };
}

interface NodeWithPosition extends AudioNodePersistent {
  position: IPoint;
}

@Component({
  selector: 'mx-chart',
  imports: [
    FFlowModule,
    NgComponentOutlet,
  ],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  readonly persistentModel = model<AudioNodePersistent[]>([]);
  readonly audioContext = input<IAudioContext>();

  protected readonly connections = computed(() => {
    const result: NodeConnection[] = [];

    this.persistentModel().forEach((entry) => {
      (entry.destination || []).forEach((oneDestination) => {
        result.push({
          output: {
            outputNodeId: entry.id,
            outputIndex: oneDestination.outputIndex,
          },
          input: {
            inputNodeId: oneDestination.id,
            inputIndex: oneDestination.inputIndex,
          },
          id: `${entry.id}-${oneDestination.inputIndex}-${oneDestination.id}-${oneDestination.inputIndex}`,
        });
      });
    });

    return result;
  });

  protected readonly layout = computed(() => {
    return calculateFlowChartLayout({ nodes: this.persistentModel() });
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
}
