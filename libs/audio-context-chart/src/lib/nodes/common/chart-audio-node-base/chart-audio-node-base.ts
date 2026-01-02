import { Component, computed, input, model } from '@angular/core';
import { AudioNodePersistent } from './../persistent';
import { IAudioContext } from 'standardized-audio-context';
import { AudioNodeViewmodel } from '../viewmodel';

@Component({
  template: '',
})
export abstract class ChartAudioNodeBase<T extends AudioNodePersistent> {
  protected readonly nodeData = model<AudioNodeViewmodel>();
  protected readonly nodeStatusAppearance = computed(() => {
    if (this.nodeData()?.audioNode) {
      return 'positive';
    }
    return 'negative';
  })
}
