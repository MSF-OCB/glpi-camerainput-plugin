'use strict';

describe('Camera Input plugin', () => {
   beforeEach(() => {
      jest.resetModules();
      document.body.innerHTML = '<main></main>';
      window.GlpiPluginCameraInput = null;
      global.__cameraInputTest.stop.mockClear();
   });

   function loadPlugin() {
      require('../../js/camerainput.js');
      document.dispatchEvent(new Event('DOMContentLoaded'));
      return window.GlpiPluginCameraInput;
   }

   test('creates one camera button for global search', () => {
      document.querySelector('main').innerHTML = `
         <div class="input-group">
            <input name="globalsearch" type="text">
         </div>`;

      const instance = loadPlugin();
      expect(instance).toBeTruthy();
      expect(document.querySelectorAll('.camera-input')).toHaveLength(1);

      instance.scanRoot(document);
      expect(document.querySelectorAll('.camera-input')).toHaveLength(1);
   });

   test('adds buttons to supported asset fields', () => {
      document.querySelector('main').innerHTML = `
         <form>
            <div><input name="serial" type="text"></div>
            <div><input name="otherserial" type="text"></div>
            <div><input name="uuid" type="text"></div>
         </form>`;

      loadPlugin();
      expect(document.querySelectorAll('.camera-input')).toHaveLength(3);
   });

   test('applies detected values as text and dispatches events', () => {
      document.querySelector('main').innerHTML = `
         <form><div><input name="serial" type="text"></div></form>`;
      const instance = loadPlugin();
      const input = document.querySelector('input[name="serial"]');
      const inputListener = jest.fn();
      const changeListener = jest.fn();
      input.addEventListener('input', inputListener);
      input.addEventListener('change', changeListener);

      const video = document.querySelector('#camera-input-viewport video');
      video._cameraInputContext = {
         inputElement: input,
         container: input.parentElement,
         autoSubmit: false,
         detectCallback: null,
      };

      instance.applyDetectedValue(video, '  ABC-123  ');
      expect(input.value).toBe('  ABC-123  ');
      expect(inputListener).toHaveBeenCalledTimes(1);
      expect(changeListener).toHaveBeenCalledTimes(1);
   });

   test('stops all active media tracks', () => {
      const instance = loadPlugin();
      instance.stream = global.__cameraInputTest.stream;
      instance.stopCamera();
      expect(global.__cameraInputTest.stop).toHaveBeenCalledTimes(1);
      expect(instance.stream).toBeNull();
   });

   test('ignores disabled and readonly inputs', () => {
      document.querySelector('main').innerHTML = `
         <form>
            <div><input name="serial" disabled type="text"></div>
            <div><input name="otherserial" readonly type="text"></div>
         </form>`;

      loadPlugin();
      expect(document.querySelectorAll('.camera-input')).toHaveLength(0);
   });
});
