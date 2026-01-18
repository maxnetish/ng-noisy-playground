import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, Signal } from '@angular/core';
import { TuiButton, TuiDataList, TuiNumberFormat, TuiTextfield } from '@taiga-ui/core';
import {
  applyCapabilitiesAndSettingsToForm, capabilityOptionMapping,
  createMediaStreamAudioTrackForm,
  MediaStreamAudioTrackForm, mediaStreamAudioTrackFormToMediaTrackConstraints, MediaStreamAudioTrackSettingMeta,
} from './media-stream-track-form.form';
import { ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TuiChevron, TuiInputNumber, TuiSelect } from '@taiga-ui/kit';
import { TuiStringHandler } from '@taiga-ui/cdk';
import { MediaDevicesService } from '@maxnetish/media-devices';

@Component({
  selector: 'mx-media-stream-track-form',
  imports: [
    TuiButton,
    ReactiveFormsModule,
    TuiTextfield,
    TuiInputNumber,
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
  protected readonly mediaDevicesService = inject(MediaDevicesService);
  protected readonly mediaDeviceOptions = computed(() => {
    return [
      {
        deviceId: '',
        label: 'Any device',
      },
      ...(this.mediaDevicesService.mediaDevicesList() || [])
        .filter((device) => {
          return device.deviceId
            && device.kind === 'audioinput'
            && device.deviceId !== 'default';
        })
        .map((device) => {
          return {
            deviceId: device.deviceId,
            label: device.label,
          };
        }),
    ];
  });

  constructor() {
    this.mediaDevicesService.loadMediaDevices();

    effect(() => {
      const track = this.track();

      applyCapabilitiesAndSettingsToForm({
        form: this.form,
        settings: track?.getSettings() || {},
        capabilites: track?.getCapabilities() || {},
      });
    });
  }

  protected readonly optionSettingToLabel: TuiStringHandler<string> = (code) => {
    return capabilityOptionMapping[code] || code;
  };

  protected readonly deviceToLabel: TuiStringHandler<string> = (deviceId) => {
    return this.mediaDeviceOptions().find((entry) => entry.deviceId === deviceId)?.label || 'Unknown';
  };

  protected applySettings() {
    this.commitSettings.emit(mediaStreamAudioTrackFormToMediaTrackConstraints({
      form: this.form,
    }));
  }
}
