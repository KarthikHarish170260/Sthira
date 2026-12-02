import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Trash2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Info
} from 'lucide-react';
import { registry } from '../../../core/exercises/registry.js';
import { computeHistoryAnalytics } from '../../../core/discrete/historyAnalytics.js';
import {
  readStorage,
  writeStorage,
  clearSessions,
  buildDemoSessions,
  normalizeSession
} from '../../../core/storage/clientStorage.js';

export default function HistoryView() {
  const [sessions, setSessions] = useState([]);
  const [isDemoData, setIsDemoData] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  // Load persisted sessions from IPC / localStorage cleanly
  useEffect(() => {
    let isMounted = true;
    async function loadSessions() {
      try {
        const res = await readStorage('sessions');
        if (!isMounted) return;

        if (res && Array.isArray(res.sessions) && res.sessions.length > 0) {
          setSessions(res.sessions.map(normalizeSession));
          setIsDemoData(Boolean(res.isDemo));
        } else if (res?.cleared) {
          setSessions([]);
          setIsDemoData(false);
        } else {
          // Brand-new empty installation: show realistic baseline demo sessions
          setSessions(buildDemoSessions());
          setIsDemoData(true);
        }
      } catch (err) {
        console.warn('[HistoryView] Failed to load sessions from storage:', err);
        if (isMounted) {
          setSessions(buildDemoSessions());
          setIsDemoData(true);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadSessions();
    return () => {
      isMounted = false;
    };
  }, []);

  // Build dynamic exercise filter options from registry + any historical IDs
  const filterOptions = useMemo(() => {
    const map = new Map();
    for (const ex of registry.getAllExercises()) {
      map.set(ex.id, ex.name);
    }
    for (const s of sessions) {
      if (s.exerciseId && !map.has(s.exerciseId)) {
        map.set(s.exerciseId, s.exerciseName || s.exerciseId);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sessions]);

  const analytics = useMemo(
    () => computeHistoryAnalytics(sessions, { filterExerciseId: selectedFilter }),
    [sessions, selectedFilter]
  );

  const { filteredSessions, metrics, projectionDays, banister, verdict, exerciseBreakdown, topCues } =
    analytics;

  const handleClearHistory = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setConfirmClear(false);
    setSessions([]);
    setIsDemoData(false);
    await clearSessions();
  };

  const handleDeleteSession = async (sessionId) => {
    const remaining = sessions.filter((s) => s.id !== sessionId);
    setSessions(remaining);
    if (remaining.length === 0) {
      setIsDemoData(false);
      await clearSessions();
    } else {
      await writeStorage('sessions', {
        schemaVersion: 1,
        cleared: false,
        isDemo: isDemoData,
        sessions: remaining
      });
    }
  };

  const handleLoadSampleData = async () => {
    const demo = buildDemoSessions();
    setSessions(demo);
    setIsDemoData(true);
    setSelectedFilter('all');
    await writeStorage('sessions', {
      schemaVersion: 1,
      cleared: false,
      isDemo: true,
      sessions: demo
    });
  };

  const verdictColor =
    verdict.status === 'warning'
      ? 'var(--color-error)'
      : verdict.status === 'idle'
      ? 'var(--text-muted)'
      : 'var(--color-health)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-4)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <span className="badge badge-health">Preventive Health Analytics</span>
            <span className="badge badge-math">Banister Recovery Recurrence</span>
            {isDemoData && sessions.length > 0 && (
              <span
                className="badge"
                style={{
                  backgroundColor: 'rgba(245, 158, 11, 0.14)',
                  color: 'var(--color-warning)',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}
              >
                Sample Baseline Data
              </span>
            )}
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Training History &amp; Fatigue Projections
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Track longitudinal repetition counts, form accuracy scores, and 14-day recovery trajectories.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <select
            aria-label="Filter sessions by exercise"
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
            {filterOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>

          {sessions.length === 0 ? (
            <button
              onClick={handleLoadSampleData}
              className="btn btn-secondary"
              style={{ fontSize: 'var(--text-xs)', padding: 'var(--space-2) var(--space-3)' }}
            >
              <RotateCcw size={12} style={{ marginRight: '4px' }} /> Load Sample Data
            </button>
          ) : (
            <button
              onClick={handleClearHistory}
              className="btn btn-secondary"
              style={{
                fontSize: 'var(--text-xs)',
                padding: 'var(--space-2) var(--space-3)',
                borderColor: confirmClear ? 'var(--color-error)' : undefined,
                color: confirmClear ? 'var(--color-error)' : undefined
              }}
            >
              <Trash2 size={12} style={{ marginRight: '4px' }} />
              {confirmClear ? 'Confirm Clear?' : 'Clear Log'}
            </button>
          )}
        </div>
      </div>

      {/* Aggregate Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Sessions</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: '#fff' }}>
            {metrics.totalWorkouts}
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            {Math.round(metrics.totalDurationSec / 60)}m {metrics.totalDurationSec % 60}s active time
          </span>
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
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Automaton Cycle Completion
          </span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Average Form Score</span>
          <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px', color: 'var(--color-math)' }}>
            {metrics.avgScore} / 100
          </p>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Propositional Logic Compliance
          </span>
        </div>
      </div>

      {/* Main Grid: Session Log (Left) and Banister Recurrence Chart (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-6)' }}>
        {/* Left: Session Records Table + Breakdown */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Recorded Exercise Sessions</h3>
            <span className="badge badge-math">
              {isLoading ? 'Loading...' : `${filteredSessions.length} session(s)`}
            </span>
          </div>

          <div
            style={{
              maxHeight: '300px',
              overflowY: 'auto',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-card)' }}>
                <tr>
                  <th style={{ padding: '8px' }}>Date</th>
                  <th style={{ padding: '8px' }}>Exercise</th>
                  <th style={{ padding: '8px' }}>Reps</th>
                  <th style={{ padding: '8px' }}>Duration</th>
                  <th style={{ padding: '8px' }}>Form Score</th>
                  <th style={{ padding: '8px' }}>Status</th>
                  <th style={{ padding: '8px', width: '32px' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No training sessions found. Complete and save a set in the Coach view to record data.
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((sess) => (
                    <tr key={sess.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '8px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {sess.date}
                      </td>
                      <td style={{ padding: '8px', fontWeight: 600 }}>
                        <div>{sess.exerciseName}</div>
                        {sess.cuesTriggered.length > 0 && (
                          <div style={{ fontSize: '10px', color: 'var(--color-warning)', fontWeight: 400 }}>
                            Cue: {sess.cuesTriggered.join(', ')}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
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
                      <td style={{ padding: '8px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleDeleteSession(sess.id)}
                          title="Delete session"
                          style={{
                            background: 'transparent',
                            color: 'var(--text-muted)',
                            padding: '2px 4px',
                            borderRadius: '4px'
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Exercise Breakdown & Cue Summary */}
          {exerciseBreakdown.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Volume Breakdown by Exercise
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                {exerciseBreakdown.map((item) => (
                  <div
                    key={item.exerciseId}
                    style={{
                      padding: '8px 10px',
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: 'var(--text-xs)'
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.exerciseName}</div>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                      <strong style={{ color: 'var(--color-health)' }}>{item.reps}</strong> reps &bull;{' '}
                      {item.sessions} set{item.sessions === 1 ? '' : 's'} &bull; {item.avgScore}% avg
                    </div>
                  </div>
                ))}
              </div>
              {topCues.length > 0 && (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Most frequent form corrections:{' '}
                  {topCues.map((c) => `${c.cue} (${c.count}×)`).join(', ')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Banister Recurrence Dynamics & Supercompensation */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Banister Recovery Curve (P<sub>t</sub> = F<sub>t</sub> &minus; f<sub>t</sub>)
            </h3>
            <span className="badge badge-health">14-Day Window</span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Bi-exponential projection from your last 7 days of volume into the next 7 days. Acute fatigue (f<sub>t</sub>, &tau;=7d) clears faster than fitness (F<sub>t</sub>, &tau;=42d).
          </p>

          {/* Current Fitness / Fatigue / Readiness Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Fitness (F<sub>t</sub>)</div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--color-health)' }}>
                {banister.currentFitness.toFixed(1)}
              </div>
            </div>
            <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Fatigue (f<sub>t</sub>)</div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--color-warning)' }}>
                {banister.currentFatigue.toFixed(1)}
              </div>
            </div>
            <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Readiness (P<sub>t</sub>)</div>
              <div
                style={{
                  fontSize: 'var(--text-base)',
                  fontWeight: 700,
                  color: banister.currentPerformance >= 0 ? 'var(--color-success)' : 'var(--color-error)'
                }}
              >
                {banister.currentPerformance >= 0 ? '+' : ''}
                {banister.currentPerformance.toFixed(1)}
              </div>
            </div>
          </div>

          {/* Diverging Zero-Centered Bar Chart */}
          <div
            style={{
              height: '180px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-card)',
              padding: 'var(--space-3)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            {/* Zero baseline */}
            <div
              style={{
                position: 'absolute',
                left: '10px',
                right: '10px',
                top: '50%',
                borderTop: '1px dashed var(--border-card)',
                pointerEvents: 'none'
              }}
            />
            <div style={{ display: 'flex', alignItems: 'stretch', gap: '5px', flex: 1 }}>
              {projectionDays.map((pt) => {
                const isZero = Math.abs(pt.performance) < 0.05;
                const isPositive = pt.performance >= 0;
                const barHeightPct = isZero ? 6 : Math.max(8, Math.round(pt.normalizedMagnitude * 0.88));
                const barColor = isZero
                  ? 'var(--border-card)'
                  : isPositive
                  ? 'var(--color-health)'
                  : 'var(--color-error)';

                return (
                  <div
                    key={pt.index}
                    title={`${pt.label}: Dose ${pt.dose} | Perf ${pt.performance.toFixed(1)} | Fit ${pt.fitness.toFixed(1)} | Fat ${pt.fatigue.toFixed(1)}`}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      borderBottom: pt.isToday ? '2px solid var(--color-math)' : '2px solid transparent'
                    }}
                  >
                    {/* Positive Half */}
                    <div
                      style={{
                        flex: 1,
                        width: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center'
                      }}
                    >
                      {(isPositive || isZero) && (
                        <div
                          style={{
                            width: '100%',
                            height: `${barHeightPct}%`,
                            backgroundColor: barColor,
                            borderRadius: '3px 3px 0 0',
                            opacity: pt.isFuture ? 0.6 : 0.92,
                            transition: 'height 0.2s ease'
                          }}
                        />
                      )}
                    </div>

                    {/* Negative Half */}
                    <div
                      style={{
                        flex: 1,
                        width: '100%',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'center'
                      }}
                    >
                      {!isPositive && !isZero && (
                        <div
                          style={{
                            width: '100%',
                            height: `${barHeightPct}%`,
                            backgroundColor: barColor,
                            borderRadius: '0 0 3px 3px',
                            opacity: pt.isFuture ? 0.6 : 0.92,
                            transition: 'height 0.2s ease'
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>D-6 (Past)</span>
            <span style={{ color: 'var(--color-math)', fontWeight: 600 }}>Today (Solid)</span>
            <span>D+7 (Forecast)</span>
          </div>

          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            <strong style={{ color: verdictColor, display: 'flex', alignItems: 'center', gap: '6px' }}>
              {verdict.status === 'warning' ? <AlertTriangle size={14} /> : verdict.status === 'idle' ? <Info size={14} /> : <TrendingUp size={14} />}
              {verdict.title}
            </strong>
            <span style={{ color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {verdict.message}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
