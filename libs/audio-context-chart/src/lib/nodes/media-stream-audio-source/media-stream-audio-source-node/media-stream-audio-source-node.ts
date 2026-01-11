import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  model,
} from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import {
  TuiBadge,
  TuiStatus,
} from '@taiga-ui/kit';
import { TuiButton, TuiDialog, TuiHint, TuiTitle } from '@taiga-ui/core';
import { FormsModule } from '@angular/forms';
import { MediaDevicesService, computedStreamTracks } from '@maxnetish/media-devices';
import { MediaStreamAudioSourceNodePersistent } from '../persistent';
import { IAudioContext, IMediaStreamAudioSourceNode } from 'standardized-audio-context';
import { JsonPipe } from '@angular/common';
import { ChooseStreamInputDevice } from '../../../choose-stream-input-device/choose-stream-input-device';
import { MediaStreamTrackForm } from '../media-stream-track-form/media-stream-track-form';

@Component({
  imports: [
    TuiBadge,
    TuiStatus,
    TuiTitle,
    TuiButton,
    TuiDialog,
    FormsModule,
    JsonPipe,
    ChooseStreamInputDevice,
    TuiHint,
    MediaStreamTrackForm,
  ],
  templateUrl: './media-stream-audio-source-node.html',
  styleUrl: './media-stream-audio-source-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaStreamAudioSourceNodeChartComponent extends ChartAudioNodeBase {
  protected readonly settingsOpen = model(false);

  protected readonly mediaDevicesService = inject(MediaDevicesService);

  protected readonly audioInputDevices = computed(() => {
    return this.mediaDevicesService.mediaDevicesList().filter((entry) => {
      return (
        entry.kind === 'audioinput' &&
        entry.deviceId &&
        entry.deviceId !== 'default'
      );
    });
  });

  protected readonly mediaStreamAudioSourceNodeData = computed(() => {
    return (
      (this.nodeData()
        ?.persistentData as MediaStreamAudioSourceNodePersistent) || null
    );
  });

  protected readonly mediaStreamAudioSourceNode = computed(() => {
    return this.nodeData()?.audioNode as IMediaStreamAudioSourceNode<IAudioContext> || null;
  });

  protected readonly mediaStream = computed(() => {
    return this.mediaStreamAudioSourceNode()?.mediaStream || null;
  });

  protected readonly mediaTracks = computedStreamTracks({ mediaStreamSignal: this.mediaStream });

  protected readonly mediaTracksInfo = computed(() => {
    // DEBUG
    console.log('compute mediaTracksInfo');
    return (this.mediaTracks() || [])
      .map((entry) => {
        return {
          id: entry.id,
          name: entry.label,
          enabled: entry.enabled,
          muted: entry.muted,
          readyState: entry.readyState,
        };
      });
  });

  protected readonly mediaTracksMuted = computed(() => {
    return !this.mediaTracks().every((entry) => {
      return entry.enabled;
    });
  });

  protected readonly mutedStateIcon = computed(() => {
    if (this.mediaTracksMuted()) {
      return '@tui.volume-x';
    }
    return '@tui.volume';
  });

  protected readonly mediaTracksActiveState = computed(() => {
    return this.mediaTracks().every((entry) => entry.readyState === 'live');
  });

  protected readonly mediaTracksStatusAppearance = computed(() => {
    if (this.mediaTracksActiveState()) {
      return 'positive';
    }
    return 'negative';
  });

  protected readonly chosenDevice = computed(() => {
    const tracks = this.mediaTracks();
    const devices = this.mediaDevicesService.mediaDevicesList();
    if (tracks.length && devices.length) {
      const trackSettings = tracks[0].getSettings();
      const deviceId = trackSettings.deviceId;
      const foundDevice = devices.find((entry) => entry.deviceId === deviceId);
      return foundDevice || null;
    }
    return null;
  });

  constructor() {
    super();
  }

  protected applySettings() {
    this.settingsOpen.set(false);
  }

  protected toggleMute() {
    const muted = this.mediaTracksMuted();
    const tracks = this.mediaTracks();
    tracks.forEach((entry) => {
      entry.enabled = muted;
      // TODO В фаерфоксе это не работает, MediaTrack не перехватывает события,
      //  инициированные через dispatchEvent
      // см. https://bugzilla.mozilla.org/show_bug.cgi?id=1473457
      // баг открыт в 2018
      const foo = entry.dispatchEvent(new Event('change', {
        bubbles: false,
        composed: false,
        cancelable: false,
      }));
      console.log(foo);
    });
  }

  protected readonly chooseDeviceDropdownOpen = model(false);

  protected chooseDevice(device: MediaDeviceInfo) {
    this.chooseDeviceDropdownOpen.set(false);
    console.log('Chosen device', device);
  }

  protected chosenInputDevice(device: MediaDeviceInfo) {
    const mediaStreamAudioSourceNodeData = this.mediaStreamAudioSourceNodeData();
    if (mediaStreamAudioSourceNodeData.deviceId !== device.deviceId) {
      this.store.updateMediaStreamAudioSourceNode({
        ...mediaStreamAudioSourceNodeData,
        deviceId: device.deviceId,
      });
    }
  }

  protected async applyTrackSettings($event: MediaTrackConstraints, track:  MediaStreamTrack) {
    try {
      console.log('apply track constraints: ', $event);
      // TODO В Хроме это не работает
      //  см. https://issues.chromium.org/issues/390804131
      //  Предлагается пересоздавать стрим через getUserMedia
      const result = await track.applyConstraints($event);
      this.settingsOpen.set(false);
    } catch (e) {
      console.warn('Apply track settings failed.', e);
    }
  }
}
