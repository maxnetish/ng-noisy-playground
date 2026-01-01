import { Component, input, model } from '@angular/core';
import { AudioNodePersistent } from './../persistent';
import { IAudioContext } from 'standardized-audio-context';

@Component({
  template: '',
})
export abstract class ChartAudioNodeBase<T extends AudioNodePersistent> {
  readonly nodeData = model<T>();
  readonly audioContext = input<IAudioContext>();
}
