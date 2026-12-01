import React, { useState, useEffect, useRef } from 'react';
import { 
  Crosshair, 
  CheckCircle2, 
  RotateCcw, 
  Play, 
  ArrowRight, 
  Sparkles, 
  Sliders, 
  X 
} from 'lucide-react';
import { SyntheticLandmarkSimulator } from '../../../core/pose/simulator.js';

export default function CalibrationWizard({ onClose, onSaveCalibration }) {
  const [exerciseId, setExerciseId] = useState('squat');
  const [wizardStep, setWizardStep] = useState(1); // 1: Select/Intro, 2: Standing Calibration, 3: 2-Rep Depth Capture, 4: Results & Save
  const [useSimulator, setUseSimulator] = useState(true);

  // Live angle measurement during calibration
  const [liveAngle, setLiveAngle] = useState(160);
  const [capturedHighAngle, setCapturedHighAngle] = useState(null);
  const [capturedLowAngle, setCapturedLowAngle] = useState(null);
  const [repCount, setRepCount] = useState(0);

  const simulatorRef = useRef(new SyntheticLandmarkSimulator({ exerciseId: 'squat', noiseLevel: 0.005 }));
  const minAngleRef = useRef(180);

  // Switch simulator exercise
  useEffect(() => {
    simulatorRef.current = new SyntheticLandmarkSimulator({ exerciseId, noiseLevel: 0.005 });
    minAngleRef.current = 180;
    setCapturedHighAngle(null);
    setCapturedLowAngle(null);
    setRepCount(0);
  }, [exerciseId]);

  // Live loop for calibration signal
  useEffect(() => {
    let animId;
    let simTime = 0;
    let lastTime = performance.now();

    const loop = (currentTime) => {
      animId = requestAnimationFrame(loop);
      const dt = (currentTime - lastTime) / 1000.0;
      lastTime = currentTime;
      simTime += Math.min(0.05, dt);

      if (useSimulator) {
        const period = 3.0;
        const phase = (2 * Math.PI * (simTime % period)) / period;
        const progress = (1.0 - Math.cos(phase)) / 2.0;
        const baseHigh = exerciseId === 'squat' || exerciseId === 'deadlift' ? 160 : exerciseId === 'shoulder_press' ? 155 : 145;
        const baseLow = exerciseId === 'deadlift' ? 100 : exerciseId === 'shoulder_press' ? 90 : exerciseId === 'squat' ? 88 : 50;
        const angle = baseHigh - progress * (baseHigh - baseLow) + (Math.random() - 0.5) * 1.5;
        setLiveAngle(Math.round(angle));

        if (wizardStep === 3) {
          // Track minimum angle reached during depth capture
          if (angle < minAngleRef.current) {
            minAngleRef.current = angle;
          }
          // Detect completed reps via simulator phase
          const repCycle = Math.floor(simTime / period);
          setRepCount(Math.min(2, repCycle));
          if (repCycle >= 2 && !capturedLowAngle) {
            setCapturedLowAngle(Math.round(minAngleRef.current));
            setWizardStep(4);
          }
        }
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [useSimulator, wizardStep, capturedLowAngle]);

  // Capture High Angle (Standing / Full Extension)
  const handleCaptureHigh = () => {
    setCapturedHighAngle(liveAngle);
    minAngleRef.current = liveAngle;
    setWizardStep(3);
  };

  // Capture Low Angle Manually if not auto-triggered
  const handleCaptureLowManual = () => {
    setCapturedLowAngle(liveAngle);
    setWizardStep(4);
  };

  // Save personalized calibration
  const handleSaveAndApply = async () => {
    const defaultHigh = exerciseId === 'squat' || exerciseId === 'deadlift' ? 160 : exerciseId === 'shoulder_press' ? 155 : 145;
    const defaultLow = exerciseId === 'deadlift' ? 100 : exerciseId === 'shoulder_press' ? 90 : exerciseId === 'squat' ? 90 : 50;
    const high = capturedHighAngle || defaultHigh;
    const low = capturedLowAngle || defaultLow;

    const calibrationPayload = {
      exerciseId,
      highThreshold: high,
      lowThreshold: low,
      hysteresisBand: 5,
      calibratedAt: new Date().toISOString()
    };

    if (onSaveCalibration) {
      await onSaveCalibration(calibrationPayload);
    }

    if (onClose) onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(7, 10, 15, 0.88)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="sthira-card"
        style={{
          width: '560px',
          maxWidth: '92vw',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-5)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Wizard Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="badge badge-health">2-Rep Calibration Wizard</span>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: '4px' }}>
              Personalize Biomechanical Thresholds
            </h2>
          </div>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Step Progression Indicators */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '2px',
                backgroundColor: wizardStep >= step ? 'var(--color-health)' : 'var(--border-subtle)',
                transition: 'all 0.2s ease'
              }}
            />
          ))}
        </div>

        {/* Step 1: Exercise Selection */}
        {wizardStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              Standard generic thresholds do not account for individual limb lengths and mobility constraints. This 2-rep wizard calibrates your custom Schmitt-trigger boundaries [&theta;_low, &theta;_high].
            </p>

            <div>
              <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Target Exercise:</label>
              <select
                value={exerciseId}
                onChange={(e) => setExerciseId(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  padding: 'var(--space-3)',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-md)',
                  color: '#fff',
                  fontSize: 'var(--text-sm)'
                }}
              >
                <option value="squat">Squat (Hip-Knee-Ankle Angle)</option>
                <option value="bicep_curl">Bicep Curl (Shoulder-Elbow-Wrist Angle)</option>
                <option value="shoulder_press">Overhead Shoulder Press (Overhead Extension)</option>
                <option value="deadlift">Deadlift (Shoulder-Hip-Knee Hinge)</option>
              </select>
            </div>

            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)'
            }}>
              <strong>Calibration Protocol:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '4px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <li>Step 1: Stand in natural upright extension (capture &theta;_high).</li>
                <li>Step 2: Perform 2 comfortable full-depth repetitions (capture &theta;_low).</li>
                <li>Step 3: Auto-generate hysteresis deadbands and store in <code>settings.json</code>.</li>
              </ul>
            </div>

            <button
              onClick={() => setWizardStep(2)}
              className="btn btn-primary"
              style={{ padding: 'var(--space-3)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}
            >
              Start Calibration <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2: Standing/Extension Capture */}
        {wizardStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', textAlign: 'center' }}>
            <div>
              <span className="badge badge-math">Step 1 of 2</span>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: '6px' }}>
                Capture Baseline Extension (&theta;_high)
              </h3>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Assume your comfortable starting position.
              </p>
            </div>

            <div style={{
              padding: 'var(--space-6)',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-card)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 'var(--space-2)'
            }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Current Joint Angle</span>
              <span style={{ fontSize: '48px', fontWeight: 800, color: 'var(--color-math)', fontFamily: 'monospace' }}>
                {liveAngle}&deg;
              </span>
              <span className="badge badge-health">Stable Baseline Signal</span>
            </div>

            <button
              onClick={handleCaptureHigh}
              className="btn btn-primary"
              style={{ padding: 'var(--space-3)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}
            >
              Lock Starting Angle ({liveAngle}&deg;) <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 3: 2-Rep Depth Capture */}
        {wizardStep === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', textAlign: 'center' }}>
            <div>
              <span className="badge badge-math">Step 2 of 2</span>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: '6px' }}>
                Perform 2 Full-Depth Repetitions
              </h3>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Move down into full inflection depth and return to standing.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Live Angle</span>
                <p style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-math)', marginTop: '4px' }}>
                  {liveAngle}&deg;
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Reps Completed</span>
                <p style={{ fontSize: '36px', fontWeight: 800, color: repCount >= 2 ? 'var(--color-success)' : '#fff', marginTop: '4px' }}>
                  {repCount} / 2
                </p>
              </div>
            </div>

            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              Lowest Depth Recorded: <strong>{Math.round(minAngleRef.current)}&deg;</strong>
            </div>

            <button
              onClick={handleCaptureLowManual}
              className="btn btn-secondary"
              style={{ padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-xs)' }}
            >
              Capture Minimum Depth Manually ({liveAngle}&deg;)
            </button>
          </div>
        )}

        {/* Step 4: Results & Save */}
        {wizardStep === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2 size={36} color="var(--color-success)" style={{ margin: '0 auto' }} />
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginTop: '8px' }}>
                Personalized Thresholds Calibrated!
              </h3>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                Schmitt-trigger hysteresis parameters calculated with a 5&deg; anti-chattering deadband.
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'var(--space-3)',
              backgroundColor: 'var(--bg-card)',
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-card)'
            }}>
              <div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Standing &theta;_high:</span>
                <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-math)' }}>
                  {capturedHighAngle || 160}&deg;
                </p>
              </div>

              <div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Inflection &theta;_low:</span>
                <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-health)' }}>
                  {capturedLowAngle || 90}&deg;
                </p>
              </div>
            </div>

            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-success)',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-success)'
            }}>
              Will be saved atomically to <code>settings.json</code> and applied immediately to the live coach engine.
            </div>

            <button
              onClick={handleSaveAndApply}
              className="btn btn-primary"
              style={{ padding: 'var(--space-3)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}
            >
              Save & Apply Calibration
            </button>
          </div>
        )}
      </div>
    </div>
  );
}