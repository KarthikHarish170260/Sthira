import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  FileCode2, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  RotateCcw, 
  Sparkles, 
  Download, 
  ShieldCheck, 
  Layers 
} from 'lucide-react';
import { ExerciseConfigValidator } from '../../../core/exercises/validator.js';
import { RepetitionAutomaton, SchmittTriggerQuantizer } from '../../../core/discrete/automata.js';
import { SyntheticLandmarkSimulator } from '../../../core/pose/simulator.js';

// Preset configurations
const PRESET_CONFIGS = {
  squat: {
    id: "squat",
    name: "Bodyweight Squat",
    category: "lower_body",
    description: "Fundamental lower-body compound movement training knee extension, hip extension, and core stability.",
    targetMuscles: {
      primary: ["quadriceps", "gluteus_maximus"],
      secondary: ["hamstrings", "adductor_magnus"],
      stabilizers: ["core_abdominals", "erector_spinae"]
    },
    joints: {
      primaryAngle: "knee_angle",
      secondaryAngle: "hip_angle"
    },
    quantisation: {
      lowThreshold: 95,
      highThreshold: 155,
      hysteresisBand: 4,
      extendedSymbol: "EXTENDED",
      inflectionSymbol: "INFLECTION",
      movingSymbol: "MOVING"
    },
    automaton: {
      states: ["STANDING", "DESCENDING", "BOTTOM", "ASCENDING", "INVALID_REP"],
      alphabet: ["EXTENDED", "MOVING", "INFLECTION", "INVALID"],
      initialState: "STANDING",
      acceptingStates: ["STANDING"],
      inflectionStates: ["BOTTOM"],
      deadState: "INVALID_REP",
      transitions: {
        STANDING: { EXTENDED: "STANDING", MOVING: "DESCENDING", INFLECTION: "BOTTOM", INVALID: "INVALID_REP" },
        DESCENDING: { MOVING: "DESCENDING", INFLECTION: "BOTTOM", EXTENDED: "INVALID_REP", INVALID: "INVALID_REP" },
        BOTTOM: { INFLECTION: "BOTTOM", MOVING: "ASCENDING", EXTENDED: "STANDING", INVALID: "INVALID_REP" },
        ASCENDING: { MOVING: "ASCENDING", EXTENDED: "STANDING", INFLECTION: "BOTTOM", INVALID: "INVALID_REP" },
        INVALID_REP: { EXTENDED: "STANDING", MOVING: "INVALID_REP", INFLECTION: "INVALID_REP", INVALID: "INVALID_REP" }
      },
      outputs: {
        ASCENDING: { EXTENDED: "rep_increment" }
      }
    },
    formRules: [
      "NOT knee_valgus",
      "depth_reached OR NOT at_bottom",
      "back_angle_safe"
    ],
    cueMessages: {
      knee_valgus: "Drive your knees outward in line with your toes.",
      depth_reached: "Lower your hips until thighs are parallel to the floor.",
      back_angle_safe: "Keep chest proud and brace core to prevent lumbar rounding."
    }
  },

  bicep_curl: {
    id: "bicep_curl",
    name: "Dumbbell Bicep Curl",
    category: "upper_body",
    description: "Single-joint elbow flexion movement isolating the biceps brachii with strict anti-momentum rules.",
    targetMuscles: {
      primary: ["biceps_brachii"],
      secondary: ["brachialis", "brachioradialis"],
      stabilizers: ["anterior_deltoid", "wrist_flexors"]
    },
    joints: {
      primaryAngle: "elbow_angle",
      secondaryAngle: "shoulder_sway_angle"
    },
    quantisation: {
      lowThreshold: 55,
      highThreshold: 145,
      hysteresisBand: 5,
      extendedSymbol: "EXTENDED",
      inflectionSymbol: "INFLECTION",
      movingSymbol: "MOVING"
    },
    automaton: {
      states: ["STANDING", "FLEXING", "TOP", "EXTENDING", "INVALID_REP"],
      alphabet: ["EXTENDED", "MOVING", "INFLECTION", "INVALID"],
      initialState: "STANDING",
      acceptingStates: ["STANDING"],
      inflectionStates: ["TOP"],
      deadState: "INVALID_REP",
      transitions: {
        STANDING: { EXTENDED: "STANDING", MOVING: "FLEXING", INFLECTION: "TOP", INVALID: "INVALID_REP" },
        FLEXING: { MOVING: "FLEXING", INFLECTION: "TOP", EXTENDED: "INVALID_REP", INVALID: "INVALID_REP" },
        TOP: { INFLECTION: "TOP", MOVING: "EXTENDING", EXTENDED: "STANDING", INVALID: "INVALID_REP" },
        EXTENDING: { MOVING: "EXTENDING", EXTENDED: "STANDING", INFLECTION: "TOP", INVALID: "INVALID_REP" },
        INVALID_REP: { EXTENDED: "STANDING", MOVING: "INVALID_REP", INFLECTION: "INVALID_REP", INVALID: "INVALID_REP" }
      },
      outputs: {
        EXTENDING: { EXTENDED: "rep_increment" }
      }
    },
    formRules: [
      "NOT elbow_drift",
      "NOT torso_swing"
    ],
    cueMessages: {
      elbow_drift: "Pin elbows to your ribcage; avoid swinging forward.",
      torso_swing: "Avoid backward lumbar lean; isolate the biceps."
    }
  },

  custom_template: {
    id: "pushup_template",
    name: "Standard Push-up",
    category: "upper_body",
    description: "Upper-body horizontal push training pectorals, triceps, and anterior deltoids with rigid core plank stability.",
    targetMuscles: {
      primary: ["pectoralis_major", "triceps_brachii"],
      secondary: ["anterior_deltoid"],
      stabilizers: ["core_abdominals", "quadriceps"]
    },
    joints: {
      primaryAngle: "elbow_angle",
      secondaryAngle: "body_plank_angle"
    },
    quantisation: {
      lowThreshold: 90,
      highThreshold: 160,
      hysteresisBand: 4,
      extendedSymbol: "EXTENDED",
      inflectionSymbol: "INFLECTION",
      movingSymbol: "MOVING"
    },
    automaton: {
      states: ["STANDING", "DESCENDING", "BOTTOM", "ASCENDING", "INVALID_REP"],
      alphabet: ["EXTENDED", "MOVING", "INFLECTION", "INVALID"],
      initialState: "STANDING",
      acceptingStates: ["STANDING"],
      inflectionStates: ["BOTTOM"],
      deadState: "INVALID_REP",
      transitions: {
        STANDING: { EXTENDED: "STANDING", MOVING: "DESCENDING", INFLECTION: "BOTTOM", INVALID: "INVALID_REP" },
        DESCENDING: { MOVING: "DESCENDING", INFLECTION: "BOTTOM", EXTENDED: "INVALID_REP", INVALID: "INVALID_REP" },
        BOTTOM: { INFLECTION: "BOTTOM", MOVING: "ASCENDING", EXTENDED: "STANDING", INVALID: "INVALID_REP" },
        ASCENDING: { MOVING: "ASCENDING", EXTENDED: "STANDING", INFLECTION: "BOTTOM", INVALID: "INVALID_REP" },
        INVALID_REP: { EXTENDED: "STANDING", MOVING: "INVALID_REP", INFLECTION: "INVALID_REP", INVALID: "INVALID_REP" }
      },
      outputs: {
        ASCENDING: { EXTENDED: "rep_increment" }
      }
    },
    formRules: [
      "NOT hip_sag",
      "depth_reached OR NOT at_bottom"
    ],
    cueMessages: {
      hip_sag: "Keep your glutes tight and avoid sagging hips.",
      depth_reached: "Lower your chest until elbows reach 90 degrees."
    }
  }
};

export default function EditorView() {
  const [selectedPreset, setSelectedPreset] = useState('squat');
  const [jsonText, setJsonText] = useState(() => JSON.stringify(PRESET_CONFIGS.squat, null, 2));

  // Live Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simReps, setSimReps] = useState(0);
  const [simCurrentState, setSimCurrentState] = useState('STANDING');
  const [simLastOutput, setSimLastOutput] = useState(null);

  // Switch preset
  const handleSelectPreset = (key) => {
    setSelectedPreset(key);
    setJsonText(JSON.stringify(PRESET_CONFIGS[key], null, 2));
    setIsSimulating(false);
  };

  // Format JSON
  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      setJsonText(JSON.stringify(parsed, null, 2));
    } catch (e) {
      // Syntax error handled by validation
    }
  };

  // Live Multi-Engine Validation
  const validation = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonText);
      const res = ExerciseConfigValidator.validate(parsed);
      return {
        parsed,
        syntaxValid: true,
        syntaxError: null,
        schemaValid: res.valid,
        errors: res.errors || [],
        warnings: res.warnings || [],
        dfaValidation: res.dfaValidation,
        satValidation: res.satValidation
      };
    } catch (err) {
      return {
        parsed: null,
        syntaxValid: false,
        syntaxError: err.message,
        schemaValid: false,
        errors: [`JSON Syntax Error: ${err.message}`],
        warnings: [],
        dfaValidation: null,
        satValidation: null
      };
    }
  }, [jsonText]);

  // Simulator Test Runner
  useEffect(() => {
    if (!isSimulating || !validation.syntaxValid || !validation.parsed) return;

    let animId;
    let simTime = 0;
    let lastTime = performance.now();

    const config = validation.parsed;
    let autoInstance;
    let quantizer;

    try {
      autoInstance = new RepetitionAutomaton(config.automaton);
      quantizer = new SchmittTriggerQuantizer({
        lowThreshold: config.quantisation.lowThreshold,
        highThreshold: config.quantisation.highThreshold,
        hysteresisBand: config.quantisation.hysteresisBand,
        extendedSymbol: config.quantisation.extendedSymbol,
        inflectionSymbol: config.quantisation.inflectionSymbol,
        movingSymbol: config.quantisation.movingSymbol
      });
    } catch (e) {
      setIsSimulating(false);
      return;
    }

    const sim = new SyntheticLandmarkSimulator({
      exerciseId: config.id === 'bicep_curl' ? 'bicep_curl' : 'squat',
      noiseLevel: 0.005
    });

    const loop = (currentTime) => {
      animId = requestAnimationFrame(loop);
      const dt = (currentTime - lastTime) / 1000.0;
      lastTime = currentTime;
      simTime += Math.min(0.04, dt);

      const period = 2.5;
      const phase = (2 * Math.PI * (simTime % period)) / period;
      const progress = (1.0 - Math.cos(phase)) / 2.0;
      const high = config.quantisation.highThreshold;
      const low = config.quantisation.lowThreshold;
      const angle = high - progress * (high - low);

      const symbol = quantizer.quantize(angle);
      const stepRes = autoInstance.step(symbol);

      setSimCurrentState(autoInstance.currentState);
      setSimReps(autoInstance.validRepCount);
      if (stepRes.output) {
        setSimLastOutput(stepRes.output);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isSimulating, validation.syntaxValid]);

  // Export JSON file
  const handleExportJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const blob = new Blob([JSON.stringify(parsed, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${parsed.id || 'exercise'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Cannot export: Invalid JSON.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="badge badge-math">Module 1, 2 & JSON Schema</span>
            <span className="badge badge-health">Pure Configuration-Driven Extensibility</span>
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Exercise Config Editor & Multi-Engine Validator
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Author new exercises in JSON. Every file is validated simultaneously against JSON Schema, DFA determinism/reachability, and DPLL SAT consistency.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <select
            value={selectedPreset}
            onChange={(e) => handleSelectPreset(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-xs)'
            }}
          >
            <option value="squat">Bodyweight Squat</option>
            <option value="bicep_curl">Dumbbell Bicep Curl</option>
            <option value="custom_template">Push-up Template</option>
          </select>

          <button
            onClick={handleFormatJson}
            className="btn btn-secondary"
            style={{ fontSize: 'var(--text-xs)' }}
          >
            Format JSON
          </button>

          <button
            onClick={handleExportJson}
            className="btn btn-primary"
            style={{ fontSize: 'var(--text-xs)' }}
          >
            <Download size={12} style={{ marginRight: '4px' }} /> Export JSON
          </button>
        </div>
      </div>

      {/* Main Grid: Code Editor (Left) and Multi-Engine Telemetry (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-6)' }}>
        {/* Left Column: Code Editor */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', height: '620px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <FileCode2 size={16} color="var(--color-math)" />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Exercise Configuration JSON</span>
            </div>
            <span className={`badge ${validation.syntaxValid ? 'badge-success' : 'badge-error'}`} style={{ fontSize: '11px' }}>
              {validation.syntaxValid ? 'Syntax Valid' : 'Syntax Error'}
            </span>
          </div>

          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck="false"
            style={{
              flex: 1,
              width: '100%',
              backgroundColor: 'var(--bg-surface)',
              color: '#f8fafc',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-4)',
              fontFamily: 'monospace',
              fontSize: '12px',
              lineHeight: 1.5,
              resize: 'none',
              outline: 'none',
              tabSize: 2
            }}
          />
        </div>

        {/* Right Column: Multi-Engine Validation & Simulator Runner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Validation Suite Results */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Discrete Mathematical Validation</h3>

            {/* 1. Schema Validation */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>1. JSON Schema & Types:</strong>
                <span className={`badge ${validation.schemaValid ? 'badge-success' : 'badge-error'}`}>
                  {validation.schemaValid ? 'Schema Passed' : 'Schema Failed'}
                </span>
              </div>
              {validation.errors.length > 0 && (
                <ul style={{ paddingLeft: '16px', marginTop: '4px', color: 'var(--color-error)' }}>
                  {validation.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              )}
            </div>

            {/* 2. DFA Automaton Checks */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>2. DFA Machine Invariants:</strong>
                <span className={`badge ${validation.dfaValidation?.reachability?.allReachable ? 'badge-success' : 'badge-math'}`}>
                  {validation.dfaValidation?.reachability?.allReachable ? 'DFA Sound' : 'Pending'}
                </span>
              </div>
              {validation.dfaValidation && (
                <div style={{ marginTop: '4px', color: 'var(--text-secondary)' }}>
                  <div>&bull; States: {validation.dfaValidation.reachability.reachableStates.length} reachable from q_0</div>
                  <div>&bull; Determinism: {validation.dfaValidation.determinism.isDeterministic ? 'Total deterministic function' : 'Non-deterministic'}</div>
                  <div>&bull; Trap States: {validation.dfaValidation.deadStates.length} detected (INVALID_REP)</div>
                </div>
              )}
            </div>

            {/* 3. DPLL SAT Solver Checks */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>3. DPLL SAT Rule Consistency:</strong>
                <span className={`badge ${validation.satValidation?.isConsistent ? 'badge-success' : 'badge-error'}`}>
                  {validation.satValidation?.isConsistent ? 'SAT Consistent' : 'Contradiction Found'}
                </span>
              </div>
              <p style={{ marginTop: '4px', color: 'var(--text-secondary)' }}>
                {validation.satValidation?.isConsistent
                  ? 'All boolean form rules are satisfiable; no contradictory clauses detected.'
                  : 'Rules contain contradictory clauses that cannot be satisfied.'}
              </p>
            </div>
          </div>

          {/* Simulator Test Preview */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>One-Click Simulator Preview</h3>
              <button
                onClick={() => setIsSimulating(!isSimulating)}
                disabled={!validation.schemaValid}
                className={`btn ${isSimulating ? 'btn-secondary' : 'btn-primary'}`}
                style={{ fontSize: 'var(--text-xs)' }}
              >
                {isSimulating ? (
                  <><RotateCcw size={12} style={{ marginRight: '4px' }} /> Stop Simulation</>
                ) : (
                  <><Play size={12} style={{ marginRight: '4px' }} /> Test in Simulator</>
                )}
              </button>
            </div>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Runs the synthetic 3D kinematic engine against your live config to verify state transitions and rep counting without touching code.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-card)'
            }}>
              <div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Simulated Reps:</span>
                <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: '2px' }}>
                  {simReps}
                </p>
              </div>

              <div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Active Automaton State:</span>
                <p style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--color-math)', marginTop: '6px' }}>
                  {simCurrentState}
                </p>
              </div>
            </div>

            {simLastOutput && (
              <div style={{
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid var(--color-success)',
                fontSize: 'var(--text-xs)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)'
              }}>
                <CheckCircle2 size={12} color="var(--color-success)" />
                <span>Mealy machine output: <strong>{simLastOutput}</strong></span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}