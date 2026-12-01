import React from 'react';
import { ArrowLeft, ArrowRight, AlertTriangle, Check, Dumbbell } from 'lucide-react';

const DAYS = [
  { index: 1, name: 'Monday', short: 'Mon' },
  { index: 2, name: 'Tuesday', short: 'Tue' },
  { index: 3, name: 'Wednesday', short: 'Wed' },
  { index: 4, name: 'Thursday', short: 'Thu' },
  { index: 5, name: 'Friday', short: 'Fri' },
  { index: 6, name: 'Saturday', short: 'Sat' },
  { index: 7, name: 'Sunday', short: 'Sun' }
];

export default function WeeklyCalendarView({
  sessions,
  schedule,
  validationResult,
  onMoveSession,
  blockedDays = []
}) {
  const getSessionsForDay = (dayIndex) => {
    return sessions.filter((s) => schedule[s.id] === dayIndex);
  };

  const isDayBlocked = (dayIndex) => blockedDays.includes(dayIndex);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      {/* Violations Warning Banner */}
      {validationResult && !validationResult.valid && (
        <div
          style={{
            padding: 'var(--space-3) var(--space-4)',
            backgroundColor: 'var(--color-error-bg)',
            border: '1px solid var(--color-error)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-error)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)'
          }}
        >
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>Discrete Constraint Violation:</strong>
            <ul style={{ margin: '4px 0 0 16px', lineHeight: 1.4 }}>
              {validationResult.violations.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 7-Day Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
        {DAYS.map((day) => {
          const daySessions = getSessionsForDay(day.index);
          const blocked = isDayBlocked(day.index);

          return (
            <div
              key={day.index}
              style={{
                backgroundColor: blocked ? 'rgba(30, 41, 59, 0.4)' : 'var(--bg-surface)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2)',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '160px',
                opacity: blocked ? 0.6 : 1
              }}
            >
              <div
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                  paddingBottom: 'var(--space-1)',
                  borderBottom: '1px solid var(--border-subtle)',
                  marginBottom: 'var(--space-2)'
                }}
              >
                {day.short}
                {blocked && <span style={{ fontSize: '9px', display: 'block', color: 'var(--color-warning)' }}>(Blocked)</span>}
              </div>

              {/* Sessions List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
                {daySessions.map((session) => (
                  <div
                    key={session.id}
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 'var(--space-2)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-1)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-health)' }}>
                        {session.name}
                      </span>
                      <Dumbbell size={12} color="var(--text-muted)" />
                    </div>

                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {session.primaryMuscles.slice(0, 2).join(', ')}
                    </div>

                    {/* Left / Right Move Controls */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-1)' }}>
                      <button
                        onClick={() => onMoveSession?.(session.id, ((day.index - 2 + 7) % 7) + 1)}
                        style={{ padding: '2px 4px', borderRadius: '2px', backgroundColor: 'var(--bg-surface)' }}
                        title="Shift Left"
                      >
                        <ArrowLeft size={10} />
                      </button>
                      <button
                        onClick={() => onMoveSession?.(session.id, (day.index % 7) + 1)}
                        style={{ padding: '2px 4px', borderRadius: '2px', backgroundColor: 'var(--bg-surface)' }}
                        title="Shift Right"
                      >
                        <ArrowRight size={10} />
                      </button>
                    </div>
                  </div>
                ))}

                {daySessions.length === 0 && !blocked && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px', marginTop: 'auto', marginBottom: 'auto' }}>
                    Rest Day
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
