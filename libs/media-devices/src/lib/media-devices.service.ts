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
   * Media devices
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

  private enumMediaDevices = async () => {
    const devices = await this.mediaDevices.enumerateDevices();
    this.mediaDevicesList.set(devices);
  }

}
