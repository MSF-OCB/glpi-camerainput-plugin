# Changelog

All notable changes to Camera Input are documented in this file.

## [3.0.0] - 2026-07-17

### Added

- GLPI 11 compatibility while retaining GLPI 10 support.
- PHP 8.2, 8.3 and 8.4 compatibility target.
- Bootstrap 5 camera modal with an older integration fallback.
- Idempotent DOM scanning for forms and criteria loaded dynamically by GLPI.
- Automated PHP, Composer, JavaScript, unit-test, dependency-audit and package-structure checks.
- Modern GitHub release workflow producing a ZIP and SHA-256 checksum.
- Complete installation, usage, security, troubleshooting, development and upgrade documentation.
- Architecture and compatibility test documentation.
- Focused JavaScript tests for button injection, plain-text value handling and camera shutdown.

### Changed

- Replaced fragile AJAX-only initialization with a `MutationObserver`.
- Modernized camera lifecycle management and browser error handling.
- Limited barcode detection frequency and prevented concurrent WebAssembly decoding.
- Switched automatic submission to `requestSubmit()` when available.
- Updated Composer and npm package metadata.
- Updated plugin catalog metadata for the 3.0.0 release.

### Fixed

- Fixed a detection callback that referenced an undefined JavaScript variable.
- Fixed camera streams remaining active after modal closure or scan completion.
- Prevented duplicate camera buttons after dynamic content updates.
- Prevented camera buttons on disabled or read-only fields.

### Security

- Scanned values are written through the input `value` property and never injected as HTML.
- Runtime libraries are served locally without a third-party CDN.
- Camera frames remain client-side and are not uploaded by the plugin.
- No custom HTTP endpoint, direct request-superglobal handling or business SQL query is introduced.

### Upgrade notes

- Remove the previous plugin directory before extracting this release.
- Clear GLPI and browser caches after upgrade.
- HTTPS is required outside localhost.
- No destructive database migration is included.

## [2.1.0] - 2023-05-03

- Previous GLPI 10 release line.

## [2.0.0] - 2022-04-20

- Initial GLPI 10 compatibility release.
