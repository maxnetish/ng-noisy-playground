import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import { AudioDestinationNodePersistent } from '../persistent';
import { TuiAppearance, TuiTitle } from '@taiga-ui/core';
import { TuiCardMedium } from '@taiga-ui/layout';
import { TuiBadge, TuiStatus } from '@taiga-ui/kit';

@Component({
  imports: [TuiTitle, TuiAppearance, TuiCardMedium, TuiBadge, TuiStatus],
  templateUrl: './audio-destination-node.html',
  styleUrl: './audio-destination-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioDestinationNodeChartComponent extends ChartAudioNodeBase<AudioDestinationNodePersistent> {}
