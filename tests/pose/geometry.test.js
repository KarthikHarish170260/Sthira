import { describe, it, expect } from 'vitest';
import { calculate3DAngle, areLandmarksVisible, extractExerciseMetrics, LANDMARK_INDEX } from '../../src/core/pose/geometry.js';

describe('Pose Geometry: 3D Vector Inner Products & Joint Angles', () => {
  it('accurately calculates standard 90-degree right angle in 3D', () => {
    // Vertex at (0, 0, 0). Point A at (0, 1, 0), Point C at (1, 0, 0)
    const pA = { x: 0, y: 1, z: 0 };
    const pB = { x: 0, y: 0, z: 0 };
    const pC = { x: 1, y: 0, z: 0 };

    const angle = calculate3DAngle(pA, pB, pC);
    expect(angle).toBeCloseTo(90.0, 4);
  });

  it('accurately calculates 180-degree straight line angle', () => {
    // Point A at (-1, 0, 0), Vertex at (0, 0, 0), Point C at (1, 0, 0)
    const pA = { x: -1, y: 0, z: 0 };
    const pB = { x: 0, y: 0, z: 0 };
    const pC = { x: 1, y: 0, z: 0 };

    const angle = calculate3DAngle(pA, pB, pC);
    expect(angle).toBeCloseTo(180.0, 4);
  });

  it('handles identical / colinear vectors without NaN via numerical clamping', () => {
    const pA = { x: 1.0000000001, y: 0, z: 0 };
    const pB = { x: 0, y: 0, z: 0 };
    const pC = { x: 2.0000000002, y: 0, z: 0 };

    const angle = calculate3DAngle(pA, pB, pC);
    expect(isNaN(angle)).toBe(false);
    expect(angle).toBeCloseTo(0.0, 2);
  });

  it('gates visibility based on landmark confidence threshold', () => {
    const landmarks = [
      { x: 0, y: 0, z: 0, visibility: 0.9 },
      { x: 1, y: 1, z: 1, visibility: 0.3 }
    ];

    expect(areLandmarksVisible(landmarks, [0], 0.5)).toBe(true);
    expect(areLandmarksVisible(landmarks, [0, 1], 0.5)).toBe(false);
  });

  it('extracts squat knee and hip metrics from 33-landmark skeleton', () => {
    const lm = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0.99 }));
    // Setup 90-degree knee flexion: Hip at (0.2, 0, 0), Knee at (0.2, 0.4, 0), Ankle at (0.2, 0.4, 0.4)
    lm[LANDMARK_INDEX.LEFT_HIP] = { x: 0.2, y: 0, z: 0 };
    lm[LANDMARK_INDEX.LEFT_KNEE] = { x: 0.2, y: 0.4, z: 0 };
    lm[LANDMARK_INDEX.LEFT_ANKLE] = { x: 0.2, y: 0.4, z: 0.4 };

    // Shoulders
    lm[LANDMARK_INDEX.LEFT_SHOULDER] = { x: 0.2, y: -0.6, z: 0 };

    const metrics = extractExerciseMetrics(lm, 'squat');
    expect(metrics.primaryAngle).toBeCloseTo(90.0, 1);
    expect(metrics.predicates.depth_reached).toBe(true);
  });

  it('extracts pushup elbow angle and plank line metrics', () => {
    const lm = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0.99 }));
    // 90 deg elbow flexion
    lm[LANDMARK_INDEX.LEFT_SHOULDER] = { x: 0.2, y: 0, z: 0 };
    lm[LANDMARK_INDEX.LEFT_ELBOW] = { x: 0.4, y: 0, z: 0 };
    lm[LANDMARK_INDEX.LEFT_WRIST] = { x: 0.4, y: 0.2, z: 0 };

    // Straight plank line (180 deg)
    lm[LANDMARK_INDEX.LEFT_HIP] = { x: 0.2, y: -0.4, z: 0 };
    lm[LANDMARK_INDEX.LEFT_ANKLE] = { x: 0.2, y: -0.8, z: 0 };

    const metrics = extractExerciseMetrics(lm, 'pushup');
    expect(metrics.primaryAngle).toBeCloseTo(90.0, 1);
    expect(metrics.predicates.depth_reached).toBe(true);
  });
});
