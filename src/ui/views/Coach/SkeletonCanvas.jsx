import React, { useRef, useEffect } from 'react';
import { LANDMARK_INDEX } from '../../../core/pose/geometry.js';

const SKELETON_CONNECTIONS = [
  // Upper Body
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.RIGHT_SHOULDER],
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.LEFT_ELBOW],
  [LANDMARK_INDEX.LEFT_ELBOW, LANDMARK_INDEX.LEFT_WRIST],
  [LANDMARK_INDEX.RIGHT_SHOULDER, LANDMARK_INDEX.RIGHT_ELBOW],
  [LANDMARK_INDEX.RIGHT_ELBOW, LANDMARK_INDEX.RIGHT_WRIST],
  // Torso
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.LEFT_HIP],
  [LANDMARK_INDEX.RIGHT_SHOULDER, LANDMARK_INDEX.RIGHT_HIP],
  [LANDMARK_INDEX.LEFT_HIP, LANDMARK_INDEX.RIGHT_HIP],
  // Lower Body
  [LANDMARK_INDEX.LEFT_HIP, LANDMARK_INDEX.LEFT_KNEE],
  [LANDMARK_INDEX.LEFT_KNEE, LANDMARK_INDEX.LEFT_ANKLE],
  [LANDMARK_INDEX.RIGHT_HIP, LANDMARK_INDEX.RIGHT_KNEE],
  [LANDMARK_INDEX.RIGHT_KNEE, LANDMARK_INDEX.RIGHT_ANKLE]
];

export default function SkeletonCanvas({ landmarksRef, angleRef, formStatusRef, exerciseId = 'squat', width = 640, height = 480, mirrored = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const landmarks = landmarksRef.current;
      const primaryAngle = angleRef.current;
      const formStatus = formStatusRef.current || { valid: true };

      if (landmarks && landmarks.length >= 33) {
        // Determine bone color based on form validity
        const boneColor = formStatus.valid ? '#06b6d4' : '#ef4444';
        const jointColor = formStatus.valid ? '#10b981' : '#f59e0b';

        // Draw Bones / Connections
        ctx.lineWidth = 4;
        ctx.strokeStyle = boneColor;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Coordinates can be normalized [0, 1] (MediaPipe screen) or simulated world meters
        // Function to map to screen coordinates with optional mirroring
        const toScreen = (lm) => {
          // Check if coordinates are normalized [0, 1] screen landmarks (from live MediaPipe webcam)
          if (lm.x >= 0 && lm.x <= 1.0 && lm.y >= 0 && lm.y <= 1.0) {
            return {
              x: mirrored ? (1 - lm.x) * width : lm.x * width,
              y: lm.y * height
            };
          }

          // Otherwise, synthetic simulated world meters centered at hips around (0, 0)
          const scale = height * 0.45;
          const xVal = width / 2 + lm.x * scale;
          return {
            x: mirrored ? width - xVal : xVal,
            y: height * 0.55 + lm.y * scale
          };
        };

        for (const [idxA, idxB] of SKELETON_CONNECTIONS) {
          const ptA = landmarks[idxA];
          const ptB = landmarks[idxB];
          if (!ptA || !ptB) continue;

          const sA = toScreen(ptA);
          const sB = toScreen(ptB);

          ctx.beginPath();
          ctx.moveTo(sA.x, sA.y);
          ctx.lineTo(sB.x, sB.y);
          ctx.stroke();
        }

        // Draw Joint Keypoints
        for (let i = 0; i < landmarks.length; i++) {
          // Only draw major body keypoints
          if (i === 0 || (i >= 11 && i <= 16) || (i >= 23 && i <= 28)) {
            const s = toScreen(landmarks[i]);
            ctx.beginPath();
            ctx.arc(s.x, s.y, 6, 0, 2 * Math.PI);
            ctx.fillStyle = jointColor;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          }
        }

        // Draw Angle Overlay at primary joint
        if (!isNaN(primaryAngle)) {
          // Position text near primary tracked joint for the current exercise
          let targetPt = null;
          if (exerciseId === 'deadlift') {
            targetPt = landmarks[LANDMARK_INDEX.LEFT_HIP] || landmarks[LANDMARK_INDEX.RIGHT_HIP];
          } else if (exerciseId === 'squat') {
            targetPt = landmarks[LANDMARK_INDEX.LEFT_KNEE] || landmarks[LANDMARK_INDEX.RIGHT_KNEE];
          } else {
            targetPt = landmarks[LANDMARK_INDEX.RIGHT_ELBOW] || landmarks[LANDMARK_INDEX.LEFT_ELBOW] || landmarks[LANDMARK_INDEX.LEFT_KNEE];
          }
          if (targetPt) {
            const s = toScreen(targetPt);
            ctx.font = 'bold 16px monospace';
            ctx.fillStyle = 'rgba(7, 10, 15, 0.85)';
            ctx.fillRect(s.x + 12, s.y - 14, 60, 24);
            ctx.strokeStyle = boneColor;
            ctx.lineWidth = 1;
            ctx.strokeRect(s.x + 12, s.y - 14, 60, 24);

            ctx.fillStyle = '#ffffff';
            ctx.fillText(`${Math.round(primaryAngle)}°`, s.x + 18, s.y + 4);
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [width, height, landmarksRef, angleRef, formStatusRef, exerciseId, mirrored]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        objectFit: 'contain'
      }}
    />
  );
}
