# Security policy

## Supported versions

Security fixes are provided for the latest maintained release line.

| Plugin version | GLPI | Security support |
|---|---|---|
| 3.x | 10.0.x and 11.0.x | Supported |
| 2.x | 10.0.x | Best effort; upgrade recommended |
| 1.x | 9.5.x | Unsupported |

## Reporting a vulnerability

Do not publish exploitable details in a public issue before maintainers have had a reasonable opportunity to investigate.

Prefer a private GitHub Security Advisory for the repository hosting the maintained fork. When private reporting is unavailable, contact the repository maintainers through a non-public organizational security channel and include only enough information to establish contact.

Include:

- affected plugin, GLPI, PHP and browser versions;
- deployment context and relevant reverse-proxy headers;
- reproduction steps or proof of concept;
- expected and observed behavior;
- security impact;
- suggested remediation, when known.

Do not include real credentials, production personal data, session cookies, API tokens or unredacted GLPI logs.

## Security design

The plugin is intended to:

- process camera frames locally in the browser;
- avoid network transmission of camera frames;
- avoid external CDN dependencies;
- write decoded values as plain text;
- expose no plugin-specific server endpoint;
- release media tracks on all normal exit paths.

## Operational recommendations

- Serve GLPI only through HTTPS.
- Use a restrictive `Permissions-Policy`, normally `camera=(self)`.
- Keep GLPI, PHP, the browser and plugin dependencies updated.
- Review `npm audit --omit=dev` results before every release.
- Test Content Security Policy changes in UAT.
- Restrict write access to the plugin directory in production.
