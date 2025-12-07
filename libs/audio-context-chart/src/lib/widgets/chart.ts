import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EFConnectionBehavior, EFConnectionType, FFlowModule } from '@foblex/flow';
import { IPoint } from '@foblex/2d';
import { nanoid } from 'nanoid';

export interface AudioNodeConnection {
  output: {
    node: AudioNode;
    outputIndex: number;
  },
  /**
   * One of inputIndex, paramKey explicitly requires:
   * inputIndex is input of AudioNode;
   * paramKey is property of node to receive AudioParam
   */
  input: {
    node: AudioNode;
    inputIndex?: number;
    paramKey?: string;
  }
}

@Component({
  selector: 'mx-chart',
  imports: [FFlowModule],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chart {
  readonly nodes = input<AudioNode[]>([]);
  readonly connections = input<AudioNodeConnection[]>([]);

  protected readonly mappedNodes = computed(() => {
    const nodes = this.nodes();

    return nodes.map((audioNode) => {

      return {
        id: nanoid(4),
        payload: audioNode,
      };
    });
  });

  protected readonly mappedConnections = computed(() => {
    const mappedNodes = this.mappedNodes();
    const connections = this.connections();

    return connections.map((entry) => {
      const correspondingInputNode = mappedNodes.find((node) => node.payload === entry.input.node);
      const correspondingOutputNode = mappedNodes.find((node) => node.payload === entry.output.node);
      return {
        id: nanoid(4),
        payload: entry,
        outputId: correspondingOutputNode?.id,
        inputId: correspondingInputNode?.id,
      };
    });

  });
  protected readonly EFConnectionType = EFConnectionType;
  protected readonly EFConnectionBehavior = EFConnectionBehavior;
}
