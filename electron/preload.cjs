/**
 * @file preload.cjs
 * @description Secure sandboxed preload script exposing typed API to renderer via contextBridge.
 * Enforces context isolation and zero-leakage security boundaries.
 */

const { contextBridge, ipcRenderer } = require('electron');

const VALID_STORAGE_KEYS = ['sessions', 'plans', 'settings'];

contextBridge.exposeInMainWorld('sthiraApi', {
  appInfo: {
    name: 'Sthira',
    version: '1.0.0',
    title: 'Sthira: An Offline Discrete-Mathematical Coach for Preventive Healthcare',
    capstone: 'UBA0416 (SDG 3: Good Health and Well-being)',
    isOffline: true,
    privacy: 'Zero telemetry: Video frames processed strictly in renderer memory and never stored or transmitted.',
    wellnessDisclaimer: 'Sthira is an educational wellness tool for preventive physical conditioning and discrete-mathematical verification. It is not a medical device. Consult a qualified healthcare professional before beginning any exercise regimen.'
  },

  storage: {
    /**
     * @param {'sessions'|'plans'|'settings'} key
     * @returns {Promise<object>}
     */
    get: async (key) => {
      if (!VALID_STORAGE_KEYS.includes(key)) {
        throw new Error(`Invalid storage key: ${key}`);
      }
      return ipcRenderer.invoke('storage:get', key);
    },

    /**
     * @param {'sessions'|'plans'|'settings'} key
     * @param {object} data
     * @returns {Promise<boolean>}
     */
    set: async (key, data) => {
      if (!VALID_STORAGE_KEYS.includes(key)) {
        throw new Error(`Invalid storage key: ${key}`);
      }
      return ipcRenderer.invoke('storage:set', { key, data });
    },

    /**
     * @param {'sessions'|'plans'|'settings'} key
     * @returns {Promise<object>}
     */
    reset: async (key) => {
      if (!VALID_STORAGE_KEYS.includes(key)) {
        throw new Error(`Invalid storage key: ${key}`);
      }
      return ipcRenderer.invoke('storage:reset', key);
    }
  },

  models: {
    /**
     * Returns local sthira-asset URL for a bundled model or wasm file.
     * @param {string} filename
     * @returns {string}
     */
    getAssetUrl: (filename) => {
      const sanitized = filename.replace(/^[/\\]+/, '');
      return `sthira-asset://${sanitized}`;
    }
  }
});
