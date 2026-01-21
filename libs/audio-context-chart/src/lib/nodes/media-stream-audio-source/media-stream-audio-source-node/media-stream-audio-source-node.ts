import {
  ChangeDetectionStrategy,
  Component,
  computed, inject,
  model, signal,
} from '@angular/core';
import { ChartAudioNodeBase } from '../../common/chart-audio-node-base/chart-audio-node-base';
import {
  TUI_CONFIRM,
  TuiChip, TuiFade, TuiConfirmData
} from '@taiga-ui/kit';
import { TuiButton, TuiDialog } from '@taiga-ui/core';
import { FormsModule } from '@angular/forms';
import { computedStreamTracks } from '@maxnetish/media-devices';
import { MediaStreamTrackForm } from '../media-stream-track-form/media-stream-track-form';
import { AudioNodeType } from '../../common/type';
import { MediaStreamAudioSourceNodeChartModel } from '../viewmodel';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';

@Component({
  imports: [
    TuiButton,
    TuiDialog,
    FormsModule,
    MediaStreamTrackForm,
    TuiChip,
    TuiFade,
  ],
  templateUrl: './media-stream-audio-source-node.html',
  styleUrl: './media-stream-audio-source-node.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaStreamAudioSourceNodeChartComponent extends ChartAudioNodeBase {
  private readonly dialogs = inject(TuiResponsiveDialogService);

  protected readonly settingsOpen = model(false);
  protected readonly chosenMediaTrack = signal<MediaStreamTrack | undefined>(undefined);

  protected readonly mediaStreamAudioSourceNode = computed(() => {
    return (this.nodeData() as MediaStreamAudioSourceNodeChartModel)?.audioNode || null;
  });

  protected readonly mediaStream = computed(() => {
    return this.mediaStreamAudioSourceNode()?.mediaStream || null;
  });

  protected readonly mediaTracks = computedStreamTracks({ mediaStreamSignal: this.mediaStream });

  protected readonly mediaTracksInfo = computed(() => {
    return (this.mediaTracks() || [])
      .map((entry) => {
        return {
          track: entry,
          statusAppearance: entry.readyState === 'live' ? 'positive' : 'negative',
          mutedStateIcon: entry.enabled ? '@tui.volume' : '@tui.volume-x',
        };
      });
  });

  constructor() {
    super();
  }

  protected readonly chooseDeviceDropdownOpen = model(false);

  protected async applyTrackSettings($event: MediaTrackConstraints, track:  MediaStreamTrack) {
    try {
      console.log('apply track constraints: ', $event);
      // В Хроме track.applyConstraints не работает
      //  см. https://issues.chromium.org/issues/390804131
      //  Предлагается пересоздавать стрим через getUserMedia
      // const result = await track.applyConstraints($event);
      const nodeData = this.nodeData()!;
      await this.store.updateMediaStreamAudioSourceNode({
        type: AudioNodeType.MediaStreamAudioSourceNode,
        id: nodeData.id,
        constraints: $event,
        destination: nodeData.persistentData.destination,
      });
      this.settingsOpen.set(false);
    } catch (e) {
      console.warn('Apply track settings failed.', e);
    }
  }

  protected openTrackSettings(entry: MediaStreamTrack) {
    this.chosenMediaTrack.set(entry);
    this.settingsOpen.set(true);
  }

  protected toggleTrackMuted(entry: MediaStreamTrack) {
    entry.enabled = !entry.enabled;
    // TODO В фаерфоксе это не работает, MediaTrack не перехватывает события,
    //  инициированные через dispatchEvent
    // см. https://bugzilla.mozilla.org/show_bug.cgi?id=1473457
    // баг открыт в 2018
    entry.dispatchEvent(new Event('change', {
      bubbles: false,
      composed: false,
      cancelable: false,
    }));
  }

  protected deleteNode() {
    this.dialogs.open<boolean>(TUI_CONFIRM, {
      label: 'Delete node?',
      size: 's',
      bar: true,
      data: {
        content: 'Will delete node and its connections.',
        yes: 'Delete',
        no: 'Cancel',
      } as TuiConfirmData,
    }).subscribe((confirm) => {
      const nodeData = this.nodeData();
      if (confirm && nodeData) {
        this.store.removeNode({
          id: nodeData.id,
        });
      }
    });

  }
}
