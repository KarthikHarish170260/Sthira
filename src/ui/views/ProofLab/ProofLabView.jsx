import React, { useState, useMemo } from 'react';
import { 
  SYSTEM_INVARIANTS, 
  BoundedModelChecker, 
  PROOF_PRESETS 
} from '../../../core/discrete/proofs.js';
import { 
  CheckCheck, 
  ShieldCheck, 
  AlertOctagon, 
  Play, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function ProofLabView() {
  // Invariant selection for proof display
  const [selectedInvariantId, setSelectedInvariantId] = useState('BOTTOM_REQUIRED');

  // Model Checker Configuration
  const [selectedPresetKey, setSelectedPresetKey] = useState('CLEAN_SQUAT');
  const [selectedCheckInvariant, setSelectedCheckInvariant] = useState('BOTTOM_REQUIRED');
  const [maxDepth, setMaxDepth] = useState(4);

  // Model Checker Run State
  const [modelCheckResult, setModelCheckResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const activeInvariant = SYSTEM_INVARIANTS[selectedInvariantId];
  const activePreset = PROOF_PRESETS[selectedPresetKey];

  // Run the automated model checker
  const handleRunModelChecker = () => {
    setIsRunning(true);
    // Allow state render before blocking synchronous exploration
    setTimeout(() => {
      const startTime = performance.now();
      const checker = new BoundedModelChecker(activePreset);
      const res = checker.verify(selectedCheckInvariant, maxDepth);
      const endTime = performance.now();

      setModelCheckResult({
        ...res,
        executionTimeMs: Number((endTime - startTime).toFixed(2))
      });
      setIsRunning(false);
    }, 20);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          borderLeft: '4px solid var(--color-health)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
            Proof Lab: Formal Structural Induction & Invariant Verification
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Formal induction proofs and automated bounded model checking (&Sigma;<sup>&le;N</sup>) for state machine invariants.
          </p>
        </div>
      </div>

      {/* Grid: Formal Proof Display (Left) and Automated Model Checker (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 'var(--space-6)' }}>
        {/* Left Column: Formal Mathematical Induction Proofs */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <ShieldCheck size={20} color="var(--color-health)" />
              <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Formal Structural Induction Proof</h2>
            </div>

            <select
              value={selectedInvariantId}
              onChange={(e) => setSelectedInvariantId(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-xs)'
              }}
            >
              {Object.values(SYSTEM_INVARIANTS).map((inv) => (
                <option key={inv.id} value={inv.id}>{inv.title}</option>
              ))}
            </select>
          </div>

          {/* Theorem Statement Card */}
          <div style={{
            padding: 'var(--space-4)',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)'
          }}>
            <span className="badge badge-math" style={{ width: 'fit-content' }}>Theorem Statement</span>
            <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: '#fff', lineHeight: 1.5 }}>
              {activeInvariant.statement}
            </p>
          </div>

          {/* Structured Mathematical Proof */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {/* Basis Step */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              borderLeft: '3px solid var(--color-math)'
            }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-math)' }}>
                1. Basis Step (t = 0):
              </span>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                {activeInvariant.proof.basis}
              </p>
            </div>

            {/* Inductive Hypothesis */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              borderLeft: '3px solid var(--color-primary)'
            }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary)' }}>
                2. Inductive Hypothesis:
              </span>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                {activeInvariant.proof.inductiveHypothesis}
              </p>
            </div>

            {/* Inductive Step */}
            <div style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              borderLeft: '3px solid var(--color-health)'
            }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-health)' }}>
                3. Inductive Step (t &rarr; t + 1):
              </span>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                {activeInvariant.proof.inductiveStep}
              </p>
            </div>
          </div>

          <div style={{
            padding: 'var(--space-2) var(--space-3)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-success)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-success)',
            fontWeight: 600,
            textAlign: 'right'
          }}>
            &there4; Invariant holds &forall; t &ge; 0 by Mathematical Induction. Q.E.D. &#9632;
          </div>
        </div>

        {/* Right Column: Automated Bounded Model Checker Runner */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Search size={20} color="var(--color-math)" />
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Automated Bounded Model Checker</h2>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Exhaustively evaluates every word w &isin; &Sigma;<sup>&le; N</sup> to discover violations or prove bounded safety invariants.
          </p>

          {/* Model Checker Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Target Automaton:</label>
              <select
                value={selectedPresetKey}
                onChange={(e) => {
                  setSelectedPresetKey(e.target.value);
                  setModelCheckResult(null);
                }}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-2)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                {Object.entries(PROOF_PRESETS).map(([k, v]) => (
                  <option key={k} value={k}>{v.name}</option>
                ))}
              </select>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {activePreset.description}
              </p>
            </div>

            <div>
              <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Invariant to Check:</label>
              <select
                value={selectedCheckInvariant}
                onChange={(e) => {
                  setSelectedCheckInvariant(e.target.value);
                  setModelCheckResult(null);
                }}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-2)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                <option value="BOTTOM_REQUIRED">Invariant 1: Repetition Monotonicity (Bottom Required)</option>
                <option value="INVALID_REP_RESET">Invariant 2: Trap State Non-Trivial Reset</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Search Depth N (&Sigma;^&le;N):</label>
                <span className="badge badge-math">N = {maxDepth} ({Math.round((Math.pow(activePreset.alphabet.length, maxDepth + 1) - 1) / (activePreset.alphabet.length - 1))} words)</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={maxDepth}
                onChange={(e) => {
                  setMaxDepth(Number(e.target.value));
                  setModelCheckResult(null);
                }}
                style={{ width: '100%', marginTop: '6px' }}
              />
            </div>

            <button
              onClick={handleRunModelChecker}
              disabled={isRunning}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: 'var(--space-3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-2)',
                fontWeight: 600,
                fontSize: 'var(--text-xs)'
              }}
            >
              <Play size={14} />
              {isRunning ? 'Exploring State Space...' : 'Run Bounded Model Checker'}
            </button>
          </div>

          {/* Model Checking Results Banner */}
          {modelCheckResult && (
            <div style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: modelCheckResult.verified ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: `1px solid ${modelCheckResult.verified ? 'var(--color-success)' : 'var(--color-error)'}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                {modelCheckResult.verified ? (
                  <CheckCircle2 size={18} color="var(--color-success)" />
                ) : (
                  <XCircle size={18} color="var(--color-error)" />
                )}
                <span style={{
                  fontWeight: 700,
                  fontSize: 'var(--text-sm)',
                  color: modelCheckResult.verified ? 'var(--color-success)' : 'var(--color-error)'
                }}>
                  {modelCheckResult.verified ? 'FORMALLY VERIFIED' : 'COUNTEREXAMPLE DETECTED'}
                </span>
              </div>

              {/* Telemetry Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)', fontSize: '11px' }}>
                <div style={{ backgroundColor: 'var(--bg-surface)', padding: '6px', borderRadius: '4px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Evaluated:</span>
                  <p style={{ fontWeight: 600 }}>{modelCheckResult.stringsEvaluated} words</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface)', padding: '6px', borderRadius: '4px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Transitions:</span>
                  <p style={{ fontWeight: 600 }}>{modelCheckResult.transitionsExplored}</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface)', padding: '6px', borderRadius: '4px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Duration:</span>
                  <p style={{ fontWeight: 600 }}>{modelCheckResult.executionTimeMs} ms</p>
                </div>
              </div>

              {/* Counterexample Trace */}
              {modelCheckResult.counterexample ? (
                <div style={{
                  marginTop: 'var(--space-1)',
                  padding: 'var(--space-3)',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-error)',
                  fontSize: 'var(--text-xs)'
                }}>
                  <span style={{ color: 'var(--color-error)', fontWeight: 700 }}>Minimal Counterexample Trace:</span>
                  <p style={{ fontFamily: 'monospace', color: 'var(--color-math)', marginTop: '4px', wordBreak: 'break-all' }}>
                    [{modelCheckResult.counterexample.join(' &rarr; ')}]
                  </p>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                    <strong>Violation:</strong> {modelCheckResult.failureReason}
                  </p>
                </div>
              ) : (
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Exhaustive proof completed: No execution trace of length &le; {maxDepth} can violate the invariant.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}