# Camera Input for GLPI

Camera Input adds a camera button to selected GLPI text fields so a user can scan a barcode or QR code instead of typing its value manually.

The plugin runs entirely in the browser. Camera images are not uploaded to GLPI or to an external service. Barcode decoding is performed locally with the browser Barcode Detection API or the bundled ZBar WebAssembly fallback.

## Features

- Scan barcodes and QR codes with a desktop or mobile camera.
- Add the decoded value to common GLPI asset fields:
  - serial number;
  - inventory number;
  - UUID.
- Add camera input to the GLPI global search field.
- Support fields loaded dynamically by GLPI without duplicating buttons.
- Stop the camera automatically after a successful scan, when the modal closes, or when an error occurs.
- Work without a third-party CDN: JavaScript and WebAssembly dependencies are bundled locally.
- Optional integration with known inventory and audit plugins when their expected fields are present.

## Compatibility

| Component | Supported versions |
|---|---|
| GLPI | 10.0.x and 11.0.x |
| PHP | 8.2, 8.3 and 8.4 |
| Browser | Recent Chrome, Edge and Firefox; Safari support depends on camera and WebAssembly capabilities |
| Connection | HTTPS is required, except for localhost development |

Version 3.0.0 is the GLPI 11 compatibility release. GLPI 9.5 is not supported by this branch.

## Installation

1. Download the release archive.
2. Extract it so the final directory is named exactly `camerainput`.
3. Copy the directory into one of the plugin locations used by your GLPI installation, typically:

   ```text
   /var/www/html/glpi/plugins/camerainput
   ```

   or, when managed as a Marketplace plugin:

   ```text
   /var/www/html/glpi/marketplace/camerainput
   ```

4. Ensure the files are readable by the web server user.
5. In GLPI, open **Setup > Plugins**.
6. Install and activate **Camera Input**.
7. Open GLPI through HTTPS and authorize camera access when prompted.

For Docker deployments, persist the selected plugin directory in the image or in a controlled volume. Do not copy the plugin into GLPI core source files.

## Usage

A camera icon is added next to compatible fields. Select it, authorize camera access, and point the camera at a supported barcode or QR code.

After a successful scan, the plugin:

1. trims the decoded value;
2. writes it to the target input using the DOM `value` property;
3. dispatches `input` and `change` events;
4. closes the camera modal and stops every media track;
5. submits the form only for integrations configured to use automatic submission.

## Browser and camera requirements

Browsers expose `getUserMedia()` only in a secure context. Production GLPI instances must therefore use HTTPS with a certificate trusted by the client device.

The user must explicitly grant camera permission. A reverse proxy must not remove or override headers required by the browser. When a restrictive Permissions Policy is configured, allow camera access for the GLPI origin.

Example header for a same-origin deployment:

```text
Permissions-Policy: camera=(self)
```

Do not use `camera=*` unless there is a documented need.

## Supported fields and integrations

The plugin detects fields by their current HTML attributes rather than modifying GLPI core:

- GLPI global search: `globalsearch` or the GLPI global-search data attribute;
- asset forms: `serial`, `otherserial`, `uuid`;
- GLPI search criteria text inputs;
- known third-party plugin fields for Physical Inventory, Manual Inventory and Asset Audit, when present.

These integrations intentionally remain isolated in JavaScript. No change to GLPI core is required.

## Security and privacy

- No image or video frame is sent to the server.
- No external CDN or telemetry endpoint is used.
- No plugin-specific HTTP endpoint is exposed.
- No user-provided value is inserted with `innerHTML`.
- The decoded value is treated as plain text and remains subject to GLPI validation when the form is submitted.
- Camera tracks are explicitly stopped to release the device and privacy indicator.
- The plugin declares itself CSRF compliant and does not introduce state-changing requests.

See [SECURITY.md](SECURITY.md) for vulnerability reporting and [AUDIT-GLPI11.md](AUDIT-GLPI11.md) for the audit scope and residual risks.

## Troubleshooting

### The camera button is not displayed

- Confirm that the plugin is installed and activated.
- Confirm that the page contains a supported input field.
- Check the browser console for JavaScript or Content Security Policy errors.
- Clear the GLPI cache after replacing plugin files.
- Verify that the plugin assets are readable through the web server.

### The browser does not ask for camera permission

- Confirm that the page is opened through HTTPS or localhost.
- Check the site permission in the browser.
- Check the `Permissions-Policy` response header.
- On mobile, verify that the browser itself has operating-system camera permission.

### Scanning is slow or unreliable

- Use the rear camera on mobile devices.
- Improve lighting and avoid glare.
- Hold the code steady and fill a significant part of the frame.
- Clean the camera lens.
- Use a hardware barcode scanner for high-volume or difficult environments.

### The camera remains active

Close the modal and check that the browser camera indicator disappears. If it does not, capture the browser version, device model and console output and report the issue according to `SECURITY.md` or the issue template.

## Upgrade from 2.x

1. Back up the current plugin directory and GLPI database.
2. Remove the old `camerainput` directory; do not overlay files from different releases.
3. Extract the new release as `camerainput`.
4. Run the GLPI plugin update from **Setup > Plugins**.
5. Clear GLPI and browser caches.
6. Test global search and at least one asset form.

The plugin stores only its installed version in GLPI configuration. Version 3.0.0 has no destructive schema migration.

## Development

Requirements:

- PHP 8.2 or newer;
- Composer;
- Node.js 20 or newer;
- npm.

Validation commands:

```bash
composer validate --strict
composer install
find . -name '*.php' -print0 | xargs -0 -n1 php -l
npm ci
npm test
npm run check:js
npm audit --omit=dev --audit-level=high
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution rules and [docs/architecture.md](docs/architecture.md) for implementation details.

## Packaging

A release archive must contain one top-level directory named `camerainput` and must exclude development-only files such as `.git`, `node_modules`, `vendor`, coverage output and local IDE settings.

The GitHub Actions workflows validate the source and build a ZIP artifact on tags matching `v*`.

## License

Camera Input is distributed under the GNU General Public License, version 2 or any later version. See [LICENSE](LICENSE).

Original project: Curtis Conard (`cconard96/glpi-camerainput-plugin`).
