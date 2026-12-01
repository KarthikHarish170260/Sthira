/**
 * @file mediapipeLoader.js
 * @description Local Offline Loader for MediaPipe PoseLandmarker.
 * Configures local WASM files and local .task model with GPU delegate and automatic CPU fallback.
 * Operates with 100% offline air-gapped security boundaries.
 */

import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

let landmarkerInstance = null;

export async function getLocalPoseLandmarker() {
  if (landmarkerInstance) {
    return landmarkerInstance;
  }

  // Determine local paths for WASM and model
  let wasmPath = './resources/models/wasm';
  let modelPath = './resources/models/pose_landmarker_lite.task';

  // If running inside Electron with sthira-asset protocol registered
  if (typeof window !== 'undefined' && window.sthiraApi?.models) {
    wasmPath = window.sthiraApi.models.getAssetUrl('wasm');
    modelPath = window.sthiraApi.models.getAssetUrl('pose_landmarker_lite.task');
  }

  try {
    console.log('[MediaPipeLoader] Initializing FilesetResolver from local offline path:', wasmPath);
    const vision = await FilesetResolver.forVisionTasks(wasmPath);

    console.log('[MediaPipeLoader] Fetching offline model buffer from:', modelPath);
    const modelRes = await fetch(modelPath);
    if (!modelRes.ok) {
      throw new Error(`Failed to load model binary (${modelRes.status}): ${modelPath}`);
    }
    const modelBuffer = new Uint8Array(await modelRes.arrayBuffer());
    console.log('[MediaPipeLoader] Loaded model binary size:', modelBuffer.byteLength, 'bytes');

    // Attempt 1: Try GPU delegate for high performance
    try {
      console.log('[MediaPipeLoader] Initializing PoseLandmarker with GPU delegate...');
      landmarkerInstance = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetBuffer: modelBuffer,
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
      console.log('[MediaPipeLoader] Successfully initialized with GPU delegate.');
      return landmarkerInstance;
    } catch (gpuErr) {
      console.warn('[MediaPipeLoader] GPU delegate failed, falling back to CPU delegate:', gpuErr);

      // Attempt 2: Fall back to CPU delegate
      landmarkerInstance = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetBuffer: modelBuffer,
          delegate: 'CPU'
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
      console.log('[MediaPipeLoader] Successfully initialized with CPU delegate fallback.');
      return landmarkerInstance;
    }
  } catch (err) {
    console.error('[MediaPipeLoader] Failed to load offline MediaPipe PoseLandmarker:', err);
    throw err;
  }
}
