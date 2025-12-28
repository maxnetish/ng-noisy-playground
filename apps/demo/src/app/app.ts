import {
  Component,
  DOCUMENT,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { interval } from 'rxjs';
import { JsonPipe } from '@angular/common';
import { MediaDevicesService } from '@maxnetish/media-devices';
import { TuiRoot } from '@taiga-ui/core';
import {
  AudioNodePersistent,
  AudioNodeType,
  Chart,
} from '@ng-noisy-playground/audio-context-chart';

@Component({
  imports: [RouterModule, JsonPipe, TuiRoot, Chart],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly documentRef = inject(DOCUMENT);

  protected readonly mediaDevicesService = inject(MediaDevicesService);

  private get windowRef() {
    return this.documentRef.defaultView;
  }

  private audioContext?: AudioContext;

  private readonly audioElementRef =
    viewChild<HTMLAudioElement>('audioElementRef');

  protected title = 'demo';

  protected readonly audioSource = signal<string | null>(null);

  protected readonly audioSourceObject = signal<MediaStream | null>(null);

  protected readonly mediaStats = signal<unknown>(null);

  // protected readonly nodes = signal<AudioNode[]>([]);
  //
  // protected readonly connections = signal<AudioNodeConnection[]>([]);

  protected fileInputChange($event: Event) {
    const eventTarget = $event.target as HTMLInputElement;
    const fileObject = eventTarget.files?.[0];
    if (fileObject && this.windowRef) {
      const fileObjectUrl = this.windowRef.URL.createObjectURL(fileObject);
      this.audioSourceObject.set(null);
      this.audioSource.set(fileObjectUrl || null);
    }
  }

  // Experiments
  protected chartPersistentModel: AudioNodePersistent[] = [
    {
      id: '1000',
      type: AudioNodeType.MediaStreamAudioSourceNode,
      destination: [
        {
          id: '1001',
          inputIndex: 0,
          outputIndex: 0,
        },
      ],
    },
    {
      id: '1001',
      type: AudioNodeType.MediaStreamAudioSourceNode,
      destination: [],
    },
  ];

  async mediaStreamClick($event: PointerEvent) {
    if (!this.windowRef) {
      return;
    }

    if (!this.audioContext) {
      return;
    }

    try {
      // Latency is to match when play stream in html audio.
      // But much better when play directly in AudioContext, without <audio> element.
      const stream = await this.mediaDevicesService.openUserMediaStream();

      // this.audioSource.set(null);
      // this.audioSourceObject.set(stream);

      // Wire stream
      const mediaStreamAudioSourceNode =
        this.audioContext.createMediaStreamSource(stream);
      mediaStreamAudioSourceNode.connect(this.audioContext.destination);

      // We have to call resume() to begin streaming.
      // Required secure context (user must initiate function)
      this.audioContext.resume();

      // this.nodes.set([
      //   mediaStreamAudioSourceNode,
      //   this.audioContext.destination,
      // ]);

      // this.connections.set([
      //   {
      //     output: {
      //       node: mediaStreamAudioSourceNode,
      //       outputIndex: 0,
      //     },
      //     input: {
      //       node: this.audioContext.destination,
      //       inputIndex: 0,
      //     },
      //   }
      // ]);
    } catch (err) {
      console.warn('Cannot create stream', err);
    }
  }

  constructor() {
    interval(1000).subscribe((val) => {
      const stream = this.audioSourceObject();
      if (stream) {
        const track = stream.getTracks()[0] as any;
        const stats = track.stats;
        const statsJson = stats.toJSON();
        this.mediaStats.set(statsJson);
      }
    });

    if (this.windowRef) {
      this.audioContext = new this.windowRef.AudioContext({
        latencyHint: 'interactive',
      });
      // latency ~5ms
      console.log('baseLatency: ', this.audioContext?.baseLatency);
    }

    effect(() => {
      console.log(
        'Media devices: ',
        this.mediaDevicesService.mediaDevicesList()
      );
    });
  }
}
