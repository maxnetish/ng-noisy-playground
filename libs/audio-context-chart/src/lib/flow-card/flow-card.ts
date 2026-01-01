import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AudioNodePersistent } from '@ng-noisy-playground/audio-context-chart';

@Component({
  selector: 'lib-flow-card',
  imports: [],
  templateUrl: './flow-card.html',
  styleUrl: './flow-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlowCard {
  readonly nodeData = input<AudioNodePersistent>();


}
