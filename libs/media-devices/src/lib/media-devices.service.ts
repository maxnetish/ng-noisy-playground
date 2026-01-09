import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MediaDevicesService {
  readonly #documentRef = inject(DOCUMENT);

  get #mediaDevices() {
    if (this.#documentRef?.defaultView?.navigator.mediaDevices) {
      return this.#documentRef.defaultView.navigator.mediaDevices;
    }
    throw new Error('Missing mediaDevices: Media Capture and Streams API.');
  }

  get #permissions() {
    if (this.#documentRef?.defaultView?.navigator?.permissions) {
      return this.#documentRef.defaultView.navigator.permissions;
    }
    throw new Error('Missing permissions: Permissions API.');
  }

  readonly #mediaDevicesList = signal<MediaDeviceInfo[]>([]);

  /**
   * Media devices.
   *
   * List of {@link MediaDeviceInfo} and {@link InputDeviceInfo}
   */
  readonly mediaDevicesList = this.#mediaDevicesList.asReadonly();

  constructor() {
    try {
      this.loadMediaDevices();
      // track changes: devices set
      this.#mediaDevices.addEventListener('devicechange', this.loadMediaDevices);
      // track changes: permissions
      // service can be instantiated before permissions granted
      this.#permissions.query({
        // that is permissions for "audio-capture" devices
        name: 'microphone',
      }).then((permissionStatus) => {
        permissionStatus.addEventListener('change', this.#changePermissionListener);
      });
    } catch (e) {
      console.warn('Cannot instantiate MediaDevicesService', e);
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
    const constraints: MediaStreamConstraints = {
      audio: {
        autoGainControl: options?.autoGainControl ?? false,
        echoCancellation: options?.echoCancellation ?? false,
        noiseSuppression: options?.noiseSuppression ?? false,
        ...options,
      },
    };
    // DEBUG
    console.log('getUserMedia with contraints: ', constraints)
    return this.#mediaDevices.getUserMedia(constraints);
  }

  /**
   * Reload media device list
   */
  loadMediaDevices = async (args?: unknown) => {
    const devices = await this.#mediaDevices.enumerateDevices();
    // DEBUG
    console.log('Enum media devices: ', args, devices);
    this.#mediaDevicesList.set(devices);
  }

  #changePermissionListener = (e?: unknown) => {
    // Why setTimeout?
    // Because some browsers (Firefox) update device list async after change permissions
    setTimeout(() => {
      this.loadMediaDevices(e);
    }, 250);
  }

}
