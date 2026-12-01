import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { StorageEngine, DEFAULT_DATA } = require('../electron/storage.cjs');

describe('StorageEngine: Atomic JSON Persistence & Migration', () => {
  let testDir;
  let storage;

  beforeEach(() => {
    testDir = path.join(os.tmpdir(), `sthira-test-storage-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`);
    fs.mkdirSync(testDir, { recursive: true });
    storage = new StorageEngine(testDir);
  });

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('initializes and returns default state when file does not exist', () => {
    const settings = storage.read('settings');
    expect(settings).toBeDefined();
    expect(settings.schemaVersion).toBe(1);
    expect(settings.theme).toBe('dark');
    expect(settings.calibratedThresholds.squat.inflectionAngle).toBe(90);

    // Verify file was written to disk
    const filePath = path.join(testDir, 'settings.json');
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('atomically updates data without leaving temp files behind', () => {
    const initial = storage.read('settings');
    const updated = {
      ...initial,
      theme: 'high-contrast-dark',
      performanceHud: false
    };

    storage.write('settings', updated);

    const reloaded = storage.read('settings');
    expect(reloaded.theme).toBe('high-contrast-dark');
    expect(reloaded.performanceHud).toBe(false);
    expect(reloaded.schemaVersion).toBe(1);
    expect(reloaded._lastModified).toBeDefined();

    // Verify no temporary files remain
    const files = fs.readdirSync(testDir);
    const tempFiles = files.filter(f => f.includes('.tmp.'));
    expect(tempFiles.length).toBe(0);
  });

  it('safely recovers from corrupted JSON files by creating backup and resetting to default', () => {
    const filePath = path.join(testDir, 'sessions.json');
    // Write invalid/corrupt JSON
    fs.writeFileSync(filePath, '{ "corrupted": true, broken_json: [ }', 'utf8');

    const recovered = storage.read('sessions');
    expect(recovered).toBeDefined();
    expect(recovered.sessions).toEqual([]);
    expect(recovered.schemaVersion).toBe(1);

    // Verify backup file was created
    const files = fs.readdirSync(testDir);
    const backupFile = files.find(f => f.includes('sessions.json.corrupt.'));
    expect(backupFile).toBeDefined();
  });

  it('persists and loads complex session summaries', () => {
    const testSession = {
      schemaVersion: 1,
      sessions: [
        {
          id: 'sess-001',
          exerciseId: 'squat',
          timestamp: new Date().toISOString(),
          durationSec: 120,
          repsCounted: 12,
          invalidReps: 1,
          formScore: 94.5,
          stateTransitionsCount: 48
        }
      ]
    };

    storage.write('sessions', testSession);
    const loaded = storage.read('sessions');
    expect(loaded.sessions.length).toBe(1);
    expect(loaded.sessions[0].repsCounted).toBe(12);
    expect(loaded.sessions[0].formScore).toBe(94.5);
  });

  it('resets storage to default state on demand', () => {
    storage.write('settings', { schemaVersion: 1, theme: 'custom', userModified: true });
    expect(storage.read('settings').theme).toBe('custom');

    const reset = storage.reset('settings');
    expect(reset.theme).toBe('dark');
    expect(storage.read('settings').theme).toBe('dark');
  });
});
