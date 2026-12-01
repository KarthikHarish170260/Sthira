import React, { useState, useMemo } from 'react';
import { 
  Scan, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Clock, 
  Play, 
  Pause, 
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';

export default function PostureView() {
  // Posture assessment metrics (degrees and offsets)
  const [headAngle, setHeadAngle] = useState(52); // Normal >= 50
  const [shoulderFlexion, setShoulderFlexion] = useState(172); // Normal >= 165
  const [shoulderOffsetMm, setShoulderOffsetMm] = useState(4); // Normal < 8mm
  const [pelvicTiltMm, setPelvicTiltMm] = useState(3); // Normal < 6mm
  const [hipHingeAngle, setHipHingeAngle] = useState(85); // Normal >= 80

  // Active corrective drill timer state
  const [selectedDrill, setSelectedDrill] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Compute Functional Posture & Mobility Score (0 - 100)
  const assessment = useMemo(() => {
    // 1. Head posture (25 pts max)
    const headScore = Math.min(25, Math.max(5, (headAngle / 55) * 25));
    // 2. Shoulder mobility (25 pts max)
    const shoulderScore = Math.min(25, Math.max(5, (shoulderFlexion / 175) * 25 - (shoulderOffsetMm * 0.8)));
    // 3. Pelvic symmetry (25 pts max)
    const pelvicScore = Math.min(25, Math.max(5, 25 - pelvicTiltMm * 2.2));
    // 4. Hip hinge mobility (25 pts max)
    const hipScore = Math.min(25, Math.max(5, (hipHingeAngle / 90) * 25));

    const total = Math.round(headScore + shoulderScore + pelvicScore + hipScore);

    const faults = [];
    if (headAngle < 48) {
      faults.push({
        id: 'forward_head',
        title: 'Forward Head Posture ("Tech Neck")',
        severity: 'Moderate',
        desc: 'Craniovertebral angle is below 48°. Causes sternocleidomastoid tightness and upper trapezius strain.',
        remedy: 'Suboccipital Chin Tucks & Levator Scapulae Stretch'
      });
    }
    if (shoulderFlexion < 160) {
      faults.push({
        id: 'tight_lats',
        title: 'Restricted Overhead Shoulder Flexion',
        severity: 'Attention',
        desc: 'Latissimus dorsi and pectoralis minor restricting end-range shoulder overhead mechanics.',
        remedy: 'Foam Roller Thoracic Extension & Wall Angels'
      });
    }
    if (shoulderOffsetMm > 8) {
      faults.push({
        id: 'asymmetry',
        title: 'Bilateral Shoulder Height Imbalance',
        severity: 'Mild',
        desc: `Elevated shoulder by ${shoulderOffsetMm}mm. Often linked to unilateral bag carrying or dominant side tension.`,
        remedy: 'Upper Trap Release & Single-Arm Farmer Carries'
      });
    }
    if (pelvicTiltMm > 6) {
      faults.push({
        id: 'pelvic_tilt',
        title: 'Lateral Pelvic Elevation',
        severity: 'Attention',
        desc: 'Uneven hip heights in quiet standing. Can alter spinal facet joint loading.',
        remedy: 'Quadratus Lumborum Stretch & Side Planks'
      });
    }

    return {
      total,
      headScore: Math.round(headScore),
      shoulderScore: Math.round(shoulderScore),
      pelvicScore: Math.round(pelvicScore),
      hipScore: Math.round(hipScore),
      faults
    };
  }, [headAngle, shoulderFlexion, shoulderOffsetMm, pelvicTiltMm, hipHingeAngle]);

  const CORRECTIVE_DRILLS = [
    {
      id: 'chin_tuck',
      title: 'Suboccipital Chin Tucks',
      duration: 45,
      target: 'Deep Cervical Flexors',
      instructions: 'Keep eyes forward. Gently retract chin directly backward into cervical spine like creating a double chin. Hold 3s, repeat.',
      benefit: 'Relieves cervical disc compression and re-educates longus colli muscle group.'
    },
    {
      id: 'wall_angels',
      title: 'Scapular Wall Angels',
      duration: 60,
      target: 'Lower Trapezius & Serratus',
      instructions: 'Stand flat against wall with heels, sacrum, thoracic spine, and elbows touching wall. Slide arms overhead without arching lower back.',
      benefit: 'Restores upward scapular rotation and opens tight anterior chest walls.'
    },
    {
      id: 'couch_stretch',
      title: 'Active Hip Flexor Couch Stretch',
      duration: 60,
      target: 'Psoas Major & Rectus Femoris',
      instructions: 'Rear foot elevated on box/chair with knee on pad. Squeeze glute on rear leg to drive pelvis forward into anterior hip extension.',
      benefit: 'Directly counters anterior pelvic tilt caused by prolonged sedentary sitting.'
    },
    {
      id: 'thoracic_opener',
      title: 'Thoracic Windmill Rotation',
      duration: 45,
      target: 'Mid-Thoracic Spine',
      instructions: 'Side-lying position with top knee pinned at 90° over roller. Sweep top arm in a wide arc across the floor behind you.',
      benefit: 'Mobilizes the T1-T12 thoracic vertebrae to protect the lumbar spine during lifts.'
    }
  ];

  const currentDrill = CORRECTIVE_DRILLS[selectedDrill];

  // Timer tick
  React.useEffect(() => {
    let intervalId;
    if (isTimerRunning && timerSeconds > 0) {
      intervalId = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(intervalId);
  }, [isTimerRunning, timerSeconds]);

  const handleSelectDrill = (idx) => {
    setSelectedDrill(idx);
    setTimerSeconds(CORRECTIVE_DRILLS[idx].duration);
    setIsTimerRunning(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          borderLeft: '4px solid var(--color-health)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-3) var(--space-4)'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scan size={20} color="var(--color-health)" />
            AI Posture & Functional Mobility Screen
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginTop: '2px' }}>
            Biomechanical joint range-of-motion (ROM) assessment, tech-neck evaluation, and personalized corrective exercise prescriptions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Functional Alignment Score</span>
            <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: assessment.total >= 85 ? 'var(--color-success)' : assessment.total >= 70 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
              {assessment.total} / 100
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Controls & Diagnostics (Left) + Corrective Drills (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-4)', flex: 1, minHeight: 0 }}>
        {/* Left Column: ROM Sliders & Fault Diagnostics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', overflowY: 'auto' }}>
          {/* Diagnostic Parameter Sliders */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Biomechanical ROM Measurements
            </h2>

            {/* Craniovertebral Angle */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Craniovertebral Angle (Head/Neck)</span>
                <span style={{ fontWeight: 700, color: headAngle >= 50 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {headAngle}° {headAngle >= 50 ? '(Optimal)' : '(Tech Neck Forward)'}
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="65"
                value={headAngle}
                onChange={(e) => setHeadAngle(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-health)' }}
              />
            </div>

            {/* Overhead Shoulder Flexion */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Overhead Shoulder Flexion ROM</span>
                <span style={{ fontWeight: 700, color: shoulderFlexion >= 165 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {shoulderFlexion}° {shoulderFlexion >= 165 ? '(Full ROM)' : '(Lat/Chest Tightness)'}
                </span>
              </div>
              <input
                type="range"
                min="130"
                max="180"
                value={shoulderFlexion}
                onChange={(e) => setShoulderFlexion(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-health)' }}
              />
            </div>

            {/* Bilateral Shoulder Imbalance */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Shoulder Height Asymmetry</span>
                <span style={{ fontWeight: 700, color: shoulderOffsetMm <= 6 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {shoulderOffsetMm} mm {shoulderOffsetMm <= 6 ? '(Balanced)' : '(Unilateral Elevation)'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                value={shoulderOffsetMm}
                onChange={(e) => setShoulderOffsetMm(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-health)' }}
              />
            </div>

            {/* Lateral Pelvic Tilt */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Lateral Pelvic / Hip Height Tilt</span>
                <span style={{ fontWeight: 700, color: pelvicTiltMm <= 5 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {pelvicTiltMm} mm {pelvicTiltMm <= 5 ? '(Level Pelvis)' : '(Lateral Shift)'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={pelvicTiltMm}
                onChange={(e) => setPelvicTiltMm(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-health)' }}
              />
            </div>
          </div>

          {/* Faults Detected & Corrective Alerts */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Detected Faults & Anatomical Impact ({assessment.faults.length})
            </h2>

            {assessment.faults.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: 'var(--space-3)', backgroundColor: 'rgba(16, 185, 129, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <CheckCircle2 size={18} color="var(--color-success)" />
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', fontWeight: 600 }}>
                  Excellent Alignment! Zero significant structural faults detected.
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {assessment.faults.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      padding: 'var(--space-3)',
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                        {f.title}
                      </span>
                      <span className="badge" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)', fontSize: '10px' }}>
                        {f.severity}
                      </span>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{f.desc}</p>
                    <div style={{ fontSize: '11px', color: 'var(--color-health)', fontWeight: 600, marginTop: '2px' }}>
                      Recommended: {f.remedy}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Corrective Exercise Station */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', overflowY: 'auto' }}>
          <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
            Prescribed Corrective Drills
          </h2>

          {/* Drill Selector Tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {CORRECTIVE_DRILLS.map((drill, idx) => (
              <button
                key={drill.id}
                onClick={() => handleSelectDrill(idx)}
                style={{
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: selectedDrill === idx ? 'var(--bg-active)' : 'var(--bg-surface)',
                  border: selectedDrill === idx ? '1px solid var(--color-health)' : '1px solid var(--border-card)',
                  color: selectedDrill === idx ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>{drill.title}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Target: {drill.target}</div>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--color-health)', fontWeight: 600 }}>
                  {drill.duration}s
                </span>
              </button>
            ))}
          </div>

          {/* Active Drill Station & Live Hold Timer */}
          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-card)',
              marginTop: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-health)' }}>
                {currentDrill.title}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} color="var(--text-muted)" />
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 'var(--text-lg)', color: timerSeconds > 0 ? 'var(--text-primary)' : 'var(--color-success)' }}>
                  {timerSeconds}s
                </span>
              </div>
            </div>

            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {currentDrill.instructions}
            </p>

            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Benefit: {currentDrill.benefit}
            </div>

            {/* Timer Controls */}
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              <button
                onClick={() => setIsTimerRunning((v) => !v)}
                style={{
                  flex: 1,
                  padding: 'var(--space-2)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isTimerRunning ? 'var(--color-warning)' : 'var(--color-health)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 'var(--text-xs)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                {isTimerRunning ? <Pause size={14} /> : <Play size={14} />}
                {isTimerRunning ? 'Pause Hold' : timerSeconds === 0 ? 'Completed!' : 'Start Hold'}
              </button>

              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(currentDrill.duration);
                }}
                style={{
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border-card)',
                  cursor: 'pointer'
                }}
                title="Reset Timer"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
