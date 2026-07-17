<?php
/*
 -------------------------------------------------------------------------
 Camera Input
 Copyright (C) 2020-2021 by Curtis Conard
 Copyright (C) 2026 MSF-OCB contributors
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

function plugin_camerainput_install(): bool
{
    $migration = new PluginCamerainputMigration(PLUGIN_CAMERAINPUT_VERSION);
    $migration->applyMigrations();

    return true;
}

function plugin_camerainput_uninstall(): bool
{
    // The plugin does not persist business data or create database tables.
    return true;
}
