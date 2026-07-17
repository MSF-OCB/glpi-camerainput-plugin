/*
 -------------------------------------------------------------------------
 Camera Input
 Copyright (C) 2020-2021 by Curtis Conard
 Copyright (C) 2026 MSF-OCB contributors
 -------------------------------------------------------------------------
*/

'use strict';

window.GlpiPluginCameraInput = null;

class CameraInput {
   constructor() {
      this.detector = null;
      this.modal = null;
      this.stream = null;
      this.scanInProgress = false;
      this.lastScanAt = 0;
      this.observer = null;

      this.handleVideoFrame = this.handleVideoFrame.bind(this);
      this.handleMutations = this.handleMutations.bind(this);

      this.init();
   }

   checkSupport() {
      return Boolean(
         window.isSecureContext
         && navigator.mediaDevices
         && typeof navigator.mediaDevices.getUserMedia === 'function'
      );
   }

   initDetector() {
      if (typeof window.BarcodeDetector === 'undefined') {
         if (
            typeof window.barcodeDetectorPolyfill === 'undefined'
            || typeof window.barcodeDetectorPolyfill.BarcodeDetectorPolyfill === 'undefined'
         ) {
            throw new Error('Barcode detector is unavailable');
         }
         window.BarcodeDetector = window.barcodeDetectorPolyfill.BarcodeDetectorPolyfill;
      }

      this.detector = new window.BarcodeDetector();
   }

   initViewport() {
      if (document.getElementById('camera-input-viewport')) {
         return;
      }

      const viewport = document.createElement('div');
      viewport.id = 'camera-input-viewport';
      viewport.className = 'modal fade';
      viewport.tabIndex = -1;
      viewport.setAttribute('aria-hidden', 'true');
      viewport.setAttribute('aria-labelledby', 'camera-input-title');

      viewport.innerHTML = `
         <div class="modal-dialog modal-dialog-centered" role="document">
            <div class="modal-content">
               <div class="modal-header">
                  <h2 class="modal-title fs-4" id="camera-input-title">Camera input</h2>
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
               </div>
               <div class="modal-body p-0">
                  <video autoplay muted playsinline preload="metadata"></video>
                  <div class="camera-input-status visually-hidden" role="status" aria-live="polite"></div>
               </div>
            </div>
         </div>`;

      const target = document.querySelector('main') || document.body;
      target.appendChild(viewport);

      viewport.addEventListener('hidden.bs.modal', () => this.stopCamera());

      if (window.bootstrap && window.bootstrap.Modal) {
         this.modal = window.bootstrap.Modal.getOrCreateInstance(viewport, {
            backdrop: true,
            keyboard: true,
         });
      }
   }

   createCameraInputButton() {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'camera-input btn btn-outline-secondary';
      button.title = 'Camera input';
      button.setAttribute('aria-label', 'Scan a barcode or QR code with the camera');
      button.innerHTML = '<i class="ti ti-camera" aria-hidden="true"></i>';
      return button;
   }

   injectCameraInputButton(inputElement, container = null, autoSubmit = false, detectCallback = null) {
      if (!(inputElement instanceof HTMLInputElement) || inputElement.disabled || inputElement.readOnly) {
         return;
      }

      const owner = container instanceof HTMLElement ? container : inputElement.parentElement;
      const inputKey = this.getInputKey(inputElement);
      const alreadyInjected = owner
         ? Array.from(owner.querySelectorAll('.camera-input')).some((button) => button.dataset.cameraFor === inputKey)
         : false;

      if (!owner || alreadyInjected) {
         return;
      }

      const button = this.createCameraInputButton();
      button.dataset.cameraFor = inputKey;
      owner.appendChild(button);

      button.addEventListener('click', async () => {
         await this.startCamera(inputElement, owner, autoSubmit, detectCallback);
      });
   }

   getInputKey(inputElement) {
      if (!inputElement.dataset.cameraInputKey) {
         inputElement.dataset.cameraInputKey = 'camera-' + Math.random().toString(36).slice(2);
      }
      return inputElement.dataset.cameraInputKey;
   }

   async startCamera(inputElement, container, autoSubmit, detectCallback) {
      this.stopCamera();

      try {
         const constraints = {
            audio: false,
            video: {
               facingMode: { ideal: 'environment' },
               frameRate: { ideal: 10, max: 15 },
               width: { ideal: 1280 },
               height: { ideal: 720 },
            },
         };

         this.stream = await navigator.mediaDevices.getUserMedia(constraints);
         const video = document.querySelector('#camera-input-viewport video');
         if (!(video instanceof HTMLVideoElement)) {
            throw new Error('Camera viewport is unavailable');
         }

         video.srcObject = this.stream;
         video.dataset.targetKey = this.getInputKey(inputElement);
         video._cameraInputContext = { inputElement, container, autoSubmit, detectCallback };

         await video.play();
         this.showModal();
         window.requestAnimationFrame(this.handleVideoFrame);
      } catch (error) {
         this.stopCamera();
         this.showError(error);
      }
   }

   showModal() {
      const viewport = document.getElementById('camera-input-viewport');
      if (!viewport) {
         return;
      }

      if (this.modal) {
         this.modal.show();
         return;
      }

      // Compatibility fallback for older GLPI/Bootstrap integrations.
      if (window.jQuery && typeof window.jQuery.fn.modal === 'function') {
         window.jQuery(viewport).modal('show');
      }
   }

   hideModal() {
      const viewport = document.getElementById('camera-input-viewport');
      if (!viewport) {
         return;
      }

      if (this.modal) {
         this.modal.hide();
         return;
      }

      if (window.jQuery && typeof window.jQuery.fn.modal === 'function') {
         window.jQuery(viewport).modal('hide');
      }
   }

   async handleVideoFrame(timestamp) {
      const video = document.querySelector('#camera-input-viewport video');
      if (!(video instanceof HTMLVideoElement) || !this.stream || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
         if (this.stream) {
            window.requestAnimationFrame(this.handleVideoFrame);
         }
         return;
      }

      // Limit decoder work and prevent concurrent WASM detections.
      if (!this.scanInProgress && timestamp - this.lastScanAt >= 150) {
         this.scanInProgress = true;
         this.lastScanAt = timestamp;

         try {
            const barcodes = await this.detector.detect(video);
            if (Array.isArray(barcodes) && barcodes.length > 0) {
               const value = typeof barcodes[0].rawValue === 'string' ? barcodes[0].rawValue.trim() : '';
               if (value !== '') {
                  this.applyDetectedValue(video, value);
                  return;
               }
            }
         } catch (error) {
            // A transient frame decoding error should not terminate the stream.
            console.debug('Camera Input: frame decoding failed', error);
         } finally {
            this.scanInProgress = false;
         }
      }

      if (this.stream) {
         window.requestAnimationFrame(this.handleVideoFrame);
      }
   }

   applyDetectedValue(video, value) {
      const context = video._cameraInputContext;
      if (!context || !(context.inputElement instanceof HTMLInputElement)) {
         return;
      }

      context.inputElement.value = value;
      context.inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      context.inputElement.dispatchEvent(new Event('change', { bubbles: true }));

      this.hideModal();

      if (typeof context.detectCallback === 'function') {
         context.detectCallback(value);
      }

      if (context.autoSubmit) {
         const form = context.inputElement.closest('form');
         if (form) {
            if (typeof form.requestSubmit === 'function') {
               form.requestSubmit();
            } else {
               form.submit();
            }
         }
      }
   }

   stopCamera() {
      if (this.stream) {
         this.stream.getTracks().forEach((track) => track.stop());
         this.stream = null;
      }

      const video = document.querySelector('#camera-input-viewport video');
      if (video instanceof HTMLVideoElement) {
         video.pause();
         video.srcObject = null;
         delete video._cameraInputContext;
      }

      this.scanInProgress = false;
   }

   showError(error) {
      const message = error && error.name === 'NotAllowedError'
         ? 'Camera access was denied. Check the browser permission for this site.'
         : 'Unable to start the camera. HTTPS and a compatible browser are required.';

      console.warn('Camera Input:', error);

      if (window.glpi_toast_error && typeof window.glpi_toast_error === 'function') {
         window.glpi_toast_error(message);
      } else {
         window.alert(message);
      }
   }

   hookGlobalSearch(root = document) {
      root.querySelectorAll('input[name="globalsearch"], input[data-glpi-global-search]').forEach((input) => {
         const container = input.closest('.input-group') || input.parentElement;
         this.injectCameraInputButton(input, container, true);
      });
   }

   hookKnownPlugins(root = document) {
      const path = window.location.pathname;
      const definitions = [
         ['/physicalinv/front', 'input[name="searchnumber"]'],
         ['/manualinventory/front', 'input[name="serial_number"], input[name="otherserial"]'],
         ['/assetaudit/front', 'input[name="search_criteria"]'],
      ];

      definitions.forEach(([pathFragment, selector]) => {
         if (!path.includes(pathFragment)) {
            return;
         }
         root.querySelectorAll(selector).forEach((input) => this.injectCameraInputButton(input, null, true));
      });
   }

   hookAssetForms(root = document) {
      const forms = root.matches && root.matches('form') ? [root] : root.querySelectorAll('form');
      forms.forEach((form) => {
         form.querySelectorAll('input[name="serial"], input[name="otherserial"], input[name="uuid"]').forEach((input) => {
            this.injectCameraInputButton(input);
         });
      });
   }

   hookSearchCriteria(root = document) {
      root.querySelectorAll(
         '.search-form div[data-fieldname="criteria"] input[type="text"], '
         + 'form[data-search-form] input[type="text"][name*="criteria"]'
      ).forEach((input) => {
         if (input.parentElement) {
            input.parentElement.classList.add('d-flex', 'gap-1');
         }
         this.injectCameraInputButton(input);
      });
   }

   scanRoot(root = document) {
      if (!(root instanceof Document) && !(root instanceof Element)) {
         return;
      }

      this.hookGlobalSearch(root);
      this.hookKnownPlugins(root);
      this.hookAssetForms(root);
      this.hookSearchCriteria(root);
   }

   handleMutations(mutations) {
      mutations.forEach((mutation) => {
         mutation.addedNodes.forEach((node) => {
            if (node instanceof Element) {
               this.scanRoot(node);
            }
         });
      });
   }

   initObserver() {
      this.observer = new MutationObserver(this.handleMutations);
      this.observer.observe(document.body, {
         childList: true,
         subtree: true,
      });
   }

   init() {
      if (!this.checkSupport()) {
         return;
      }

      try {
         this.initDetector();
         this.initViewport();
         this.scanRoot(document);
         this.initObserver();
      } catch (error) {
         console.warn('Camera Input initialization failed:', error);
      }
   }
}

document.addEventListener('DOMContentLoaded', () => {
   if (!window.GlpiPluginCameraInput) {
      window.GlpiPluginCameraInput = new CameraInput();
   }
});
