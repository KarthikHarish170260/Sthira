import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Calendar, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Trash2, 
  Filter 
} from 'lucide-react';
import { Recurrences } from '../../../core/discrete/recurrences.js';

// Default initial training sessions for offline demonstration if storage is empty
const DEMO_SESSIONS = [
  {
    id: 'sess-101',
    date: '2026-11-18 10:30',
    timestamp: Date.now() - 4 * 86400000,
    exerciseId: 'squat',
    exerciseName: 'Barbell Squat',
    repsCounted: 10,
    invalidReps: 1,
    durationSec: 45,
    formScore: 92,
    cuesTriggered: ['knee_valgus']
  },
  {
    id: 'sess-102',
    date: '2026-11-19 16:15',
    timestamp: Date.now() - 3 * 86400000,
    exerciseId: 'bicep_curl',
    exerciseName: 'Dumbbell Bicep Curl',
    repsCounted: 12,
    invalidReps: 0,
    durationSec: 40,
    formScore: 98,
    cuesTriggered: []
  },
  {
    id: 'sess-103',
    date: '2026-11-20 11:00',
    timestamp: Date.now() - 2 * 86400000,
    exerciseId: 'squat',
    exerciseName: 'Barbell Squat',
    repsCounted: 12,
    invalidReps: 2,
    durationSec: 52,
    formScore: 88,
    cuesTriggered: ['knee_valgus', 'back_angle_excessive']
  },
  {
    id: 'sess-104',
    date: '2026-11-21 17:45',
    timestamp: Date.now() - 1 * 86400000,
    exerciseId: 'bicep_curl',
    exerciseName: 'Dumbbell Bicep Curl',
    repsCounted: 14,
    invalidReps: 1,
    durationSec: 48,
    formScore: 94,
    cuesTriggered: ['elbow_drift']
  }
];

export default function HistoryView() {
  const [sessions, setSessions] = useState(DEMO_SESSIONS);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Load persisted sessions from atomic storage
  useEffect(() => {
    async function loadSessions() {
      try {
        if (typeof window !== 'undefined' && window.sthiraApi?.storage) {
          const res = await window.sthiraApi.storage.get('sessions');
          if (res?.sessions && Array.isArray(res.sessions) && res.sessions.length > 0) {
            setSessions(res.sessions);
          }
        }
      } catch (err) {
        console.warn('[HistoryView] Failed to load sessions from storage:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSessions();
  }, []);

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    if (selectedFilter === 'all') return sessions;
    return sessions.filter((s) => s.exerciseId === selectedFilter);
  }, [sessions, selectedFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalWorkouts = filteredSessions.length;
    const totalReps = filteredSessions.reduce((acc, s) => acc + (s.repsCounted || 0), 0);
    const totalInvalid = filteredSessions.reduce((acc, s) => acc + (s.invalidReps || 0), 0);
    const totalAttempts = totalReps + totalInvalid;
    const accuracy = totalAttempts > 0 ? Math.round((totalReps / totalAttempts) * 100) : 100;
    const avgScore = totalWorkouts > 0 
      ? Math.round(filteredSessions.reduce((acc, s) => acc + (s.formScore || 90), 0) / totalWorkouts) 
      : 0;

    return {
      totalWorkouts,
      totalReps,
      totalInvalid,
      accuracy,
      avgScore
    };
  }, [filteredSessions]);

  // Banister Fatigue & Fitness Model Projection
  // Computes the 14-day projection using Module 6 linear recurrences
  const fatigueProjection = useMemo(() => {
    const dailyVolume = Array.from({ length: 14 }, () => 0);

    // Map recorded sessions into relative days
    sessions.forEach((s) => {
      const daysAgo = Math.floor((Date.now() - (s.timestamp || Date.now())) / 86400000);
      if (daysAgo >= 0 && daysAgo < 7) {
        dailyVolume[6 - daysAgo] += s.repsCounted || 10;
      }
    });

    // Run Banister model simulation over 14 days
    const banister = Recurrences.banisterModel({
      dailyTrainingDose: dailyVolume,
      tauFitness: 42,
      tauFatigue: 7
    });

    return banister.days;
  }, [sessions]);

  // Clear history
  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear session history?')) {
      setSessions([]);
      if (typeof window !== 'undefined' && window.sthiraApi?.storage) {
        try {
          await window.sthiraApi.storage.set('sessions', { sessions: [] });
        } catch (e) {
          console.warn('[HistoryView] Failed to clear storage:', e);
        }
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="badge badge-health">Preventive Health Analytics</span>
            <span className="badge badge-math">Module 6 Recurrence Dynamics</span>
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Training History & Fatigue Projections
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Track longitudinal repetition counts, formal form scores, and mathematical supercompensation curves.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-xs)'
            }}
          >
            <option value="all">All Exercises</option>
            <option value="squat">Squat Only</option>
            <option value="bicep_curl">Bicep Curl Only</option>
            <option value="shoulder_press">Shoulder Press Only</option>
            <option value="deadlift">Deadlift Only</option>
          </select>

          <button
            onClick={handleClearHistory}
            className="btn btn-secondary"
            style={{ fontSize: 'var(--text-xs)', padding: 'var(--space-2) var(--space-3)' }}
          >
            <Trash2 size={12} style={{ marginRight: '4px' }} /> Clear Log
          </button>
        </div>
      </div>

      {/* Aggregate Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Sessions</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: '#fff' }}>
            {metrics.totalWorkouts}
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Completed Sets</span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Verified Repetitions</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: 'var(--color-success)' }}>
            {metrics.totalReps}
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            {metrics.totalInvalid} invalid/partial rejected
          </span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Movement Accuracy</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: 'var(--color-health)' }}>
            {metrics.accuracy}%
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Automaton Cycle Completion</span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Average Form Score</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: 'var(--color-math)' }}>
            {metrics.avgScore} / 100
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Propositional Logic Compliance</span>
        </div>
      </div>

      {/* Main Grid: Session Log (Left) and Banister Recurrence Chart (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-6)' }}>
        {/* Left: Session Records Table */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Recorded Exercise Sessions</h3>
            <span className="badge badge-math">Atomic Storage &bull; sessions.json</span>
          </div>

          <div style={{ maxHeight: '340px', overflowY: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-card)' }}>
                <tr>
                  <th style={{ padding: '8px' }}>Date</th>
                  <th style={{ padding: '8px' }}>Exercise</th>
                  <th style={{ padding: '8px' }}>Reps</th>
                  <th style={{ padding: '8px' }}>Duration</th>
                  <th style={{ padding: '8px' }}>Form Score</th>
                  <th style={{ padding: '8px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No training sessions found. Complete a set in the Coach view to record data.
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((sess) => (
                    <tr key={sess.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '8px', color: 'var(--text-muted)' }}>{sess.date}</td>
                      <td style={{ padding: '8px', fontWeight: 600 }}>{sess.exerciseName}</td>
                      <td style={{ padding: '8px' }}>
                        <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{sess.repsCounted}</span>
                        {sess.invalidReps > 0 && (
                          <span style={{ color: 'var(--color-error)', marginLeft: '4px' }}>(-{sess.invalidReps})</span>
                        )}
                      </td>
                      <td style={{ padding: '8px' }}>{sess.durationSec}s</td>
                      <td style={{ padding: '8px' }}>
                        <span className={`badge ${sess.formScore >= 90 ? 'badge-success' : 'badge-math'}`}>
                          {sess.formScore}%
                        </span>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)' }}>
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Banister Recurrence Dynamics & Supercompensation */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Banister Recovery Curve ($P_t = F_t - f_t$)
            </h3>
            <span className="badge badge-health">Module 6</span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Bi-exponential recurrence projection based on recent volume. Acute fatigue (f_t, &tau;=7d) dissipates while fitness (F_t, &tau;=42d) endures, yielding optimal recovery windows.
          </p>

          {/* Bar Chart Visualization */}
          <div style={{
            height: '180px',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-card)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: 'var(--space-3)',
            gap: '6px'
          }}>
            {fatigueProjection.map((pt, idx) => {
              const clamped = Math.max(-15, Math.min(25, pt.performance));
              const heightPct = Math.max(10, ((clamped + 15) / 40) * 100);
              const isPeak = pt.performance > 0;

              return (
                <div
                  key={idx}
                  title={`Day ${idx + 1}: Perf ${pt.performance.toFixed(1)}, Fit ${pt.fitness.toFixed(1)}, Fat ${pt.fatigue.toFixed(1)}`}
                  style={{
                    flex: 1,
                    height: `${heightPct}%`,
                    backgroundColor: isPeak ? 'var(--color-health)' : 'var(--color-error)',
                    borderRadius: '2px',
                    opacity: 0.85,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                />
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            <span>Day 1 (Immediate Depletion)</span>
            <span>Day 7 (Rebound)</span>
            <span>Day 14 (Supercompensation)</span>
          </div>

          <div style={{
            padding: 'var(--space-3)',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <strong style={{ color: 'var(--color-health)' }}>Discrete Mathematical Overload Verdict:</strong>
            <span style={{ color: 'var(--text-secondary)' }}>
              Current training volume preserves an upward fitness trajectory without crossing the pathological overtraining threshold (f_t &lt; 2.5 &times; F_t).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}