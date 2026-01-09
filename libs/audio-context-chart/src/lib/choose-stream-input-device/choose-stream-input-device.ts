import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { TuiButton, TuiDataList, TuiDataListComponent, TuiDropdown } from '@taiga-ui/core';
import { TuiChevron } from '@taiga-ui/kit';

@Component({
  selector: 'mx-choose-stream-input-device',
  imports: [
    TuiButton,
    TuiChevron,
    TuiDataListComponent,
    TuiDropdown,
    TuiDataList,
  ],
  templateUrl: './choose-stream-input-device.html',
  styleUrl: './choose-stream-input-device.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChooseStreamInputDevice {
  protected readonly chooseDeviceDropdownOpen = model(false);
  readonly label = input<string>('Choose sound device');
  readonly availableDevices = input<MediaDeviceInfo[]>([]);
  readonly chosen = output<MediaDeviceInfo>();

  protected chooseDevice(device: MediaDeviceInfo) {
    this.chooseDeviceDropdownOpen.set(false);
    this.chosen.emit(device);
  }
}
