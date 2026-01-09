import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import { TuiTitle } from '@taiga-ui/core';
import { TuiBadge, TuiStatus } from '@taiga-ui/kit';

@Component({
  imports: [TuiTitle, TuiBadge, TuiStatus],
  templateUrl: './audio-destination-node.html',
  styleUrl: './audio-destination-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioDestinationNodeChartComponent extends ChartAudioNodeBase {}
