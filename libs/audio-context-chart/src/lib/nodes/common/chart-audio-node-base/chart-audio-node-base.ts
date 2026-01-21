import { Component, computed, inject, input, model } from '@angular/core';
import { AudioNodePersistent } from './../persistent';
import { IAudioContext } from 'standardized-audio-context';
import { AudioNodeChartModel } from '../viewmodel';
import { FlowChartStore } from '../../../flow-chart/store';

@Component({
  template: '',
})
export abstract class ChartAudioNodeBase {
  protected readonly nodeData = model<AudioNodeChartModel>();
  protected readonly store = inject(FlowChartStore);
  protected readonly nodeStatusAppearance = computed(() => {
    if (this.nodeData()?.audioNode) {
      return 'positive';
    }
    return 'negative';
  })
}
