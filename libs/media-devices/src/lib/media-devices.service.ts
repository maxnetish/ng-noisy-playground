import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MediaDevicesService {
  private readonly documentRef = inject(DOCUMENT);

  private get mediaDevices() {
    if (this.documentRef?.defaultView?.navigator.mediaDevices) {
      return this.documentRef.defaultView.navigator.mediaDevices;
    }
    throw new Error('Missing mediaDevices: Media Capture and Streams API.');
  }

  /**
   * Media devices.
   *
   * List of {@link MediaDeviceInfo} and {@link InputDeviceInfo}
   */
  readonly mediaDevicesList = signal<MediaDeviceInfo[]>([]);

  constructor() {
    try {
      this.enumMediaDevices();
      this.mediaDevices.addEventListener('devicechange', this.enumMediaDevices);
    } catch (e) {
      throw new Error('Cannot instantiate MediaDevicesService');
    }
  }

  /**
   * Create {@link https://developer.mozilla.org/en-US/docs/Web/API/MediaStream media stream} from input device.
   *
   * default options:
   * * autoGainControl: false
   * * echoCancellation: false
   * * noiseSuppression: false
   *
   */
  openUserMediaStream(options?: MediaTrackConstraints) {
    return this.mediaDevices.getUserMedia({
      audio: {
        autoGainControl: options?.autoGainControl ?? false,
        echoCancellation: options?.echoCancellation ?? false,
        noiseSuppression: options?.noiseSuppression ?? false,
        // default latency is minimal
        // latency: { ideal: 0.0001 },
      },
    });
  }

  private enumMediaDevices = async () => {
    const devices = await this.mediaDevices.enumerateDevices();
    this.mediaDevicesList.set(devices);
  }

}
