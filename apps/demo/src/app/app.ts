import {
  Component,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { TuiRoot } from '@taiga-ui/core';
import {
  AudioNodePersistent,
  AudioNodeType,
  Chart,
} from '@ng-noisy-playground/audio-context-chart';
import { nanoid } from 'nanoid';
import { AudioContext } from 'standardized-audio-context';

@Component({
  imports: [RouterModule, TuiRoot, Chart],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Experiments
  protected readonly chartPersistentModel: AudioNodePersistent[] = [
    {
      id: nanoid(),
      type: AudioNodeType.MediaStreamAudioSourceNode,
      destination: [
      ],
    },
  ];

  protected readonly audioContext = new AudioContext();

}
