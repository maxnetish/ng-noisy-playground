import {
  Component,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { TuiRoot } from '@taiga-ui/core';
import {
  Chart,
} from '@ng-noisy-playground/audio-context-chart';

@Component({
  imports: [RouterModule, TuiRoot, Chart],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {

}
