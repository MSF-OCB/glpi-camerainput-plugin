<?php
/**
 * -------------------------------------------------------------------------
 * Camera Input
 * Copyright (C) 2020-2021 by Curtis Conard
 * Copyright (C) 2026 MSF-OCB contributors
 * -------------------------------------------------------------------------
 */

declare(strict_types=1);

/**
 * Handles migrations between plugin versions.
 */
final class PluginCamerainputMigration
{
    private const BASE_VERSION = '1.0.0';

    private Migration $glpiMigration;

    private DBmysql $db;

    public function __construct(string $version)
    {
        global $DB;

        $this->glpiMigration = new Migration($version);
        $this->db = $DB;
    }

    public function applyMigrations(): void
    {
        $reflection = new ReflectionClass($this);
        $versionMap = [];

        foreach ($reflection->getMethods(ReflectionMethod::IS_PRIVATE) as $method) {
            $methodName = $method->getShortName();
            if (preg_match('/^apply_(\d+(?:_\d+)*)_migration$/', $methodName, $matches) !== 1) {
                continue;
            }

            $versionMap[str_replace('_', '.', $matches[1])] = $methodName;
        }

        if ($versionMap === []) {
            return;
        }

        uksort($versionMap, 'version_compare');

        $configuration = Config::getConfigurationValues('plugin:camerainput');
        $lastKnownVersion = is_array($configuration)
            && isset($configuration['plugin_version'])
            && is_string($configuration['plugin_version'])
            ? $configuration['plugin_version']
            : self::BASE_VERSION;

        foreach ($versionMap as $version => $methodName) {
            if (version_compare($lastKnownVersion, $version, '>=')) {
                continue;
            }

            $this->{$methodName}();
            $this->glpiMigration->executeMigration();
            $this->setPluginVersionInDB($version);
            $lastKnownVersion = $version;
        }

        // Fresh installs start at BASE_VERSION and must still record the current
        // plugin version even when there are no schema migrations.
        if (version_compare($lastKnownVersion, PLUGIN_CAMERAINPUT_VERSION, '<')) {
            $this->setPluginVersionInDB(PLUGIN_CAMERAINPUT_VERSION);
        }
    }

    private function setPluginVersionInDB(string $version): void
    {
        $this->db->updateOrInsert(
            Config::getTable(),
            [
                'value'   => $version,
                'context' => 'plugin:camerainput',
                'name'    => 'plugin_version',
            ],
            [
                'context' => 'plugin:camerainput',
                'name'    => 'plugin_version',
            ]
        );
    }

    /**
     * Base plugin version. Kept for migration history.
     */
    private function apply_1_0_0_migration(): void
    {
    }
}
