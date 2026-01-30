import { Component, computed, inject, input, model, OnDestroy } from '@angular/core';
import { AudioNodeOptions } from './../persistent';
import { IAudioContext } from 'standardized-audio-context';
import { AudioNodeChartModel } from '../viewmodel';
import { FlowChartStore } from '../../../flow-chart/store';
import { Subject } from 'rxjs';

@Component({
  template: '',
})
export abstract class ChartAudioNodeBase implements OnDestroy {
  protected readonly unsubscribe$ = new Subject();
  protected readonly nodeData = model<AudioNodeChartModel>();
  protected readonly store = inject(FlowChartStore);
  protected readonly nodeStatusAppearance = computed(() => {
    if (this.nodeData()?.audioNode) {
      return 'positive';
    }
    return 'negative';
  })

  ngOnDestroy(): void {
    this.unsubscribe$.next(null);
    this.unsubscribe$.complete();
  }
}
