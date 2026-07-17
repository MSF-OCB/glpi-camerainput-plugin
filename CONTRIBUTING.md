# Contributing to Camera Input

## Principles

Changes must remain isolated from GLPI core and must use supported plugin hooks, browser APIs and GLPI UI conventions. Avoid broad rewrites when a small compatible change is sufficient.

## Before opening a pull request

1. Reproduce the issue on a supported GLPI and PHP version.
2. Confirm whether the problem belongs to GLPI core, this plugin, the browser, the reverse proxy or a third-party plugin integration.
3. Keep the patch focused and document any selector or compatibility assumption.
4. Add or update tests when behavior changes.
5. Update `CHANGELOG.md` for user-visible changes.

## Code requirements

### PHP

- Use `declare(strict_types=1);` in PHP source files.
- Follow GLPI plugin conventions and PSR-12 where they do not conflict.
- Do not read request superglobals directly unless an endpoint genuinely requires it and validation is explicit.
- Do not modify GLPI core.
- Avoid destructive migrations. Any persistent change must support upgrade and rollback planning.

### JavaScript

- Use plain DOM APIs unless GLPI compatibility requires otherwise.
- Initialization must be idempotent because GLPI can replace page fragments dynamically.
- Never insert scanned content as HTML.
- Always release camera tracks on success, cancellation and failure.
- Avoid global state except for the single namespaced plugin instance.
- Do not add remote scripts, analytics or telemetry.

### Dependencies

- Justify every new production dependency.
- Commit the updated lock file.
- Bundle runtime assets locally.
- Run an npm production dependency audit before release.

## Tests

Run:

```bash
composer validate --strict
find . -name '*.php' -print0 | xargs -0 -n1 php -l
npm ci
npm test
npm run check:js
npm audit --omit=dev --audit-level=high
```

Manual testing must cover:

- plugin install, update, activation and deactivation;
- GLPI global search;
- serial, inventory number and UUID fields;
- dynamically loaded forms and search criteria;
- camera permission allowed and denied;
- closing the modal before a scan;
- repeated scans;
- release of the camera indicator;
- browser console and GLPI PHP logs.

## Pull request description

Include:

- the problem and affected versions;
- the chosen solution;
- files changed;
- security and privacy impact;
- regression risks;
- automated and manual test results;
- screenshots for visible UI changes.
