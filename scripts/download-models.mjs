/**
 * @file download-models.mjs
 * @description Setup script to prepare local offline MediaPipe models and WASM binaries in /resources/models/.
 * Copies WASM binaries from @mediapipe/tasks-vision and downloads pose_landmarker_lite.task.
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '..');
const MODELS_DIR = path.join(ROOT_DIR, 'resources', 'models');
const WASM_SRC_DIR = path.join(ROOT_DIR, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const WASM_DEST_DIR = path.join(MODELS_DIR, 'wasm');

const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task';
const MODEL_DEST = path.join(MODELS_DIR, 'pose_landmarker_lite.task');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyWasmBinaries() {
  console.log('[Setup] Copying MediaPipe WASM binaries to resources/models/wasm...');
  ensureDir(WASM_DEST_DIR);

  if (fs.existsSync(WASM_SRC_DIR)) {
    const files = fs.readdirSync(WASM_SRC_DIR);
    for (const file of files) {
      const src = path.join(WASM_SRC_DIR, file);
      const dest = path.join(WASM_DEST_DIR, file);
      fs.copyFileSync(src, dest);
    }
    console.log(`[Setup] Copied ${files.length} WASM assets successfully.`);
  } else {
    console.warn('[Setup] Warning: @mediapipe/tasks-vision wasm directory not found.');
  }
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000000) {
      console.log(`[Setup] Model already exists at ${dest} (${(fs.statSync(dest).size / (1024 * 1024)).toFixed(2)} MB), skipping download.`);
      return resolve();
    }

    console.log(`[Setup] Downloading model from ${url}...`);
    const file = fs.createWriteStream(dest);

    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        // Handle redirect
        https.get(response.headers.location, (redirectResponse) => {
          redirectResponse.pipe(file);
          file.on('finish', () => {
            file.close(resolve);
          });
        }).on('error', (err) => {
          fs.unlink(dest, () => {});
          reject(err);
        });
        return;
      }

      if (response.statusCode !== 200) {
        fs.unlink(dest, () => {});
        return reject(new Error(`Download failed with HTTP status ${response.statusCode}`));
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close(() => {
          console.log(`[Setup] Model downloaded successfully to ${dest} (${(fs.statSync(dest).size / (1024 * 1024)).toFixed(2)} MB).`);
          resolve();
        });
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  ensureDir(MODELS_DIR);
  copyWasmBinaries();
  await downloadFile(MODEL_URL, MODEL_DEST);
  console.log('[Setup] 100% offline model assets ready in /resources/models/.');
}

main().catch((err) => {
  console.error('[Setup] Error setting up models:', err);
  process.exit(1);
});
