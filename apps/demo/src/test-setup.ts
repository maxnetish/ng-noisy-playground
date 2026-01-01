import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv({
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});

// see https://github.com/ai/nanoid/issues/462
jest.mock('nanoid', () => {
  return {
    nanoid: () => Math.random().toString(),
  };
});

// mock native ResizeObserver
class ResizeObserverMock {
  constructor(public cb: any) {
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserverMock;
