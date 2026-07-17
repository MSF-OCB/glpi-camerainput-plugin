'use strict';

window.$ = window.jQuery = require('jquery');
window.isSecureContext = true;
window.alert = jest.fn();
window.requestAnimationFrame = jest.fn();

Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
   configurable: true,
   value: jest.fn().mockResolvedValue(undefined),
});
Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
   configurable: true,
   value: jest.fn(),
});

const stop = jest.fn();
const stream = {
   getTracks: () => [{ stop }],
};

Object.defineProperty(global.navigator, 'mediaDevices', {
   configurable: true,
   value: {
      getUserMedia: jest.fn().mockResolvedValue(stream),
   },
});

window.BarcodeDetector = class BarcodeDetector {
   detect() {
      return Promise.resolve([]);
   }
};

window.bootstrap = {
   Modal: {
      getOrCreateInstance: jest.fn(() => ({
         show: jest.fn(),
         hide: jest.fn(),
      })),
   },
};

global.__cameraInputTest = { stop, stream };
