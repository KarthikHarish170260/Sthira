/**
 * @file storage.cjs
 * @description Production-grade atomic JSON file storage engine with schema versioning and migrations.
 * Prevents file corruption via atomic write (temp-file write + flush + fs.rename).
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const CURRENT_SCHEMA_VERSIONS = {
  sessions: 1,
  plans: 1,
  settings: 1
};

const DEFAULT_DATA = {
  sessions: {
    schemaVersion: 1,
    sessions: []
  },
  plans: {
    schemaVersion: 1,
    activePlan: null,
    history: []
  },
  settings: {
    schemaVersion: 1,
    cameraDeviceId: 'default',
    audioFeedback: true,
    speechFeedback: true,
    performanceHud: true,
    units: 'metric',
    theme: 'dark',
    calibratedThresholds: {
      squat: { inflectionAngle: 90, extendedAngle: 160 },
      bicep_curl: { inflectionAngle: 50, extendedAngle: 150 }
    }
  }
};

/**
 * Migration registry: version -> migration function (data) => upgradedData
 */
const MIGRATIONS = {
  sessions: {
    // 1 -> 2: Future migrations go here
  },
  plans: {},
  settings: {}
};

class StorageEngine {
  /**
   * @param {string} baseDir Base directory to store JSON files
   */
  constructor(baseDir) {
    this.baseDir = baseDir || path.join(os.homedir(), '.sthira', 'data');
    this.ensureDirectoryExists(this.baseDir);
  }

  ensureDirectoryExists(dir) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  getFilePath(key) {
    return path.join(this.baseDir, `${key}.json`);
  }

  /**
   * Reads data from storage, validating and running migrations if needed.
   * @param {'sessions'|'plans'|'settings'} key
   * @returns {object} Stored data or default fallback
   */
  read(key) {
    const filePath = this.getFilePath(key);
    if (!fs.existsSync(filePath)) {
      const defaultState = JSON.parse(JSON.stringify(DEFAULT_DATA[key] || {}));
      this.write(key, defaultState);
      return defaultState;
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(content);
      return this.migrate(key, data);
    } catch (err) {
      console.error(`[StorageEngine] Corrupted data in ${key}.json, falling back to default. Error:`, err);
      // Create backup of corrupted file
      try {
        const backupPath = `${filePath}.corrupt.${Date.now()}`;
        fs.copyFileSync(filePath, backupPath);
        console.warn(`[StorageEngine] Corrupt file backed up to ${backupPath}`);
      } catch (backupErr) {
        console.error('[StorageEngine] Failed to create backup:', backupErr);
      }

      const fallback = JSON.parse(JSON.stringify(DEFAULT_DATA[key] || {}));
      this.write(key, fallback);
      return fallback;
    }
  }

  /**
   * Writes data atomically using a unique temporary file and rename.
   * @param {'sessions'|'plans'|'settings'} key
   * @param {object} data
   */
  write(key, data) {
    this.ensureDirectoryExists(this.baseDir);
    const targetPath = this.getFilePath(key);
    const tempPath = `${targetPath}.tmp.${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    // Ensure schemaVersion is set
    const versionedData = {
      ...data,
      schemaVersion: data.schemaVersion || CURRENT_SCHEMA_VERSIONS[key] || 1,
      _lastModified: new Date().toISOString()
    };

    const payload = JSON.stringify(versionedData, null, 2);

    try {
      // Step 1: Write to temp file
      const fd = fs.openSync(tempPath, 'w');
      fs.writeSync(fd, payload, 0, 'utf8');
      fs.fsyncSync(fd);
      fs.closeSync(fd);

      // Step 2: Atomic rename
      fs.renameSync(tempPath, targetPath);
      return true;
    } catch (err) {
      console.error(`[StorageEngine] Atomic write failed for ${key}:`, err);
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch (_) {}
      }
      throw err;
    }
  }

  /**
   * Migrates data if schemaVersion is older than current.
   * @param {'sessions'|'plans'|'settings'} key
   * @param {object} data
   * @returns {object} Migrated data
   */
  migrate(key, data) {
    if (!data || typeof data !== 'object') {
      return JSON.parse(JSON.stringify(DEFAULT_DATA[key] || {}));
    }

    let version = data.schemaVersion || 0;
    const targetVersion = CURRENT_SCHEMA_VERSIONS[key] || 1;
    const keyMigrations = MIGRATIONS[key] || {};

    while (version < targetVersion) {
      const nextVersion = version + 1;
      const migrator = keyMigrations[nextVersion];
      if (typeof migrator === 'function') {
        data = migrator(data);
      }
      version = nextVersion;
      data.schemaVersion = version;
    }

    return data;
  }

  /**
   * Resets storage for a key to its default state.
   * @param {'sessions'|'plans'|'settings'} key
   */
  reset(key) {
    const defaultState = JSON.parse(JSON.stringify(DEFAULT_DATA[key] || {}));
    this.write(key, defaultState);
    return defaultState;
  }
}

module.exports = {
  StorageEngine,
  CURRENT_SCHEMA_VERSIONS,
  DEFAULT_DATA
};
