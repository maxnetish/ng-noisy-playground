import { ChangeDetectionStrategy, Component, computed, effect } from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import { GainNodeChartModel } from '../viewmodel';
import { TuiButton, TuiNumberFormat, TuiNumberFormatSettings, TuiTextfield } from '@taiga-ui/core';
import { TuiChip, TuiInputSlider } from '@taiga-ui/kit';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { takeUntil } from 'rxjs';
import { GainNodeOptions } from '../persistent';

@Component({
  imports: [
    TuiButton,
    TuiChip,
    TuiTextfield,
    TuiInputSlider,
    FormsModule,
    TuiNumberFormat,
    ReactiveFormsModule,
  ],
  templateUrl: './gain-node.html',
  styleUrl: './gain-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GainNodeChartComponent extends ChartAudioNodeBase {

  private readonly gainNodeChartModel = computed(() => {
    return this.nodeData() as GainNodeChartModel;
  });

  protected readonly gainFormControl = new FormControl<number>(1);

  protected readonly gainNumberFormat: Partial<TuiNumberFormatSettings> = {
    precision: 2,
    decimalMode: 'pad',
  };

  constructor() {
    super();

    // bind gain control with node options
    effect(() => {
      const nodeModel = this.gainNodeChartModel();
      // Why not use value from GainNode.gain.value?
      // GainNode.gain.value is not exact same as setted.
      const gainFromStore = typeof nodeModel?.options.gain === 'number'
        ? nodeModel?.options.gain
        : 1;
      const gainValue = this.gainFormControl.value;

      if (gainValue !== gainFromStore) {
        this.gainFormControl.setValue(gainFromStore);
      }
    });

    // update node options after change in gain control
    this.gainFormControl.valueChanges.pipe(
      takeUntil(this.unsubscribe$),
    ).subscribe((gainValue) => {
      const nodeModel = this.gainNodeChartModel();
      // Why not use value from GainNode.gain.value?
      // GainNode.gain.value is not exact same as setted.
      const gainFromStore = typeof nodeModel?.options.gain === 'number'
        ? nodeModel?.options.gain
        : 1;

      if (typeof gainValue === 'number' && gainValue !== gainFromStore) {
        // set audio node value
        if (nodeModel.audioNode) {
          nodeModel.audioNode.gain.value = gainValue;
        }
        const updatedOptions: GainNodeOptions = {
          ...nodeModel.options,
          gain: gainValue,
        };
        // update persistent node options
        this.store.updateNodeOptions({
          options: updatedOptions,
        });
      }
    });

  }

  protected deleteNode() {
    const model = this.nodeData();
    if (model?.id) {
      this.store.removeNode({ id: model.id });
    }
  }

}
