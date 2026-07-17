# Compatibility test matrix

## Required release matrix

| GLPI | PHP | Expected status |
|---|---:|---|
| 10.0.x | 8.2 | Supported |
| 10.0.x | 8.3 | Supported |
| 11.0.x | 8.2 | Supported |
| 11.0.x | 8.3 | Supported |
| 11.0.x | 8.4 | Supported |

## Browser matrix

At minimum, test the latest stable versions available in the deployment environment:

- Chromium/Chrome desktop;
- Microsoft Edge desktop;
- Firefox desktop;
- Chrome Android;
- Safari iOS when used by the organization.

## Functional matrix

For every GLPI major release:

- install and update the plugin;
- activate and deactivate it;
- global search scan;
- asset serial field scan;
- inventory number field scan;
- UUID field scan;
- dynamically added search criterion;
- permission denial;
- modal cancellation;
- two consecutive scans;
- camera release after every exit path.

Third-party integrations must be tested only when the corresponding plugin is installed and compatible with the same GLPI release.
