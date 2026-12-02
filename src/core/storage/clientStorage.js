/**
 * @file clientStorage.js
 * @description Cross-environment offline persistence helper for Sthira.
 * Uses Electron IPC atomic JSON storage when available, and falls back to
 * window.localStorage in web builds (e.g., GitHub Pages) or in-memory store in Node tests.
 */

const LOCAL_STORAGE_PREFIX = 'sthira:v1:';
const memoryFallback = new Map();

function hasIpcStorage() {
  return typeof window !== 'undefined' && Boolean(window.sthiraApi?.storage);
}

function hasLocalStorage() {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

/**
 * Formats an epoch timestamp (ms) or Date as local 'YYYY-MM-DD HH:mm'.
 * @param {number|string|Date} input
 * @returns {string}
 */
export function formatSessionDate(input) {
  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) {
    return 'Unknown Date';
  }
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const min = String(dateObj.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

/**
 * Parses a timestamp (number, numeric string, or ISO string) into epoch milliseconds.
 * @param {number|string|undefined} ts
 * @param {number} [fallback=Date.now()]
 * @returns {number}
 */
export function parseSessionTimestamp(ts, fallback = Date.now()) {
  if (typeof ts === 'number' && Number.isFinite(ts)) {
    return ts;
  }
  if (typeof ts === 'string' && ts.trim() !== '') {
    const asNum = Number(ts);
    if (Number.isFinite(asNum)) return asNum;
    const parsed = Date.parse(ts);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

/**
 * Normalizes a recorded workout session so historical analytics never hits NaN or missing fields.
 * @param {object} raw
 * @param {number} [index=0]
 * @returns {object}
 */
export function normalizeSession(raw = {}, index = 0) {
  const timestamp = parseSessionTimestamp(raw.timestamp ?? raw.isoTimestamp ?? raw.date);
  const repsCounted = Math.max(0, Number(raw.repsCounted) || 0);
  const invalidReps = Math.max(0, Number(raw.invalidReps) || 0);
  const durationSec = Math.max(0, Number(raw.durationSec) || 0);
  const totalAttempts = repsCounted + invalidReps;
  const computedScore = totalAttempts > 0 ? Math.round((repsCounted / totalAttempts) * 100) : 100;
  const formScore =
    typeof raw.formScore === 'number' && Number.isFinite(raw.formScore)
      ? Math.max(0, Math.min(100, Math.round(raw.formScore)))
      : computedScore;

  return {
    id: raw.id || `sess-${timestamp}-${index}`,
    timestamp,
    date: raw.date || formatSessionDate(timestamp),
    exerciseId: raw.exerciseId || 'squat',
    exerciseName: raw.exerciseName || raw.exerciseId || 'Exercise',
    repsCounted,
    invalidReps,
    durationSec,
    formScore,
    cuesTriggered: Array.isArray(raw.cuesTriggered) ? raw.cuesTriggered : []
  };
}

export async function readStorage(key, defaultValue = null) {
  if (hasIpcStorage()) {
    try {
      const res = await window.sthiraApi.storage.get(key);
      if (res !== undefined && res !== null) return res;
    } catch (err) {
      console.warn(`[clientStorage] IPC read failed for ${key}:`, err);
    }
  }

  if (hasLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${key}`);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      console.warn(`[clientStorage] localStorage read failed for ${key}:`, err);
    }
  }

  if (memoryFallback.has(key)) {
    return memoryFallback.get(key);
  }

  return defaultValue;
}

export async function writeStorage(key, value) {
  memoryFallback.set(key, value);

  if (hasLocalStorage()) {
    try {
      window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (err) {
      console.warn(`[clientStorage] localStorage write failed for ${key}:`, err);
    }
  }

  if (hasIpcStorage()) {
    try {
      await window.sthiraApi.storage.set(key, value);
    } catch (err) {
      console.warn(`[clientStorage] IPC write failed for ${key}:`, err);
    }
  }

  return true;
}

export async function appendSession(rawSession) {
  const normalized = normalizeSession(rawSession);
  const stored = (await readStorage('sessions', { schemaVersion: 1, sessions: [] })) || {
    schemaVersion: 1,
    sessions: []
  };
  const existing = Array.isArray(stored.sessions) ? stored.sessions.map(normalizeSession) : [];
  const updated = {
    ...stored,
    schemaVersion: stored.schemaVersion || 1,
    cleared: false,
    sessions: [normalized, ...existing]
  };
  await writeStorage('sessions', updated);
  return { session: normalized, sessions: updated.sessions };
}

export async function clearSessions() {
  const emptyPayload = {
    schemaVersion: 1,
    cleared: true,
    sessions: []
  };
  await writeStorage('sessions', emptyPayload);
  return emptyPayload;
}

export function buildDemoSessions(now = Date.now()) {
  const dayMs = 86400000;
  const raw = [
    {
      id: 'demo-104',
      timestamp: now - 1 * dayMs,
      exerciseId: 'shoulder_press',
      exerciseName: 'Overhead Shoulder Press',
      repsCounted: 10,
      invalidReps: 1,
      durationSec: 46,
      formScore: 91,
      cuesTriggered: ['core_braced_torso']
    },
    {
      id: 'demo-103',
      timestamp: now - 2 * dayMs,
      exerciseId: 'deadlift',
      exerciseName: 'Conventional Deadlift',
      repsCounted: 8,
      invalidReps: 1,
      durationSec: 54,
      formScore: 89,
      cuesTriggered: ['neutral_spine']
    },
    {
      id: 'demo-102',
      timestamp: now - 3 * dayMs,
      exerciseId: 'bicep_curl',
      exerciseName: 'Dumbbell Bicep Curl',
      repsCounted: 12,
      invalidReps: 0,
      durationSec: 40,
      formScore: 100,
      cuesTriggered: []
    },
    {
      id: 'demo-101',
      timestamp: now - 4 * dayMs,
      exerciseId: 'squat',
      exerciseName: 'Barbell Squat',
      repsCounted: 10,
      invalidReps: 1,
      durationSec: 45,
      formScore: 91,
      cuesTriggered: ['knee_valgus']
    }
  ];
  return raw.map(normalizeSession);
}
