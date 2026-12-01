/**
 * @file simulator.js
 * @description Deterministic Synthetic 3D Landmark Generator for Camera-Free Testing and Demo Mode.
 * Generates 33 anatomical landmark coordinates over time using parametric trigonometric trajectories.
 * Supports clean repetitions, partial depth failures, knee valgus form errors, and Gaussian sensor noise.
 */

import { LANDMARK_INDEX } from './geometry.js';

export const SimulationMode = {
  CLEAN_PERFECT_REP: 'CLEAN_PERFECT_REP',
  PARTIAL_DEPTH_FAIL: 'PARTIAL_DEPTH_FAIL',
  KNEE_VALGUS_FAIL: 'KNEE_VALGUS_FAIL',
  NOISY_REP: 'NOISY_REP'
};

export class SyntheticPoseSimulator {
  /**
   * @param {object} [config]
   * @param {'squat'|'bicep_curl'|'pushup'|'shoulder_press'|'deadlift'} [config.exercise='squat']
   * @param {string} [config.mode=SimulationMode.CLEAN_PERFECT_REP]
   * @param {number} [config.repDurationSec=2.5] - Duration of a single repetition in seconds
   * @param {number} [config.restDurationSec=1.0] - Rest duration between reps
   * @param {number} [config.fps=30] - Frame rate
   * @param {number} [config.noiseSigma=0.0] - Standard deviation of Gaussian sensor noise
   */
  constructor({
    exercise = 'squat',
    mode = SimulationMode.CLEAN_PERFECT_REP,
    repDurationSec = 2.5,
    restDurationSec = 1.0,
    fps = 30,
    noiseSigma = 0.0
  } = {}) {
    this.exercise = exercise;
    this.mode = mode;
    this.repDurationSec = repDurationSec;
    this.restDurationSec = restDurationSec;
    this.fps = fps;
    this.noiseSigma = noiseSigma;

    this.cycleDuration = repDurationSec + restDurationSec;
  }

  /**
   * Generates Gaussian random noise via Box-Muller transform.
   */
  gaussianNoise() {
    if (this.noiseSigma <= 0) return 0;
    const u1 = Math.max(1e-10, Math.random());
    const u2 = Math.random();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * this.noiseSigma;
  }

  /**
   * Creates base template of 33 landmarks for an athletic human standing upright in world coordinates.
   * Unit: meters, origin at mid-hip.
   * @returns {Array<{ x: number, y: number, z: number, visibility: number }>}
   */
  createBaseSkeleton() {
    const lm = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0.99 }));

    // Head
    lm[LANDMARK_INDEX.NOSE] = { x: 0, y: -0.85, z: 0, visibility: 0.99 };

    // Shoulders (width: ~0.4m, y: -0.65m)
    lm[LANDMARK_INDEX.LEFT_SHOULDER] = { x: 0.20, y: -0.65, z: 0, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_SHOULDER] = { x: -0.20, y: -0.65, z: 0, visibility: 0.99 };

    // Elbows (hanging naturally)
    lm[LANDMARK_INDEX.LEFT_ELBOW] = { x: 0.22, y: -0.35, z: 0, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_ELBOW] = { x: -0.22, y: -0.35, z: 0, visibility: 0.99 };

    // Wrists
    lm[LANDMARK_INDEX.LEFT_WRIST] = { x: 0.22, y: -0.05, z: 0, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_WRIST] = { x: -0.22, y: -0.05, z: 0, visibility: 0.99 };

    // Hips (width: ~0.28m, y: 0.0m)
    lm[LANDMARK_INDEX.LEFT_HIP] = { x: 0.14, y: 0.0, z: 0, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_HIP] = { x: -0.14, y: 0.0, z: 0, visibility: 0.99 };

    // Knees (y: +0.45m)
    lm[LANDMARK_INDEX.LEFT_KNEE] = { x: 0.15, y: 0.45, z: 0.02, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_KNEE] = { x: -0.15, y: 0.45, z: 0.02, visibility: 0.99 };

    // Ankles (y: +0.85m)
    lm[LANDMARK_INDEX.LEFT_ANKLE] = { x: 0.16, y: 0.85, z: 0, visibility: 0.99 };
    lm[LANDMARK_INDEX.RIGHT_ANKLE] = { x: -0.16, y: 0.85, z: 0, visibility: 0.99 };

    return lm;
  }

  /**
   * Generates a 3D landmark frame at simulation time `t` (seconds).
   * @param {number} t - Time in seconds
   * @returns {{ landmarks: Array<{ x: number, y: number, z: number, visibility: number }>, timestamp: number }}
   */
  generateFrame(t) {
    const lm = this.createBaseSkeleton();
    const cycleTime = t % this.cycleDuration;

    if (this.exercise === 'squat') {
      let progress = 0; // 0 = standing, 1 = bottom of squat
      if (cycleTime < this.repDurationSec) {
        // Smooth raised-cosine movement trajectory
        const phase = (2 * Math.PI * cycleTime) / this.repDurationSec;
        progress = (1.0 - Math.cos(phase)) / 2.0;
      }

      // Modify progress based on failure modes
      if (this.mode === SimulationMode.PARTIAL_DEPTH_FAIL) {
        // Only descends 60% of full depth (~120 deg knee angle instead of <= 90)
        progress *= 0.58;
      }

      // Vertical hip displacement (descends up to 0.40m)
      const hipDrop = progress * 0.40;
      lm[LANDMARK_INDEX.LEFT_HIP].y += hipDrop;
      lm[LANDMARK_INDEX.RIGHT_HIP].y += hipDrop;
      lm[LANDMARK_INDEX.LEFT_HIP].z -= progress * 0.15; // Hips push backward
      lm[LANDMARK_INDEX.RIGHT_HIP].z -= progress * 0.15;

      // Knees flex forward and track out
      const kneeForward = progress * 0.22;
      lm[LANDMARK_INDEX.LEFT_KNEE].y += hipDrop * 0.45;
      lm[LANDMARK_INDEX.RIGHT_KNEE].y += hipDrop * 0.45;
      lm[LANDMARK_INDEX.LEFT_KNEE].z += kneeForward;
      lm[LANDMARK_INDEX.RIGHT_KNEE].z += kneeForward;

      // Knee valgus fault: during ascent (second half of rep), knees collapse inward
      if (this.mode === SimulationMode.KNEE_VALGUS_FAIL && cycleTime > this.repDurationSec * 0.4) {
        const valgusCollapse = progress * 0.08;
        lm[LANDMARK_INDEX.LEFT_KNEE].x -= valgusCollapse; // Left knee shifts right (medial)
        lm[LANDMARK_INDEX.RIGHT_KNEE].x += valgusCollapse; // Right knee shifts left (medial)
      }

      // Torso leans forward slightly for balance
      lm[LANDMARK_INDEX.LEFT_SHOULDER].y += hipDrop * 0.9;
      lm[LANDMARK_INDEX.RIGHT_SHOULDER].y += hipDrop * 0.9;
      lm[LANDMARK_INDEX.LEFT_SHOULDER].z -= progress * 0.05;
      lm[LANDMARK_INDEX.RIGHT_SHOULDER].z -= progress * 0.05;
    } else if (this.exercise === 'bicep_curl') {
      let curlProgress = 0; // 0 = extended, 1 = fully curled
      if (cycleTime < this.repDurationSec) {
        const phase = (2 * Math.PI * cycleTime) / this.repDurationSec;
        curlProgress = (1.0 - Math.cos(phase)) / 2.0;
      }

      if (this.mode === SimulationMode.PARTIAL_DEPTH_FAIL) {
        curlProgress *= 0.55; // Aborts curl before full flexion
      }

      // Forearm rotates up around elbow
      // Elbow stays fixed near ribcage
      const forearmLength = 0.30;
      // Angle from extended (downwards) to flexed (upwards)
      const angleRad = curlProgress * 2.45; // ~140 deg range of motion

      // Left wrist trajectory
      lm[LANDMARK_INDEX.LEFT_WRIST].y = lm[LANDMARK_INDEX.LEFT_ELBOW].y + forearmLength * Math.cos(angleRad);
      lm[LANDMARK_INDEX.LEFT_WRIST].z = lm[LANDMARK_INDEX.LEFT_ELBOW].z + forearmLength * Math.sin(angleRad);

      // Right wrist trajectory
      lm[LANDMARK_INDEX.RIGHT_WRIST].y = lm[LANDMARK_INDEX.RIGHT_ELBOW].y + forearmLength * Math.cos(angleRad);
      lm[LANDMARK_INDEX.RIGHT_WRIST].z = lm[LANDMARK_INDEX.RIGHT_ELBOW].z + forearmLength * Math.sin(angleRad);
    } else if (this.exercise === 'shoulder_press') {
      let pressProgress = 0; // 0 = racked at shoulders, 1 = full overhead lockout
      if (cycleTime < this.repDurationSec) {
        const phase = (2 * Math.PI * cycleTime) / this.repDurationSec;
        pressProgress = (1.0 - Math.cos(phase)) / 2.0;
      }

      if (this.mode === SimulationMode.PARTIAL_DEPTH_FAIL) {
        pressProgress *= 0.55; // Stops midway, fails to reach full overhead lockout
      }

      // Interpolate elbows & wrists smoothly from shoulder rack -> full overhead lockout
      const lerp = (a, b, p) => a + (b - a) * p;

      lm[LANDMARK_INDEX.LEFT_ELBOW].x = lerp(0.42, 0.23, pressProgress);
      lm[LANDMARK_INDEX.LEFT_ELBOW].y = lerp(-0.56, -0.88, pressProgress);
      lm[LANDMARK_INDEX.LEFT_ELBOW].z = lerp(0.05, 0.0, pressProgress);

      lm[LANDMARK_INDEX.RIGHT_ELBOW].x = lerp(-0.42, -0.23, pressProgress);
      lm[LANDMARK_INDEX.RIGHT_ELBOW].y = lerp(-0.56, -0.88, pressProgress);
      lm[LANDMARK_INDEX.RIGHT_ELBOW].z = lerp(0.05, 0.0, pressProgress);

      lm[LANDMARK_INDEX.LEFT_WRIST].x = lerp(0.38, 0.22, pressProgress);
      lm[LANDMARK_INDEX.LEFT_WRIST].y = lerp(-0.82, -1.10, pressProgress);
      lm[LANDMARK_INDEX.LEFT_WRIST].z = lerp(0.05, 0.0, pressProgress);

      lm[LANDMARK_INDEX.RIGHT_WRIST].x = lerp(-0.38, -0.22, pressProgress);
      lm[LANDMARK_INDEX.RIGHT_WRIST].y = lerp(-0.82, -1.10, pressProgress);
      lm[LANDMARK_INDEX.RIGHT_WRIST].z = lerp(0.05, 0.0, pressProgress);
    } else if (this.exercise === 'deadlift') {
      let hingeProgress = 0; // 0 = standing tall, 1 = bottom hinge
      if (cycleTime < this.repDurationSec) {
        const phase = (2 * Math.PI * cycleTime) / this.repDurationSec;
        hingeProgress = (1.0 - Math.cos(phase)) / 2.0;
      }

      if (this.mode === SimulationMode.PARTIAL_DEPTH_FAIL) {
        hingeProgress *= 0.45; // Shallow hinge fails to reach full bottom depth
      }

      // Hips shift backward and drop slightly
      const hipDrop = hingeProgress * 0.10;
      const hipBack = hingeProgress * 0.22;
      lm[LANDMARK_INDEX.LEFT_HIP].y += hipDrop;
      lm[LANDMARK_INDEX.RIGHT_HIP].y += hipDrop;
      lm[LANDMARK_INDEX.LEFT_HIP].z -= hipBack;
      lm[LANDMARK_INDEX.RIGHT_HIP].z -= hipBack;

      // Slight knee bend for deadlift shins
      lm[LANDMARK_INDEX.LEFT_KNEE].y += hingeProgress * 0.03;
      lm[LANDMARK_INDEX.RIGHT_KNEE].y += hingeProgress * 0.03;
      lm[LANDMARK_INDEX.LEFT_KNEE].z += hingeProgress * 0.08;
      lm[LANDMARK_INDEX.RIGHT_KNEE].z += hingeProgress * 0.08;

      if (this.mode === SimulationMode.KNEE_VALGUS_FAIL && cycleTime > this.repDurationSec * 0.4) {
        const valgusCollapse = hingeProgress * 0.08;
        lm[LANDMARK_INDEX.LEFT_KNEE].x -= valgusCollapse;
        lm[LANDMARK_INDEX.RIGHT_KNEE].x += valgusCollapse;
      }

      // Torso pitches forward around hip axis
      const torsoPitch = hingeProgress * 1.15;
      const hipY = lm[LANDMARK_INDEX.LEFT_HIP].y;
      const hipZ = lm[LANDMARK_INDEX.LEFT_HIP].z;

      const shoulderY = hipY - 0.65 * Math.cos(torsoPitch);
      const shoulderZ = hipZ + 0.65 * Math.sin(torsoPitch);

      lm[LANDMARK_INDEX.LEFT_SHOULDER].y = shoulderY;
      lm[LANDMARK_INDEX.LEFT_SHOULDER].z = shoulderZ;
      lm[LANDMARK_INDEX.RIGHT_SHOULDER].y = shoulderY;
      lm[LANDMARK_INDEX.RIGHT_SHOULDER].z = shoulderZ;

      lm[LANDMARK_INDEX.NOSE].y = hipY - 0.85 * Math.cos(torsoPitch);
      lm[LANDMARK_INDEX.NOSE].z = hipZ + 0.85 * Math.sin(torsoPitch);

      // Arms hang vertically down from shoulders holding the bar
      lm[LANDMARK_INDEX.LEFT_ELBOW].y = shoulderY + 0.29;
      lm[LANDMARK_INDEX.LEFT_ELBOW].z = shoulderZ;
      lm[LANDMARK_INDEX.RIGHT_ELBOW].y = shoulderY + 0.29;
      lm[LANDMARK_INDEX.RIGHT_ELBOW].z = shoulderZ;

      lm[LANDMARK_INDEX.LEFT_WRIST].y = shoulderY + 0.58;
      lm[LANDMARK_INDEX.LEFT_WRIST].z = shoulderZ;
      lm[LANDMARK_INDEX.RIGHT_WRIST].y = shoulderY + 0.58;
      lm[LANDMARK_INDEX.RIGHT_WRIST].z = shoulderZ;
    }

    // Apply Gaussian sensor noise if enabled
    if (this.noiseSigma > 0 || this.mode === SimulationMode.NOISY_REP) {
      const sigma = this.noiseSigma > 0 ? this.noiseSigma : 0.015;
      for (const p of lm) {
        p.x += this.gaussianNoise() || (Math.random() - 0.5) * sigma;
        p.y += this.gaussianNoise() || (Math.random() - 0.5) * sigma;
        p.z += this.gaussianNoise() || (Math.random() - 0.5) * sigma;
      }
    }

    return {
      landmarks: lm,
      timestamp: t
    };
  }

  /**
   * Generates a complete sequence of N frames.
   * @param {number} totalSeconds
   * @returns {Array<{ landmarks: any[], timestamp: number }>}
   */
  generateSession(totalSeconds) {
    const totalFrames = Math.floor(totalSeconds * this.fps);
    const session = [];
    const dt = 1.0 / this.fps;

    for (let f = 0; f < totalFrames; f++) {
      const t = f * dt;
      session.push(this.generateFrame(t));
    }

    return session;
  }
}

export const SyntheticLandmarkSimulator = SyntheticPoseSimulator;
