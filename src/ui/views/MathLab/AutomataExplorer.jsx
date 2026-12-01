import React, { useState, useMemo } from 'react';
import { 
  RepetitionAutomaton, 
  AutomatonValidator, 
  HopcroftMooreMinimizer 
} from '../../../core/discrete/automata.js';
import { ArrowRight, RotateCcw, Play, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

const PRESET_AUTOMATA = {
  squat: {
    name: 'Standard Squat DFA (5 states)',
    states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
    alphabet: ['standing', 'descending', 'bottom', 'ascending'],
    initialState: 'STANDING',
    transitions: {
      STANDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'DESCENDING', ascending: 'STANDING' },
      DESCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'INVALID_REP' },
      BOTTOM: { standing: 'INVALID_REP', descending: 'BOTTOM', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      ASCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      INVALID_REP: { standing: 'STANDING', descending: 'INVALID_REP', bottom: 'INVALID_REP', ascending: 'INVALID_REP' }
    },
    outputs: {
      ASCENDING: { standing: 'rep_increment' }
    }
  },
  bicep_curl: {
    name: 'Bicep Curl DFA (5 states)',
    states: ['EXTENSION', 'FLEXING', 'TOP', 'EXTENDING', 'INVALID_REP'],
    alphabet: ['extension', 'flexing', 'top', 'extending'],
    initialState: 'EXTENSION',
    transitions: {
      EXTENSION: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'FLEXING', extending: 'EXTENSION' },
      FLEXING: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'TOP', extending: 'INVALID_REP' },
      TOP: { extension: 'INVALID_REP', flexing: 'TOP', top: 'TOP', extending: 'EXTENDING' },
      EXTENDING: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'TOP', extending: 'EXTENDING' },
      INVALID_REP: { extension: 'EXTENSION', flexing: 'INVALID_REP', top: 'INVALID_REP', extending: 'INVALID_REP' }
    },
    outputs: {
      EXTENDING: { extension: 'rep_increment' }
    }
  },
  redundant_squat: {
    name: 'Redundant Squat DFA (7 states for Minimization Demo)',
    states: ['STANDING_A', 'STANDING_B', 'DESCENDING', 'BOTTOM', 'ASCENDING_A', 'ASCENDING_B', 'INVALID_REP'],
    alphabet: ['standing', 'descending', 'bottom', 'ascending'],
    initialState: 'STANDING_A',
    transitions: {
      STANDING_A: { standing: 'STANDING_B', descending: 'DESCENDING', bottom: 'DESCENDING', ascending: 'STANDING_A' },
      STANDING_B: { standing: 'STANDING_A', descending: 'DESCENDING', bottom: 'DESCENDING', ascending: 'STANDING_B' },
      DESCENDING: { standing: 'STANDING_A', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'INVALID_REP' },
      BOTTOM: { standing: 'INVALID_REP', descending: 'BOTTOM', bottom: 'BOTTOM', ascending: 'ASCENDING_A' },
      ASCENDING_A: { standing: 'STANDING_A', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING_B' },
      ASCENDING_B: { standing: 'STANDING_B', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING_A' },
      INVALID_REP: { standing: 'STANDING_A', descending: 'INVALID_REP', bottom: 'INVALID_REP', ascending: 'INVALID_REP' }
    },
    outputs: {
      ASCENDING_A: { standing: 'rep_increment' },
      ASCENDING_B: { standing: 'rep_increment' }
    }
  }
};

export default function AutomataExplorer() {
  const [selectedPresetKey, setSelectedPresetKey] = useState('squat');
  const dfaDef = PRESET_AUTOMATA[selectedPresetKey];

  // Automaton live instance
  const [automaton, setAutomaton] = useState(() => new RepetitionAutomaton(dfaDef));
  const [history, setHistory] = useState([]);
  const [lastOutput, setLastOutput] = useState(null);

  // Switch preset
  const handleSelectPreset = (key) => {
    setSelectedPresetKey(key);
    const newAuto = new RepetitionAutomaton(PRESET_AUTOMATA[key]);
    setAutomaton(newAuto);
    setHistory([]);
    setLastOutput(null);
  };

  // Step runner
  const handleStep = (symbol) => {
    const fromState = automaton.currentState;
    const res = automaton.step(symbol);
    setLastOutput(res.output);
    setHistory((prev) => [
      ...prev,
      {
        step: prev.length + 1,
        fromState,
        symbol,
        nextState: res.nextState,
        output: res.output,
        reps: automaton.validRepCount
      }
    ]);
  };

  const handleReset = () => {
    const newAuto = new RepetitionAutomaton(dfaDef);
    setAutomaton(newAuto);
    setHistory([]);
    setLastOutput(null);
  };

  // Validation
  const validation = useMemo(() => {
    return {
      reachability: AutomatonValidator.checkReachability(dfaDef),
      deadStates: AutomatonValidator.detectDeadStates(dfaDef),
      determinism: AutomatonValidator.checkDeterminism(dfaDef)
    };
  }, [dfaDef]);

  // Hopcroft/Moore Minimization
  const minimization = useMemo(() => {
    try {
      return HopcroftMooreMinimizer.minimize(dfaDef);
    } catch (e) {
      return { error: e.message };
    }
  }, [dfaDef]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Header & Preset Picker */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-math">Module 1 &bull; Finite Automata</span>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            DFA / Mealy State Machine & Minimization Explorer
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Simulate state transitions, inspect trap states, and execute the Hopcroft / Moore table-filling minimization algorithm.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          <label style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Automaton:</label>
          <select
            value={selectedPresetKey}
            onChange={(e) => handleSelectPreset(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-sm)'
            }}
          >
            {Object.entries(PRESET_AUTOMATA).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid: Live Runner & Validation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-6)' }}>
        {/* Left: Interactive State Stepper */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Interactive Transition Runner</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span className="badge badge-health">Reps: {automaton.validRepCount}</span>
              <button onClick={handleReset} className="btn btn-secondary" style={{ padding: 'var(--space-1) var(--space-2)', fontSize: 'var(--text-xs)' }}>
                <RotateCcw size={12} style={{ marginRight: '4px' }} /> Reset
              </button>
            </div>
          </div>

          {/* Current State Indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            backgroundColor: 'var(--bg-surface)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}>
            {dfaDef.states.map((st) => {
              const isCurrent = automaton.currentState === st;
              const isTrap = st === 'INVALID_REP';
              return (
                <div
                  key={st}
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    backgroundColor: isCurrent 
                      ? (isTrap ? 'var(--color-error)' : 'var(--color-math)') 
                      : 'var(--bg-card)',
                    color: isCurrent ? '#000' : (isTrap ? 'var(--color-error)' : 'var(--text-secondary)'),
                    border: isCurrent 
                      ? '2px solid #fff' 
                      : '1px solid var(--border-card)',
                    transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                    transition: 'all 0.2s ease',
                    boxShadow: isCurrent ? '0 0 12px rgba(99, 102, 241, 0.5)' : 'none'
                  }}
                >
                  {st}
                </div>
              );
            })}
          </div>

          {/* Input Symbol Buttons */}
          <div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>
              Inject Input Symbol &sigma; &isin; &Sigma;:
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              {dfaDef.alphabet.map((sym) => (
                <button
                  key={sym}
                  onClick={() => handleStep(sym)}
                  className="btn btn-secondary"
                  style={{ textTransform: 'uppercase', fontSize: 'var(--text-xs)', fontWeight: 600 }}
                >
                  <Play size={10} style={{ marginRight: '4px' }} /> {sym}
                </button>
              ))}
            </div>
          </div>

          {/* Transition Output Banner */}
          {lastOutput && (
            <div style={{
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: lastOutput === 'rep_increment' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              border: `1px solid ${lastOutput === 'rep_increment' ? 'var(--color-success)' : 'var(--color-error)'}`,
              fontSize: 'var(--text-xs)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)'
            }}>
              <CheckCircle2 size={14} color={lastOutput === 'rep_increment' ? 'var(--color-success)' : 'var(--color-error)'} />
              <span>Mealy Output emitted: <strong>&lambda;(q, &sigma;) = {lastOutput}</strong></span>
            </div>
          )}

          {/* Execution Log Table */}
          <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-card)' }}>
                <tr>
                  <th style={{ padding: '6px 8px' }}>#</th>
                  <th style={{ padding: '6px 8px' }}>From State</th>
                  <th style={{ padding: '6px 8px' }}>Symbol &sigma;</th>
                  <th style={{ padding: '6px 8px' }}>To State</th>
                  <th style={{ padding: '6px 8px' }}>Output</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No transitions stepped yet. Click an input symbol above to begin execution.
                    </td>
                  </tr>
                ) : (
                  history.slice(-10).reverse().map((h) => (
                    <tr key={h.step} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '6px 8px', color: 'var(--text-muted)' }}>{h.step}</td>
                      <td style={{ padding: '6px 8px', fontWeight: 500 }}>{h.fromState}</td>
                      <td style={{ padding: '6px 8px', color: 'var(--color-math)', fontFamily: 'monospace' }}>{h.symbol}</td>
                      <td style={{ padding: '6px 8px', fontWeight: 600 }}>{h.nextState}</td>
                      <td style={{ padding: '6px 8px' }}>
                        {h.output ? <span className="badge badge-health">{h.output}</span> : <span style={{ color: 'var(--text-muted)' }}>&epsilon;</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Formal Mathematical Validation */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Formal DFA Validation</h3>

          {/* Reachability */}
          <div style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Reachability &forall; q &isin; Q:</span>
              <span className={`badge ${validation.reachability.allReachable ? 'badge-success' : 'badge-error'}`}>
                {validation.reachability.allReachable ? 'All States Reachable' : 'Unreachable States Found'}
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Reachable from q_0 ({dfaDef.initialState}): {validation.reachability.reachableStates.join(', ')}
            </p>
          </div>

          {/* Determinism */}
          <div style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Determinism (&delta; is total function):</span>
              <span className={`badge ${validation.determinism.isDeterministic ? 'badge-success' : 'badge-error'}`}>
                {validation.determinism.isDeterministic ? 'Deterministic' : 'Non-Deterministic'}
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Every state has exactly 1 valid transition per symbol &sigma; &isin; &Sigma;.
            </p>
          </div>

          {/* Dead / Trap States */}
          <div style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Dead States Detection:</span>
              <span className="badge badge-math">
                {validation.deadStates.length > 0 ? `${validation.deadStates.length} Trap State(s)` : 'None'}
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              {validation.deadStates.length > 0 
                ? `Trap states: ${validation.deadStates.join(', ')} (requires explicit reset)` 
                : 'No permanent sinks detected.'}
            </p>
          </div>
        </div>
      </div>

      {/* Hopcroft / Moore Table-Filling Minimization Panel */}
      <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Layers size={18} color="var(--color-math)" />
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Hopcroft / Moore Table-Filling State Minimization
            </h3>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <span className="badge badge-math">
              Original: {dfaDef.states.length} states
            </span>
            <span className="badge badge-health">
              Minimized: {minimization.minimizedDfa?.states?.length || dfaDef.states.length} states
            </span>
          </div>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
          The table-filling algorithm partitions states by output equivalence P_0 = {'{ F, Q \\ F }'}, iteratively distinguishing pairs {'{p, q}'} whenever &delta;(p, &sigma;) and &delta;(q, &sigma;) belong to distinct partition blocks.
        </p>

        {/* Equivalence Classes & Partition Blocks */}
        {minimization.equivalenceClasses && (
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {minimization.equivalenceClasses.map((cls, idx) => (
              <div
                key={idx}
                style={{
                  padding: 'var(--space-2) var(--space-4)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                <span style={{ color: 'var(--color-math)', fontWeight: 700 }}>Block [{cls[0]}]: </span>
                <span>{`{ ${cls.join(', ')} }`}</span>
              </div>
            ))}
          </div>
        )}

        {/* Minimized Transition Matrix */}
        {minimization.minimizedDfa && (
          <div style={{ overflowX: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-card)' }}>
                <tr>
                  <th style={{ padding: '8px' }}>Minimized State Q'</th>
                  {minimization.minimizedDfa.alphabet.map((sym) => (
                    <th key={sym} style={{ padding: '8px', color: 'var(--color-math)', fontFamily: 'monospace' }}>
                      &delta;(q, {sym})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {minimization.minimizedDfa.states.map((st) => (
                  <tr key={st} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '8px', fontWeight: 600 }}>{st}</td>
                    {minimization.minimizedDfa.alphabet.map((sym) => (
                      <td key={sym} style={{ padding: '8px', fontFamily: 'monospace' }}>
                        {minimization.minimizedDfa.transitions[st]?.[sym] || '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}