import { ChangeDetectionStrategy, Component, model, ModelSignal } from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import { MediaStreamAudioSourceNodePersistent } from '../persistent';
import { AudioNodePersistent } from '@ng-noisy-playground/audio-context-chart';

@Component({
  imports: [],
  templateUrl: './media-stream-audio-source-node.html',
  styleUrl: './media-stream-audio-source-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaStreamAudioSourceNodeChartComponent extends ChartAudioNodeBase<MediaStreamAudioSourceNodePersistent> {

}
