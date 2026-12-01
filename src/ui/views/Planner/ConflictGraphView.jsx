import React, { useState } from 'react';

const DAY_COLORS = [
  '#06b6d4', // Day 1: Cyan
  '#8b5cf6', // Day 2: Purple
  '#10b981', // Day 3: Emerald
  '#f59e0b', // Day 4: Amber
  '#ec4899', // Day 5: Pink
  '#3b82f6', // Day 6: Blue
  '#14b8a6'  // Day 7: Teal
];

export default function ConflictGraphView({ graph, layout, assignedSchedule, minimalConflict, onSelectSession }) {
  const [hoveredNode, setHoveredNode] = useState(null);

  if (!graph || graph.vertices.length === 0) return null;

  const edges = graph.getEdges();
  const conflictNodesSet = new Set(minimalConflict?.minimalConflictVertices || []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '320px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-card)',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 'var(--space-2)',
          left: 'var(--space-3)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-muted)',
          zIndex: 10,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}
      >
        Session Conflict Graph G = (V, E) &bull; Force Layout
      </div>

      <svg viewBox="0 0 500 320" style={{ width: '100%', height: '100%' }}>
        {/* Draw Edges */}
        {edges.map(([u, v]) => {
          const posU = layout[u] || { x: 100, y: 100 };
          const posV = layout[v] || { x: 400, y: 200 };

          const isConflictEdge = conflictNodesSet.has(u) && conflictNodesSet.has(v);
          const isHighlighted = hoveredNode === u || hoveredNode === v;

          let strokeColor = 'var(--border-subtle)';
          let strokeWidth = '1.5';

          if (isConflictEdge) {
            strokeColor = 'var(--color-error)';
            strokeWidth = '2.5';
          } else if (isHighlighted) {
            strokeColor = 'var(--color-health)';
            strokeWidth = '2.5';
          }

          return (
            <line
              key={`${u}-${v}`}
              x1={posU.x}
              y1={posU.y}
              x2={posV.x}
              y2={posV.y}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeDasharray={isConflictEdge ? '4 2' : 'none'}
            />
          );
        })}

        {/* Draw Vertices */}
        {graph.vertices.map((v) => {
          const pos = layout[v] || { x: 250, y: 160 };
          const colorIdx = assignedSchedule[v] ? (assignedSchedule[v] - 1) % DAY_COLORS.length : null;
          const nodeColor = colorIdx !== null ? DAY_COLORS[colorIdx] : 'var(--border-card)';
          const isConflict = conflictNodesSet.has(v);
          const isHovered = hoveredNode === v;

          return (
            <g
              key={v}
              transform={`translate(${pos.x}, ${pos.y})`}
              onMouseEnter={() => setHoveredNode(v)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => onSelectSession?.(v)}
              style={{ cursor: 'pointer' }}
            >
              {/* Outer Glow */}
              {(isHovered || isConflict) && (
                <circle
                  r="24"
                  fill="none"
                  stroke={isConflict ? 'var(--color-error)' : nodeColor}
                  strokeWidth="2"
                  opacity="0.4"
                />
              )}

              {/* Node Circle */}
              <circle
                r="18"
                fill="var(--bg-card)"
                stroke={isConflict ? 'var(--color-error)' : nodeColor}
                strokeWidth={isHovered ? '3' : '2'}
              />

              {/* Day Badge Tag */}
              {assignedSchedule[v] && (
                <circle
                  cx="12"
                  cy="-12"
                  r="7"
                  fill={nodeColor}
                />
              )}

              {/* Label */}
              <text
                textAnchor="middle"
                dy="4"
                fill="var(--text-primary)"
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                pointerEvents="none"
              >
                {v.length > 7 ? v.slice(0, 6) : v}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
