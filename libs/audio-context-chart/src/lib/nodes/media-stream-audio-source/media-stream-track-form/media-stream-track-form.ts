import { ChangeDetectionStrategy, Component, effect, input, output, Signal } from '@angular/core';
import { TuiButton, TuiDataList, TuiNumberFormat, TuiTextfield } from '@taiga-ui/core';
import {
  applyCapabilitiesAndSettingsToForm, capabilityOptionMapping,
  createMediaStreamAudioTrackForm,
  MediaStreamAudioTrackForm, mediaStreamAudioTrackFormToMediaTrackConstraints, MediaStreamAudioTrackSettingMeta,
} from './media-stream-track-form.form';
import { ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TuiChevron, TuiInputNumber, TuiInputSlider, TuiSelect } from '@taiga-ui/kit';
import { TuiStringHandler } from '@taiga-ui/cdk';

@Component({
  selector: 'mx-media-stream-track-form',
  imports: [
    TuiButton,
    ReactiveFormsModule,
    TuiTextfield,
    TuiInputNumber,
    TuiInputSlider,
    TuiChevron,
    TuiDataList,
    TuiSelect,
    TuiNumberFormat,
  ],
  templateUrl: './media-stream-track-form.html',
  styleUrl: './media-stream-track-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaStreamTrackForm {

  readonly commitSettings = output<MediaTrackConstraints>();
  readonly track = input<MediaStreamTrack>();
  protected readonly form = createMediaStreamAudioTrackForm();
  protected readonly formSettingsValue: Signal<MediaStreamAudioTrackForm['value']['settings']> = toSignal(
    this.form.controls.settings.valueChanges.pipe(
      map(() => {
        return this.form.controls.settings.getRawValue();
      }),
    ),
    {
      initialValue: this.form.controls.settings.getRawValue(),
    },
  );

  constructor() {
    effect(() => {
      const track = this.track();

      applyCapabilitiesAndSettingsToForm({
        form: this.form,
        settings: track?.getSettings() || {},
        capabilites: track?.getCapabilities() || {},
      });
    })
  }

  protected readonly optionToLabel: TuiStringHandler<string> = (code) => {
    return capabilityOptionMapping[code] || code;
  }

  protected applySettings() {
    this.commitSettings.emit(mediaStreamAudioTrackFormToMediaTrackConstraints({
      form: this.form,
    }));
  }
}
