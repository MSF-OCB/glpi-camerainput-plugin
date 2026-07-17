# Architecture

## Server-side integration

`setup.php` registers the plugin metadata and GLPI hooks. Runtime assets are loaded only when the plugin is active. The plugin exposes no custom front controller, AJAX route, REST endpoint or upload handler.

`hook.php` handles installation, update and uninstallation. `inc/migration.class.php` records the installed plugin version through GLPI's configuration table and leaves room for ordered future migrations.

## Client-side lifecycle

`js/camerainput.js` creates one `CameraInput` instance after `DOMContentLoaded`.

The instance:

1. verifies secure-context and media-device support;
2. initializes the native Barcode Detection API or the local polyfill;
3. creates one Bootstrap-compatible camera modal;
4. scans the initial DOM for supported inputs;
5. observes dynamically added DOM nodes;
6. injects at most one button per input;
7. starts a constrained video stream on user action;
8. decodes frames at a controlled frequency;
9. applies a successful value as plain text;
10. stops all media tracks.

## Dynamic GLPI pages

GLPI may load forms, tabs and criteria without a full page reload. A `MutationObserver` processes only newly added elements. Each input receives a generated data key, and each button records that key, making injection idempotent.

## Privacy boundary

Video frames remain in the browser process. The decoder receives the HTML video element directly. The plugin performs no `fetch`, XMLHttpRequest, form post or storage operation involving image data.

## Third-party libraries

Runtime decoding fallback is provided by:

- `@undecaf/barcode-detector-polyfill`;
- `@undecaf/zbar-wasm`.

Release builds copy the required JavaScript, type metadata and WebAssembly files into `public/lib`. GLPI serves these files from the same origin.

## Extension strategy

New input integrations should be added as narrow selector definitions in `hookKnownPlugins()` or a dedicated hook method. They must not assume a third-party plugin is installed and must remain harmless when the selector matches nothing.
