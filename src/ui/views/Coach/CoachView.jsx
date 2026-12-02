import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Camera, 
  MonitorPlay, 
  Volume2, 
  VolumeX, 
  Gauge, 
  CheckCircle, 
  AlertCircle, 
  Check, 
  X,
  Sparkles
} from 'lucide-react';
import { registry } from '../../../core/exercises/registry.js';
import { extractExerciseMetrics } from '../../../core/pose/geometry.js';
import { OneEuroFilter } from '../../../core/pose/OneEuroFilter.js';
import { TypedRingBuffer } from '../../../core/pose/RingBuffer.js';
import { SchmittTriggerQuantizer, RepetitionAutomaton } from '../../../core/discrete/automata.js';
import { ExerciseRuleValidator } from '../../../core/discrete/logic.js';
import { SyntheticPoseSimulator, SimulationMode } from '../../../core/pose/simulator.js';
import { getLocalPoseLandmarker } from '../../../core/pose/mediapipeLoader.js';
import { SoundEngine } from '../../../core/audio/sound.js';
import { appendSession } from '../../../core/storage/clientStorage.js';
import SkeletonCanvas from './SkeletonCanvas.jsx';
import DfaVisualizer from './DfaVisualizer.jsx';
import PostSetModal from './PostSetModal.jsx';

export default function CoachView() {
  // Exercise Selection
  const exercises = registry.getAllExercises();
  const [selectedExerciseId, setSelectedExerciseId] = useState(exercises[0]?.id || 'squat');
  const currentExercise = registry.getExercise(selectedExerciseId);

  // Input Mode: 'camera' (Live Webcam) or 'demo' (Simulator)
  const [inputMode, setInputMode] = useState('camera');
  const [simMode, setSimMode] = useState(SimulationMode.CLEAN_PERFECT_REP);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Set / Session State
  const [isActive, setIsActive] = useState(false);
  const [repsCount, setRepsCount] = useState(0);
  const [invalidRepsCount, setInvalidRepsCount] = useState(0);
  const [currentState, setCurrentState] = useState(currentExercise?.automaton?.initialState || 'STANDING');
  const [lastTransition, setLastTransition] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showHud, setShowHud] = useState(true);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Performance HUD Metrics
  const [hudFps, setHudFps] = useState(30);
  const [hudInferenceMs, setHudInferenceMs] = useState(12);
  const [hudDroppedFrames, setHudDroppedFrames] = useState(0);

  // Live Form Rule State (updated at ~10 Hz to prevent React state thrash)
  const [activeFormStatus, setActiveFormStatus] = useState({
    passed: true,
    predicates: {},
    cues: []
  });

  // Hot-Path Mutable Refs (Zero React rerender overhead during 60 FPS animation loop)
  const landmarksRef = useRef([]);
  const angleRef = useRef(160);
  const formStatusRef = useRef({ valid: true });
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const lastVideoFrameTimeRef = useRef(-1);

  // Core Pipeline Instances
  const automatonRef = useRef(null);
  const quantizerRef = useRef(null);
  const filterRef = useRef(null);
  const ringBufferRef = useRef(new TypedRingBuffer(60));
  const simulatorRef = useRef(null);
  const triggeredCuesRef = useRef(new Set());

  // Initialize / Switch Exercise Pipeline
  useEffect(() => {
    if (!currentExercise) return;

    automatonRef.current = new RepetitionAutomaton(currentExercise.automaton);
    quantizerRef.current = new SchmittTriggerQuantizer(currentExercise.quantisation);
    filterRef.current = new OneEuroFilter(1.0, 0.007, 1.0);
    ringBufferRef.current.clear();
    simulatorRef.current = new SyntheticPoseSimulator({
      exercise: currentExercise.id,
      mode: simMode,
      repDurationSec: 2.5,
      restDurationSec: 0.8,
      fps: 30
    });

    setCurrentState(currentExercise.automaton.initialState);
    setRepsCount(0);
    setInvalidRepsCount(0);
    setLastTransition(null);
  }, [currentExercise, simMode]);

  // Load offline MediaPipe PoseLandmarker model when in camera mode
  useEffect(() => {
    let isMounted = true;
    if (inputMode === 'camera' && !landmarkerRef.current) {
      setIsModelLoading(true);
      getLocalPoseLandmarker()
        .then((landmarker) => {
          if (isMounted) {
            landmarkerRef.current = landmarker;
            setIsModelLoading(false);
          }
        })
        .catch((err) => {
          console.error('[CoachView] Failed to load local MediaPipe PoseLandmarker:', err);
          if (isMounted) {
            setIsModelLoading(false);
            setCameraError(err?.message ? `Pose Model: ${err.message}` : 'Failed to load offline pose landmarker model.');
          }
        });
    }
    return () => {
      isMounted = false;
    };
  }, [inputMode]);

  // Timer Tick
  useEffect(() => {
    let timerId;
    if (isActive) {
      timerId = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isActive]);

  // Camera Management - starts preview immediately in camera mode
  useEffect(() => {
    if (inputMode === 'camera') {
      let isMounted = true;
      setCameraError(null);
      navigator.mediaDevices
        ?.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' } })
        .then((stream) => {
          if (!isMounted) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch((playErr) => console.warn('[CoachView] Video play warning:', playErr));
          }
        })
        .catch((err) => {
          console.error('[CoachView] Camera access error:', err);
          if (isMounted) {
            setCameraError('Webcam not detected or camera access was denied.');
          }
        });

      return () => {
        isMounted = false;
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    }
  }, [inputMode]);

  // Main Hot Animation Loop (Runs at 30-60 FPS via rAF, UI sync at ~10 Hz)
  useEffect(() => {
    let animId;
    let lastUiSync = 0;
    let lastFrameTime = performance.now();
    let frameCount = 0;
    let fpsTimer = performance.now();
    let simTime = 0;

    const loop = (currentTime) => {
      animId = requestAnimationFrame(loop);

      const frameStart = performance.now();

      // FPS Calculation
      frameCount++;
      if (currentTime - fpsTimer >= 1000) {
        setHudFps(Math.round((frameCount * 1000) / (currentTime - fpsTimer)));
        frameCount = 0;
        fpsTimer = currentTime;
      }

      // Step 1: Obtain Pose Landmarks (Simulator or Camera)
      let landmarks = null;
      let worldLandmarks = null;

      if (inputMode === 'demo') {
        if (isActive) {
          const dt = (currentTime - lastFrameTime) / 1000.0;
          simTime += Math.min(0.05, dt);
        }
        if (simulatorRef.current) {
          const simFrame = simulatorRef.current.generateFrame(simTime);
          landmarks = simFrame.landmarks;
          worldLandmarks = simFrame.worldLandmarks || simFrame.landmarks;
        }
      } else if (inputMode === 'camera') {
        if (
          videoRef.current &&
          videoRef.current.readyState >= 2 &&
          landmarkerRef.current
        ) {
          let nowMs = Math.round(performance.now());
          if (nowMs <= lastVideoTimeRef.current) {
            nowMs = lastVideoTimeRef.current + 1;
          }
          lastVideoTimeRef.current = nowMs;

          try {
            const results = landmarkerRef.current.detectForVideo(videoRef.current, nowMs);
            if (results && results.landmarks && results.landmarks.length > 0) {
              landmarks = results.landmarks[0];
              worldLandmarks = results.worldLandmarks?.[0] || results.landmarks[0];
            } else {
              landmarks = landmarksRef.current;
            }
          } catch (detErr) {
            landmarks = landmarksRef.current;
          }
        }
      }

      lastFrameTime = currentTime;
      if (!landmarks || landmarks.length === 0) return;

      landmarksRef.current = landmarks;

      // Step 2: Extract 3D Angles
      const pointsForMetrics = worldLandmarks || landmarks;
      const rawMetrics = extractExerciseMetrics(pointsForMetrics, currentExercise.id);
      const rawAngle = rawMetrics.primaryAngle;

      // Step 3: One Euro Filter Smoothing
      let smoothedAngle = angleRef.current;
      if (!isNaN(rawAngle)) {
        smoothedAngle = filterRef.current ? filterRef.current.filter(rawAngle, currentTime / 1000.0) : rawAngle;
        angleRef.current = smoothedAngle;
        ringBufferRef.current?.push(smoothedAngle, currentTime);
      }

      // Step 4: Propositional Logic Rule Checking
      let formCheck = { passed: true, failedPredicates: [], cues: [] };
      if (currentExercise.formRules && currentExercise.formRules.length > 0) {
        formCheck = ExerciseRuleValidator.diagnoseFailure(
          currentExercise.formRules[0],
          rawMetrics.predicates,
          currentExercise.cueMessages
        );
      }
      formStatusRef.current = { valid: formCheck.passed };
      if (isActive && Array.isArray(formCheck.failedPredicates) && formCheck.failedPredicates.length > 0) {
        formCheck.failedPredicates.forEach((pred) => triggeredCuesRef.current.add(pred));
      }

      // Performance Inference Timing
      const inferenceDuration = performance.now() - frameStart;

      // Step 5: Finite Automata Step (Only active when set is active)
      let dfaStep = { nextState: currentState, output: null };
      if (isActive && !isNaN(smoothedAngle) && automatonRef.current && quantizerRef.current) {
        const symbol = quantizerRef.current.quantize(smoothedAngle);
        const prevState = automatonRef.current.currentState;
        dfaStep = automatonRef.current.step(symbol);

        // Audio Cues on state transitions
        if (soundEnabled) {
          if (dfaStep.output === 'rep_increment') {
            SoundEngine.playRepSuccessChime();
          } else if (dfaStep.nextState !== prevState) {
            if (dfaStep.nextState.toLowerCase().includes('bottom') || dfaStep.nextState.toLowerCase().includes('top')) {
              SoundEngine.playInflectionTone();
            } else if (dfaStep.nextState === currentExercise.automaton.deadState) {
              SoundEngine.playWarningTone();
            }
          }
        }
      }

      // Step 6: Throttle React State Updates to ~10 Hz (every 100ms) to ensure smooth 60 FPS
      if (currentTime - lastUiSync >= 100) {
        lastUiSync = currentTime;
        if (isActive && automatonRef.current) {
          setRepsCount(automatonRef.current.repsCounted);
          setInvalidRepsCount(automatonRef.current.invalidReps);
          setCurrentState(dfaStep.nextState);
          setLastTransition(automatonRef.current.lastTransition);
        }
        setActiveFormStatus({
          passed: formCheck.passed,
          predicates: rawMetrics.predicates,
          cues: formCheck.cues
        });
        setHudInferenceMs(Math.round(inferenceDuration * 10) / 10);

        // Voice Coaching Cue
        if (isActive && voiceEnabled && !formCheck.passed && formCheck.cues.length > 0) {
          SoundEngine.speakCue(formCheck.cues[0]);
        }
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isActive, inputMode, currentExercise, soundEnabled, voiceEnabled, currentState]);

  const handleStartPause = () => {
    setIsActive((prev) => !prev);
  };

  const handleReset = () => {
    setIsActive(false);
    setElapsedSec(0);
    setRepsCount(0);
    setInvalidRepsCount(0);
    if (automatonRef.current) automatonRef.current.reset();
    if (quantizerRef.current) quantizerRef.current.reset();
    if (filterRef.current) filterRef.current.reset();
    if (ringBufferRef.current) ringBufferRef.current.clear();
    triggeredCuesRef.current.clear();
    setCurrentState(currentExercise?.automaton?.initialState || 'STANDING');
    setLastTransition(null);
  };

  const handleFinishSet = () => {
    setIsActive(false);
    setShowSummaryModal(true);
  };

  const handleSaveSession = async () => {
    const now = Date.now();
    const summary = {
      id: `sess-${now}`,
      exerciseId: currentExercise.id,
      exerciseName: currentExercise.name,
      timestamp: now,
      isoTimestamp: new Date(now).toISOString(),
      durationSec: elapsedSec,
      repsCounted: repsCount,
      invalidReps: invalidRepsCount,
      formScore: repsCount + invalidRepsCount > 0 ? Math.round((repsCount / (repsCount + invalidRepsCount)) * 100) : 100,
      cuesTriggered: Array.from(triggeredCuesRef.current)
    };

    try {
      await appendSession(summary);
    } catch (err) {
      console.warn('[CoachView] Failed to save session:', err);
    }

    setShowSummaryModal(false);
    handleReset();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Top Controls Bar */}
      <div
        className="sthira-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-3) var(--space-4)',
          flexShrink: 0
        }}
      >
        {/* Left: Exercise & Mode Selectors */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <select
            value={selectedExerciseId}
            onChange={(e) => {
              setSelectedExerciseId(e.target.value);
              handleReset();
            }}
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name}
              </option>
            ))}
          </select>

          {/* Mode Selector */}
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: '2px', border: '1px solid var(--border-subtle)' }}>
            <button
              onClick={() => {
                setInputMode('demo');
                handleReset();
              }}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: inputMode === 'demo' ? 'var(--bg-active)' : 'transparent',
                color: inputMode === 'demo' ? 'var(--color-health)' : 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              <MonitorPlay size={14} />
              Demo Simulator
            </button>
            <button
              onClick={() => {
                setInputMode('camera');
                handleReset();
              }}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: inputMode === 'camera' ? 'var(--bg-active)' : 'transparent',
                color: inputMode === 'camera' ? 'var(--color-health)' : 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              <Camera size={14} />
              Webcam
            </button>
          </div>

          {/* Simulation Error Mode (when in demo mode) */}
          {inputMode === 'demo' && (
            <select
              value={simMode}
              onChange={(e) => setSimMode(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: simMode === SimulationMode.CLEAN_PERFECT_REP ? 'var(--color-success)' : 'var(--color-warning)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-2)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              <option value={SimulationMode.CLEAN_PERFECT_REP}>Mode: Clean Perfect Reps</option>
              <option value={SimulationMode.PARTIAL_DEPTH_FAIL}>Mode: Partial Depth Fail (No Rep)</option>
              <option value={SimulationMode.KNEE_VALGUS_FAIL}>Mode: Knee Valgus Fault</option>
              <option value={SimulationMode.NOISY_REP}>Mode: Noisy Jitter Sensor</option>
            </select>
          )}
        </div>

        {/* Right: Audio & HUD Toggles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <button
            onClick={() => setSoundEnabled((v) => !v)}
            className="badge"
            style={{
              backgroundColor: soundEnabled ? 'var(--color-health-bg)' : 'transparent',
              color: soundEnabled ? 'var(--color-health)' : 'var(--text-muted)',
              border: '1px solid var(--border-card)'
            }}
            title="Toggle Web Audio Tones"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            Audio Chimes
          </button>

          <button
            onClick={() => setShowHud((v) => !v)}
            className="badge"
            style={{
              backgroundColor: showHud ? 'var(--color-math-bg)' : 'transparent',
              color: showHud ? 'var(--color-math)' : 'var(--text-muted)',
              border: '1px solid var(--border-card)'
            }}
            title="Toggle Performance HUD"
          >
            <Gauge size={14} />
            HUD
          </button>
        </div>
      </div>

      {/* Main Workspace Layout (2 Columns) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-4)', flex: 1, minHeight: 0 }}>
        {/* Left Column: Video/Skeleton Canvas Viewport */}
        <div
          className="sthira-card"
          style={{
            position: 'relative',
            backgroundColor: '#000000',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* Live Video (used in Camera mode) */}
          {inputMode === 'camera' && (
            <video
              ref={videoRef}
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: 'scaleX(-1)' // Mirror for intuitive feedback
              }}
            />
          )}

          {/* Skeleton Overlay Canvas */}
          <SkeletonCanvas
            landmarksRef={landmarksRef}
            angleRef={angleRef}
            formStatusRef={formStatusRef}
            exerciseId={currentExercise?.id}
            width={640}
            height={480}
            mirrored={inputMode === 'camera'}
          />

          {/* Offline MediaPipe Model Loading State */}
          {isModelLoading && (
            <div
              style={{
                position: 'absolute',
                zIndex: 15,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <Sparkles size={16} color="var(--color-health)" />
              <span style={{ fontSize: 'var(--text-xs)' }}>Initializing offline AI pose landmarker...</span>
            </div>
          )}

          {/* Camera Error / Fallback Banner */}
          {cameraError && inputMode === 'camera' && (
            <div
              style={{
                position: 'absolute',
                zIndex: 25,
                textAlign: 'center',
                padding: 'var(--space-4)',
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-card)',
                maxWidth: '80%'
              }}
            >
              <AlertCircle size={32} color="var(--color-warning)" style={{ margin: '0 auto var(--space-2)' }} />
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>Webcam Inactive</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>{cameraError}</p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <button
                  onClick={() => {
                    setCameraError(null);
                    setIsModelLoading(true);
                    getLocalPoseLandmarker()
                      .then((landmarker) => {
                        landmarkerRef.current = landmarker;
                        setIsModelLoading(false);
                      })
                      .catch((err) => {
                        console.error('[CoachView] Retry failed:', err);
                        setIsModelLoading(false);
                        setCameraError('Failed to load offline pose landmarker model.');
                      });
                  }}
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    backgroundColor: 'var(--color-health)',
                    color: '#ffffff',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    fontSize: 'var(--text-xs)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Retry Loading Model
                </button>
                <button
                  onClick={() => {
                    setInputMode('demo');
                    setCameraError(null);
                  }}
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    fontSize: 'var(--text-xs)',
                    cursor: 'pointer'
                  }}
                >
                  Switch to Demo Simulator
                </button>
              </div>
            </div>
          )}

          {/* Camera Active Preview Indicator (Before Set Starts) */}
          {inputMode === 'camera' && !cameraError && !isActive && (
            <div
              style={{
                position: 'absolute',
                bottom: 'var(--space-3)',
                backgroundColor: 'rgba(7, 10, 15, 0.82)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Camera size={13} color="var(--color-health)" />
              <span>Camera preview active. Stand back until your joints are tracked, then click <strong>Start Set</strong>.</span>
            </div>
          )}

          {/* Performance HUD Overlay */}
          {showHud && (
            <div
              style={{
                position: 'absolute',
                top: 'var(--space-3)',
                left: 'var(--space-3)',
                backgroundColor: 'rgba(7, 10, 15, 0.85)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-xs)',
                fontFamily: 'var(--font-mono)',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                zIndex: 10
              }}
            >
              <div style={{ color: hudFps >= 28 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                FPS: {hudFps} / 30
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                Inference: {hudInferenceMs} ms
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                Air-Gap: 100% Offline
              </div>
            </div>
          )}

          {/* Live Coaching Cue Toast Banner */}
          {activeFormStatus.cues.length > 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: 'var(--space-4)',
                left: 'var(--space-4)',
                right: 'var(--space-4)',
                backgroundColor: 'rgba(239, 68, 68, 0.92)',
                color: '#ffffff',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 20
              }}
            >
              <AlertCircle size={18} />
              <span>{activeFormStatus.cues[0]}</span>
            </div>
          )}
        </div>

        {/* Right Column: Discrete Reasoning HUD & Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', minHeight: 0, overflowY: 'auto' }}>
          {/* Prominent Repetition Counter Card */}
          <div
            className="sthira-card"
            style={{
              padding: 'var(--space-4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--bg-surface)'
            }}
          >
            <div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Completed Repetitions
              </span>
              <div
                style={{
                  fontSize: 'var(--text-5xl)',
                  fontWeight: 900,
                  color: 'var(--color-health)',
                  lineHeight: 1.1,
                  fontFamily: 'var(--font-mono)',
                  textShadow: '0 0 20px rgba(6, 182, 212, 0.4)'
                }}
              >
                {repsCount}
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {invalidRepsCount} partial / uncounted reps
              </span>
            </div>

            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Set Timer</span>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {Math.floor(elapsedSec / 60).toString().padStart(2, '0')}:{(elapsedSec % 60).toString().padStart(2, '0')}
              </div>
              <span className="badge badge-health">
                {isActive ? 'Active Set' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Interactive Live DFA Visualizer */}
          <DfaVisualizer
            automatonDef={currentExercise?.automaton}
            currentState={currentState}
            lastTransition={lastTransition}
          />

          {/* Propositional Logic Form Rules Card */}
          <div
            className="sthira-card"
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-math)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Propositional Form Rules
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                CNF Verified
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {Object.entries(activeFormStatus.predicates || {}).map(([pred, val]) => {
                // If predicate is 'knee_valgus', false is good (NOT knee_valgus)
                const isSatisfied = pred === 'knee_valgus' ? !val : val;

                return (
                  <div
                    key={pred}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 'var(--space-2) var(--space-3)',
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${isSatisfied ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.4)'}`
                    }}
                  >
                    <span style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', color: isSatisfied ? 'var(--text-primary)' : 'var(--color-error)' }}>
                      {pred === 'knee_valgus' ? 'NOT knee_valgus' : pred}
                    </span>
                    <span
                      className={`badge ${isSatisfied ? 'badge-success' : 'badge-error'}`}
                      style={{ fontSize: '10px', padding: '2px 6px' }}
                    >
                      {isSatisfied ? <Check size={10} /> : <X size={10} />}
                      {isSatisfied ? 'SATISFIED' : 'VIOLATED'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Set Execution Controls */}
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'auto' }}>
            <button
              onClick={handleStartPause}
              style={{
                flex: 1,
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isActive ? 'var(--color-warning)' : 'var(--color-health)',
                color: 'var(--text-inverse)',
                fontWeight: 700,
                fontSize: 'var(--text-sm)',
                boxShadow: 'var(--shadow-glow-teal)'
              }}
            >
              {isActive ? <Pause size={16} /> : <Play size={16} />}
              {isActive ? 'Pause Set' : 'Start Set'}
            </button>

            <button
              onClick={handleReset}
              style={{
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-card)',
                color: 'var(--text-secondary)'
              }}
              title="Reset Set"
            >
              <RotateCcw size={16} />
            </button>

            <button
              onClick={handleFinishSet}
              disabled={repsCount === 0 && elapsedSec === 0}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-math)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 'var(--text-sm)'
              }}
            >
              Finish Set
            </button>
          </div>
        </div>
      </div>

      {/* Post-Set Summary Modal */}
      {showSummaryModal && (
        <PostSetModal
          sessionSummary={{
            exerciseName: currentExercise.name,
            repsCounted: repsCount,
            invalidReps: invalidRepsCount,
            durationSec: elapsedSec,
            formScore: repsCount + invalidRepsCount > 0 ? Math.round((repsCount / (repsCount + invalidRepsCount)) * 100) : 100
          }}
          onSave={handleSaveSession}
          onDismiss={() => setShowSummaryModal(false)}
        />
      )}
    </div>
  );
}
