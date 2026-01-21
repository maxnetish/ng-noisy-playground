import { computed, effect, Signal, signal, WritableSignal } from '@angular/core';

interface MediaStreamTrackEventMapWithCustom extends MediaStreamTrackEventMap {
  'change': Event;
}

const mediaStreamListeners = new WeakMap<MediaStream, { [K in keyof MediaStreamEventMap]: (e: MediaStreamEventMap[K]) => void }>();
const mediaStreamTrackListeners = new WeakMap<MediaStreamTrack, { [K in keyof MediaStreamTrackEventMapWithCustom]: (e: MediaStreamTrackEventMapWithCustom[K]) => void }>();

/**
 * Returns signal of `MediaStreamTrack[]` binded with passed `MediaStream`.
 * Fires after change `MediaStream`, after tracks add or remove, after track events.
 * Should call in `Inject` context, else throws exception.
 */
export function computedStreamTracks({ mediaStreamSignal }: { mediaStreamSignal: Signal<MediaStream | null> }) {
  const tracksSignal = signal<MediaStreamTrack[]>(mediaStreamSignal()?.getTracks() || []);

  // DEBUG
  console.log('tracksSignal after creation: ', tracksSignal());

  // previous stream keep in closure to remove event listeners
  let previousStream: MediaStream | null = null;

  // when fires mediaStreamSignal...
  effect(() => {
    // got media stream
    const mediaStream = mediaStreamSignal();

    // DEBUG
    console.log('mediaStream: ', mediaStream);

    // If there is previous stream, remove event listeners from stream and tracks
    if (previousStream) {
      const previousStreamListeners = mediaStreamListeners.get(previousStream);
      if (previousStreamListeners) {
        Object.entries(previousStreamListeners).forEach(([eventType, listener]) => {
          if (previousStream) {
            previousStream.removeEventListener(eventType as any, listener);
          }
        });
      }
      const previousTracks = previousStream.getTracks();
      previousTracks.forEach((entry) => {
        unbindMediaStreamTrackEvents({ mediaStreamTrack: entry });
      });
    }

    if (mediaStream) {
      const tracks = mediaStream.getTracks();

      // signal media tracks from stream
      tracksSignal.set([...tracks]);

      // DEBUG
      console.log('tracksSignal after change mediaStream: ', tracks);

      // add media stream event listeners to track add/remove tracks
      const addListener = handleTrackAdd({ tracksSignal });
      mediaStream.addEventListener('addtrack', addListener, { passive: true });
      const removeListener = handleTrackRemove({ tracksSignal });
      mediaStream.addEventListener('removetrack', removeListener, { passive: true });
      mediaStreamListeners.set(mediaStream, { addtrack: addListener, removetrack: removeListener });

      // add tracks event listeners
      tracks.forEach((entry) => {
        bindMediaStreamTrackEvents({
          tracksSignal: tracksSignal,
          mediaStreamTrack: entry,
        });
      });
    }

    previousStream = mediaStream;
  });

  return tracksSignal.asReadonly();

}

function bindMediaStreamTrackEvents({ tracksSignal, mediaStreamTrack }: {
  tracksSignal: WritableSignal<MediaStreamTrack[]>;
  mediaStreamTrack: MediaStreamTrack
}) {
  // Use one listener for all events
  const eventListener = handleTrackEvent({ tracksSignal });
  ['mute', 'unmute', 'ended', 'change'].forEach((eventType) => {
    // DEBUG
    console.log('add track listener: ', eventType, mediaStreamTrack);
    mediaStreamTrack.addEventListener(
      eventType,
      eventListener,
      {
        passive: true,
      },
    );
  });
  mediaStreamTrackListeners.set(mediaStreamTrack, {
    ended: eventListener,
    mute: eventListener,
    unmute: eventListener,
    change: eventListener,
  });
}

function unbindMediaStreamTrackEvents({ mediaStreamTrack }: { mediaStreamTrack: MediaStreamTrack }) {
  const mediaTrackListeners = mediaStreamTrackListeners.get(mediaStreamTrack);
  if (mediaTrackListeners) {
    Object.entries(mediaTrackListeners).forEach(([eventType, listener]) => {
      // DEBUG
      console.log('remove track listener: ', eventType, mediaStreamTrack);
      mediaStreamTrack.removeEventListener(eventType, listener);
    });
  }
}

function handleTrackEvent({ tracksSignal }: { tracksSignal: WritableSignal<MediaStreamTrack[]> }) {
  return function(e: Event) {
    // DEBUG
    console.log('Update tracksSignal after MediaStreamTrack event: ', e);
    // just signal
    tracksSignal.update((val) => {
      return [
        ...val,
      ];
    });
  };
}

function handleTrackAdd({ tracksSignal }: { tracksSignal: WritableSignal<MediaStreamTrack[]> }) {
  return function(e: MediaStreamTrackEvent) {
    // signal tracks with new one
    tracksSignal.update((val) => {
      return [
        ...val,
        e.track,
      ];
    });
    // and listen events on new media track
    bindMediaStreamTrackEvents({
      tracksSignal: tracksSignal,
      mediaStreamTrack: e.track,
    });

    // DEBUG
    console.log('tracksSignal after track add: ', tracksSignal());
  };
}

function handleTrackRemove({ tracksSignal }: { tracksSignal: WritableSignal<MediaStreamTrack[]> }) {
  return function(e: MediaStreamTrackEvent) {
    // signal tracks without removed track
    tracksSignal.update((val) => {
      return val.filter((entry) => {
        return entry.id !== e.track.id;
      });
    });
    // and remove listeners from removed track
    unbindMediaStreamTrackEvents({ mediaStreamTrack: e.track });
    // DEBUG
    console.log('tracksSignal after track remove: ', tracksSignal());
  };
}
