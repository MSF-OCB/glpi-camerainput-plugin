<?php
/*
 -------------------------------------------------------------------------
 Camera Input
 Copyright (C) 2020-2021 by Curtis Conard
 Copyright (C) 2026 MSF-OCB contributors
 https://github.com/cconard96/glpi-camerainput-plugin
 -------------------------------------------------------------------------
 LICENSE
 This file is part of Camera Input.
 Camera Input is free software; you can redistribute it and/or modify
 it under the terms of the GNU General Public License as published by
 the Free Software Foundation; either version 2 of the License, or
 (at your option) any later version.
 --------------------------------------------------------------------------
*/

declare(strict_types=1);

define('PLUGIN_CAMERAINPUT_VERSION', '3.0.0');
define('PLUGIN_CAMERAINPUT_MIN_GLPI', '10.0.0');
define('PLUGIN_CAMERAINPUT_MAX_GLPI', '12.0.0');

/**
 * Initialize plugin hooks.
 */
function plugin_init_camerainput(): void
{
    global $PLUGIN_HOOKS;

    $PLUGIN_HOOKS['csrf_compliant']['camerainput'] = true;

    if (!Plugin::isPluginActive('camerainput')) {
        return;
    }

    // Libraries are served locally by GLPI. No third-party CDN is used.
    $PLUGIN_HOOKS['add_javascript']['camerainput'][] = 'public/lib/zbar-wasm/index.js';
    $PLUGIN_HOOKS['add_javascript']['camerainput'][] = 'public/lib/barcode-detector-polyfill/index.js';
    $PLUGIN_HOOKS['add_javascript']['camerainput'][] = 'js/camerainput.js';
    $PLUGIN_HOOKS['add_css']['camerainput'][] = 'css/camerainput.css';
}

/**
 * Return plugin metadata and compatibility requirements.
 *
 * The max version is exclusive, therefore 12.0.0 means all GLPI 10.x and
 * 11.x releases are accepted.
 *
 * @return array<string, mixed>
 */
function plugin_version_camerainput(): array
{
    return [
        'name'         => __('Camera Input', 'camerainput'),
        'version'      => PLUGIN_CAMERAINPUT_VERSION,
        'author'       => 'Curtis Conard; MSF-OCB contributors',
        'license'      => 'GPLv2+',
        'homepage'     => 'https://github.com/cconard96/glpi-camerainput-plugin',
        'requirements' => [
            'glpi' => [
                'min' => PLUGIN_CAMERAINPUT_MIN_GLPI,
                'max' => PLUGIN_CAMERAINPUT_MAX_GLPI,
            ],
            'php' => [
                'min' => '8.2.0',
            ],
        ],
    ];
}
