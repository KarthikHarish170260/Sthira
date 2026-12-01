/**
 * @file geometry.js
 * @description 3D World Landmark Vector Geometry Engine.
 * Calculates joint angles using 3D inner products with numerical clamping to [-1, 1].
 * Uses preallocated Float32Array buffers to guarantee ZERO per-frame heap allocations in the hot path.
 */

// MediaPipe 33 Landmark Indices Reference
export const LANDMARK_INDEX = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32
};

// Preallocated Float32Array scratch vectors (reused across all angle calculations)
const VEC_U = new Float32Array(3);
const VEC_V = new Float32Array(3);

/**
 * Computes 3D joint angle between three points: A -> B -> C (vertex at B).
 * Uses formula: theta = arccos((BA . BC) / (|BA| * |BC|)) * (180 / pi)
 *
 * @param {{ x: number, y: number, z: number }} pointA - Landmark A
 * @param {{ x: number, y: number, z: number }} pointB - Landmark B (vertex)
 * @param {{ x: number, y: number, z: number }} pointC - Landmark C
 * @returns {number} Angle in degrees [0, 180], or NaN if points are invalid
 */
export function calculate3DAngle(pointA, pointB, pointC) {
  if (!pointA || !pointB || !pointC) return NaN;

  // Vector BA = A - B
  VEC_U[0] = pointA.x - pointB.x;
  VEC_U[1] = pointA.y - pointB.y;
  VEC_U[2] = pointA.z - pointB.z;

  // Vector BC = C - B
  VEC_V[0] = pointC.x - pointB.x;
  VEC_V[1] = pointC.y - pointB.y;
  VEC_V[2] = pointC.z - pointB.z;

  // Dot product BA . BC
  const dot = VEC_U[0] * VEC_V[0] + VEC_U[1] * VEC_V[1] + VEC_U[2] * VEC_V[2];

  // Magnitudes
  const magU = Math.sqrt(VEC_U[0] * VEC_U[0] + VEC_U[1] * VEC_U[1] + VEC_U[2] * VEC_U[2]);
  const magV = Math.sqrt(VEC_V[0] * VEC_V[0] + VEC_V[1] * VEC_V[1] + VEC_V[2] * VEC_V[2]);

  if (magU < 1e-7 || magV < 1e-7) return NaN;

  // Cosine with numerical stability clamping to [-1.0, 1.0]
  const cosTheta = Math.max(-1.0, Math.min(1.0, dot / (magU * magV)));

  return Math.acos(cosTheta) * (180.0 / Math.PI);
}

/**
 * Checks visibility confidence of landmarks.
 * @param {Array<{ visibility?: number }>} landmarks
 * @param {number[]} indices
 * @param {number} [minVisibility=0.5]
 * @returns {boolean}
 */
export function areLandmarksVisible(landmarks, indices, minVisibility = 0.5) {
  if (!landmarks || landmarks.length === 0) return false;
  for (const idx of indices) {
    const lm = landmarks[idx];
    if (!lm) return false;
    if (typeof lm.visibility === 'number' && lm.visibility < minVisibility) {
      return false;
    }
  }
  return true;
}

/**
 * Computes primary exercise joint angles and form predicates from 3D world landmarks.
 *
 * @param {Array<{ x: number, y: number, z: number, visibility?: number }>} worldLandmarks
 * @param {'squat'|'bicep_curl'|'pushup'|'shoulder_press'|'deadlift'} exerciseType
 * @returns {{
 *   primaryAngle: number,
 *   secondaryAngle: number,
 *   leftPrimary: number,
 *   rightPrimary: number,
 *   predicates: Record<string, boolean>
 * }}
 */
export function extractExerciseMetrics(worldLandmarks, exerciseType) {
  if (!worldLandmarks || worldLandmarks.length < 33) {
    return {
      primaryAngle: NaN,
      secondaryAngle: NaN,
      leftPrimary: NaN,
      rightPrimary: NaN,
      predicates: {}
    };
  }

  const lm = worldLandmarks;

  if (exerciseType === 'squat') {
    // Knee Angle: Hip (23/24) -> Knee (25/26) -> Ankle (27/28)
    const leftKnee = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_KNEE], lm[LANDMARK_INDEX.LEFT_ANKLE]);
    const rightKnee = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_KNEE], lm[LANDMARK_INDEX.RIGHT_ANKLE]);

    // Average knee angle as primary
    const primaryAngle = isNaN(leftKnee) ? rightKnee : isNaN(rightKnee) ? leftKnee : (leftKnee + rightKnee) / 2;

    // Hip Angle: Shoulder -> Hip -> Knee
    const leftHip = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_KNEE]);
    const rightHip = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_KNEE]);
    const secondaryAngle = isNaN(leftHip) ? rightHip : isNaN(rightHip) ? leftHip : (leftHip + rightHip) / 2;

    // Knee Valgus Check: Knee distance vs Ankle distance in coronal plane
    const kneeDist = Math.abs(lm[LANDMARK_INDEX.LEFT_KNEE].x - lm[LANDMARK_INDEX.RIGHT_KNEE].x);
    const ankleDist = Math.abs(lm[LANDMARK_INDEX.LEFT_ANKLE].x - lm[LANDMARK_INDEX.RIGHT_ANKLE].x);
    // Valgus occurs when knees cave inward relative to feet width
    const kneeValgus = kneeDist < ankleDist * 0.82;

    // Depth predicate: knee angle reaches <= 95 degrees
    const depthReached = primaryAngle <= 95;
    // Torso upright predicate: hip angle >= 65 degrees
    const torsoUpright = secondaryAngle >= 65;

    return {
      primaryAngle,
      secondaryAngle,
      leftPrimary: leftKnee,
      rightPrimary: rightKnee,
      predicates: {
        depth_reached: depthReached,
        knee_valgus: kneeValgus,
        torso_upright: torsoUpright
      }
    };
  } else if (exerciseType === 'bicep_curl') {
    // Elbow Angle: Shoulder (11/12) -> Elbow (13/14) -> Wrist (15/16)
    const leftElbow = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_ELBOW], lm[LANDMARK_INDEX.LEFT_WRIST]);
    const rightElbow = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_ELBOW], lm[LANDMARK_INDEX.RIGHT_WRIST]);

    // Active curling arm (minimum angle reaches flexion peak)
    const primaryAngle = isNaN(leftElbow)
      ? rightElbow
      : isNaN(rightElbow)
      ? leftElbow
      : Math.min(leftElbow, rightElbow);

    // Shoulder flexion / upper arm stability
    // Angle between torso vertical and upper arm
    const leftUpperArm = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_ELBOW]);
    const rightUpperArm = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_ELBOW]);
    const secondaryAngle = isNaN(leftUpperArm) ? rightUpperArm : isNaN(rightUpperArm) ? leftUpperArm : (leftUpperArm + rightUpperArm) / 2;

    const fullFlexion = primaryAngle <= 65;
    const fullExtension = primaryAngle >= 140;
    const upperArmStable = isNaN(secondaryAngle) || secondaryAngle <= 45; // Elbows stay near ribcage

    return {
      primaryAngle,
      secondaryAngle,
      leftPrimary: leftElbow,
      rightPrimary: rightElbow,
      predicates: {
        full_flexion: fullFlexion,
        full_extension: fullExtension,
        upper_arm_stable: upperArmStable
      }
    };
  } else if (exerciseType === 'pushup') {
    // Elbow Angle: Shoulder -> Elbow -> Wrist
    const leftElbow = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_ELBOW], lm[LANDMARK_INDEX.LEFT_WRIST]);
    const rightElbow = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_ELBOW], lm[LANDMARK_INDEX.RIGHT_WRIST]);
    const primaryAngle = isNaN(leftElbow) ? rightElbow : isNaN(rightElbow) ? leftElbow : (leftElbow + rightElbow) / 2;

    // Body alignment (Plank line): Shoulder -> Hip -> Ankle
    const bodyLine = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_ANKLE]);

    const depthReached = primaryAngle <= 90;
    const bodyStraight = bodyLine >= 160 && bodyLine <= 195;

    return {
      primaryAngle,
      secondaryAngle: bodyLine,
      leftPrimary: leftElbow,
      rightPrimary: rightElbow,
      predicates: {
        depth_reached: depthReached,
        body_straight: bodyStraight
      }
    };
  } else if (exerciseType === 'shoulder_press') {
    // Combine elbow extension (Shoulder -> Elbow -> Wrist) and shoulder elevation (Hip -> Shoulder -> Elbow)
    // so arms hanging down at sides never register as an overhead lockout.
    const leftElbow = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_ELBOW], lm[LANDMARK_INDEX.LEFT_WRIST]);
    const rightElbow = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_ELBOW], lm[LANDMARK_INDEX.RIGHT_WRIST]);
    const leftElev = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_ELBOW]);
    const rightElev = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_ELBOW]);

    const leftScore = isNaN(leftElbow) ? leftElev : isNaN(leftElev) ? leftElbow : Math.min(leftElbow, leftElev);
    const rightScore = isNaN(rightElbow) ? rightElev : isNaN(rightElev) ? rightElbow : Math.min(rightElbow, rightElev);

    const primaryAngle = isNaN(leftScore)
      ? rightScore
      : isNaN(rightScore)
      ? leftScore
      : Math.max(leftScore, rightScore);

    const elbowDiff = (!isNaN(leftElbow) && !isNaN(rightElbow)) ? Math.abs(leftElbow - rightElbow) : 0;

    // Torso vertical check using mid-shoulder to mid-hip vector magnitude along Y axis
    const midShoulderX = (lm[LANDMARK_INDEX.LEFT_SHOULDER].x + lm[LANDMARK_INDEX.RIGHT_SHOULDER].x) / 2;
    const midShoulderY = (lm[LANDMARK_INDEX.LEFT_SHOULDER].y + lm[LANDMARK_INDEX.RIGHT_SHOULDER].y) / 2;
    const midShoulderZ = (lm[LANDMARK_INDEX.LEFT_SHOULDER].z + lm[LANDMARK_INDEX.RIGHT_SHOULDER].z) / 2;
    const midHipX = (lm[LANDMARK_INDEX.LEFT_HIP].x + lm[LANDMARK_INDEX.RIGHT_HIP].x) / 2;
    const midHipY = (lm[LANDMARK_INDEX.LEFT_HIP].y + lm[LANDMARK_INDEX.RIGHT_HIP].y) / 2;
    const midHipZ = (lm[LANDMARK_INDEX.LEFT_HIP].z + lm[LANDMARK_INDEX.RIGHT_HIP].z) / 2;

    const dx = midShoulderX - midHipX;
    const dy = midShoulderY - midHipY;
    const dz = midShoulderZ - midHipZ;
    const torsoLen = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const torsoVerticalRatio = torsoLen > 1e-5 ? Math.abs(dy) / torsoLen : 1;

    const fullLockout = primaryAngle >= 150;
    const symmetricalPress = elbowDiff <= 25;
    const torsoVertical = torsoVerticalRatio >= 0.85;

    return {
      primaryAngle,
      secondaryAngle: elbowDiff,
      leftPrimary: leftScore,
      rightPrimary: rightScore,
      predicates: {
        full_lockout: fullLockout,
        symmetrical_press: symmetricalPress,
        torso_vertical: torsoVertical
      }
    };
  } else if (exerciseType === 'deadlift') {
    // Primary angle: Hip Hinge Angle (Shoulder -> Hip -> Knee)
    const leftHip = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_SHOULDER], lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_KNEE]);
    const rightHip = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_SHOULDER], lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_KNEE]);
    const primaryAngle = isNaN(leftHip) ? rightHip : isNaN(rightHip) ? leftHip : (leftHip + rightHip) / 2;

    // Secondary angle: Knee Angle (Hip -> Knee -> Ankle)
    const leftKnee = calculate3DAngle(lm[LANDMARK_INDEX.LEFT_HIP], lm[LANDMARK_INDEX.LEFT_KNEE], lm[LANDMARK_INDEX.LEFT_ANKLE]);
    const rightKnee = calculate3DAngle(lm[LANDMARK_INDEX.RIGHT_HIP], lm[LANDMARK_INDEX.RIGHT_KNEE], lm[LANDMARK_INDEX.RIGHT_ANKLE]);
    const secondaryAngle = isNaN(leftKnee) ? rightKnee : isNaN(rightKnee) ? leftKnee : (leftKnee + rightKnee) / 2;

    // Knee alignment check (avoid valgus collapse)
    const kneeDist = Math.abs(lm[LANDMARK_INDEX.LEFT_KNEE].x - lm[LANDMARK_INDEX.RIGHT_KNEE].x);
    const ankleDist = Math.abs(lm[LANDMARK_INDEX.LEFT_ANKLE].x - lm[LANDMARK_INDEX.RIGHT_ANKLE].x);
    const kneesAligned = ankleDist < 1e-4 ? true : kneeDist >= ankleDist * 0.80;

    const fullHinge = primaryAngle <= 105;
    const posteriorHinge = isNaN(secondaryAngle) ? true : secondaryAngle >= 110;

    return {
      primaryAngle,
      secondaryAngle,
      leftPrimary: leftHip,
      rightPrimary: rightHip,
      predicates: {
        full_hinge: fullHinge,
        posterior_hinge: posteriorHinge,
        knees_aligned: kneesAligned
      }
    };
  }

  return {
    primaryAngle: NaN,
    secondaryAngle: NaN,
    leftPrimary: NaN,
    rightPrimary: NaN,
    predicates: {}
  };
}
