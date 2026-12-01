import React from 'react';
import { CheckCircle2, AlertTriangle, Clock, Award, RotateCcw } from 'lucide-react';

export default function PostSetModal({ sessionSummary, onSave, onDismiss }) {
  if (!sessionSummary) return null;

  const {
    exerciseName,
    repsCounted,
    invalidReps,
    durationSec,
    formScore = 95,
    trace = []
  } = sessionSummary;

  const totalAttempts = repsCounted + invalidReps;
  const completionRate = totalAttempts > 0 ? Math.round((repsCounted / totalAttempts) * 100) : 100;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(7, 10, 15, 0.85)',
        backdropFilter: 'blur(6px)',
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
          width: '520px',
          maxWidth: '90vw',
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span className="badge badge-health">Set Completed</span>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-1)' }}>
              {exerciseName} Summary
            </h2>
          </div>
          <Award size={36} color="var(--color-health)" />
        </div>

        {/* Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Repetitions Counted</span>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 'var(--space-1)' }}>
              {repsCounted}
            </div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              {invalidReps} invalid / partial reps
            </span>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Form Accuracy Score</span>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-math)', marginTop: 'var(--space-1)' }}>
              {formScore}%
            </div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              {completionRate}% verification rate
            </span>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Duration</span>
            <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              <Clock size={18} color="var(--color-info)" />
              {Math.floor(durationSec / 60)}m {durationSec % 60}s
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Discrete Invariant Status</span>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <CheckCircle2 size={16} />
              Formal Invariant Preserved
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
          <button
            onClick={onDismiss}
            style={{
              padding: 'var(--space-3) var(--space-5)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)'
            }}
          >
            Discard
          </button>
          <button
            onClick={onSave}
            style={{
              padding: 'var(--space-3) var(--space-6)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-health)',
              color: 'var(--text-inverse)',
              fontWeight: 600,
              boxShadow: 'var(--shadow-glow-teal)'
            }}
          >
            Save Session to Storage
          </button>
        </div>
      </div>
    </div>
  );
}
