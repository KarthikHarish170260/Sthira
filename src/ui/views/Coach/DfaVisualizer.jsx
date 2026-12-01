import React from 'react';

/**
 * Visual DFA State Diagram Component.
 * Displays states in an intuitive circular or sequential flow, highlighting the current active state
 * and showing the last transition symbol.
 */
export default function DfaVisualizer({ automatonDef, currentState, lastTransition }) {
  if (!automatonDef || !automatonDef.states) return null;

  const states = automatonDef.states;
  const isInvalid = currentState === automatonDef.deadState;

  // Node position coordinates for clean layout
  const NODE_POSITIONS = {
    STANDING: { x: 50, y: 30 },
    EXTENDED: { x: 50, y: 30 },
    RACKED: { x: 50, y: 30 },
    DESCENDING: { x: 170, y: 30 },
    FLEXING: { x: 170, y: 30 },
    PRESSING: { x: 170, y: 30 },
    BOTTOM: { x: 170, y: 110 },
    TOP: { x: 170, y: 110 },
    ASCENDING: { x: 50, y: 110 },
    EXTENDING: { x: 50, y: 110 },
    LOWERING: { x: 50, y: 110 },
    INVALID_REP: { x: 260, y: 70 }
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-3)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-math)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Discrete Automaton State
        </span>
        {lastTransition && (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            &delta;({lastTransition.from}, {lastTransition.symbol}) &rarr; {lastTransition.to}
          </span>
        )}
      </div>

      <svg viewBox="0 0 320 140" style={{ width: '100%', height: '140px' }}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--border-strong)" />
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-health)" />
          </marker>
        </defs>

        {/* Transition Arrows */}
        {/* STANDING -> DESCENDING */}
        <line x1="80" y1="30" x2="140" y2="30" stroke="var(--border-card)" strokeWidth="2" markerEnd="url(#arrow)" />
        {/* DESCENDING -> BOTTOM */}
        <line x1="170" y1="48" x2="170" y2="92" stroke="var(--border-card)" strokeWidth="2" markerEnd="url(#arrow)" />
        {/* BOTTOM -> ASCENDING */}
        <line x1="140" y1="110" x2="80" y2="110" stroke="var(--border-card)" strokeWidth="2" markerEnd="url(#arrow)" />
        {/* ASCENDING -> STANDING (Rep increment cycle) */}
        <line x1="50" y1="92" x2="50" y2="48" stroke="var(--border-card)" strokeWidth="2" markerEnd="url(#arrow)" />

        {/* Path to INVALID_REP */}
        <path d="M 170 30 Q 230 30 245 60" fill="none" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="3 3" markerEnd="url(#arrow)" />
        {/* INVALID_REP back to STANDING reset */}
        <path d="M 260 85 Q 260 135 75 42" fill="none" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="3 3" markerEnd="url(#arrow)" />

        {/* State Nodes */}
        {states.map((state) => {
          const pos = NODE_POSITIONS[state] || { x: 100, y: 70 };
          const isActive = currentState === state;
          const isDead = state === automatonDef.deadState;

          let strokeColor = 'var(--border-strong)';
          let fillColor = 'var(--bg-card)';
          let textColor = 'var(--text-secondary)';

          if (isActive) {
            if (isDead) {
              strokeColor = 'var(--color-error)';
              fillColor = 'var(--color-error-bg)';
              textColor = 'var(--color-error)';
            } else if (state.toLowerCase().includes('bottom') || state.toLowerCase().includes('top')) {
              strokeColor = 'var(--color-warning)';
              fillColor = 'var(--color-warning-bg)';
              textColor = 'var(--color-warning)';
            } else {
              strokeColor = 'var(--color-health)';
              fillColor = 'var(--color-health-bg)';
              textColor = 'var(--color-health)';
            }
          }

          return (
            <g key={state} transform={`translate(${pos.x}, ${pos.y})`}>
              {isActive && (
                <circle
                  r="24"
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  opacity="0.4"
                  style={{ animation: 'pulse 1.5s infinite' }}
                />
              )}
              <circle
                r="18"
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isActive ? '3' : '1.5'}
              />
              <text
                textAnchor="middle"
                dy="4"
                fill={textColor}
                fontSize="9"
                fontWeight={isActive ? '700' : '500'}
                fontFamily="var(--font-mono)"
              >
                {state.length > 7 ? state.slice(0, 6) : state}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
