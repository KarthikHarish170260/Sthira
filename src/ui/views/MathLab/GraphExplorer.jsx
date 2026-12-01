import React, { useState, useMemo } from 'react';
import { 
  Graph, 
  WelshPowellColorer, 
  DSATURColorer, 
  ExactChromaticNumber,
  ForceDirectedLayout
} from '../../../core/discrete/graphs.js';
import { 
  ChromaticPolynomial, 
  PigeonholePrinciple 
} from '../../../core/discrete/combinatorics.js';
import { Palette, Share2, Layers, Check, AlertCircle } from 'lucide-react';

const GRAPH_PRESETS = {
  session_conflict: {
    name: 'Weekly Session Conflict Graph (4 nodes)',
    vertices: ['Legs_A', 'Push_A', 'Legs_B', 'Pull_A'],
    edges: [
      ['Legs_A', 'Legs_B'], // Quad/Glute conflict
      ['Push_A', 'Pull_A']  // Shoulder overlap
    ]
  },
  cycle_5: {
    name: 'Odd Cycle Graph C_5 (Chi = 3)',
    vertices: ['v1', 'v2', 'v3', 'v4', 'v5'],
    edges: [
      ['v1', 'v2'],
      ['v2', 'v3'],
      ['v3', 'v4'],
      ['v4', 'v5'],
      ['v5', 'v1']
    ]
  },
  complete_4: {
    name: 'Complete Graph K_4 (Chi = 4)',
    vertices: ['w1', 'w2', 'w3', 'w4'],
    edges: [
      ['w1', 'w2'],
      ['w1', 'w3'],
      ['w1', 'w4'],
      ['w2', 'w3'],
      ['w2', 'w4'],
      ['w3', 'w4']
    ]
  },
  bipartite_k23: {
    name: 'Complete Bipartite Graph K_2,3 (Chi = 2)',
    vertices: ['A1', 'A2', 'B1', 'B2', 'B3'],
    edges: [
      ['A1', 'B1'],
      ['A1', 'B2'],
      ['A1', 'B3'],
      ['A2', 'B1'],
      ['A2', 'B2'],
      ['A2', 'B3']
    ]
  }
};

const COLOR_PALETTE = [
  '#6366F1', // Indigo (Color 0)
  '#10B981', // Emerald (Color 1)
  '#F59E0B', // Amber (Color 2)
  '#EC4899', // Pink (Color 3)
  '#06B6D4', // Cyan (Color 4)
  '#8B5CF6', // Purple (Color 5)
  '#F97316'  // Orange (Color 6)
];

export default function GraphExplorer() {
  const [selectedPresetKey, setSelectedPresetKey] = useState('cycle_5');
  const [availableSlotsK, setAvailableSlotsK] = useState(3);

  // Build Graph instance
  const graph = useMemo(() => {
    const preset = GRAPH_PRESETS[selectedPresetKey];
    const g = new Graph();
    for (const v of preset.vertices) {
      g.addVertex(v, { label: v });
    }
    for (const [u, v] of preset.edges) {
      g.addEdge(u, v);
    }
    return g;
  }, [selectedPresetKey]);

  // Compute Algorithms
  const analysis = useMemo(() => {
    const dsatur = DSATURColorer.color(graph);
    const welshPowell = WelshPowellColorer.color(graph);
    const exactChi = ExactChromaticNumber.computeChromaticNumber(graph);

    // Compute Chromatic Polynomial counts for k = 1 to 5
    const polyCounts = {};
    for (let k = 1; k <= 5; k++) {
      polyCounts[k] = ChromaticPolynomial.evaluateAt(graph, k);
    }

    // Pigeonhole check
    const phpCheck = PigeonholePrinciple.checkFeasibility(
      graph.getVertices().length,
      availableSlotsK,
      1 // 1 session per slot
    );

    // Layout
    const layout = ForceDirectedLayout.computeLayout(graph, 340, 240, 80);

    return {
      dsatur,
      welshPowell,
      exactChi,
      polyCounts,
      phpCheck,
      layout
    };
  }, [graph, availableSlotsK]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header & Preset Selector */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-math">Module 4 & 5 &bull; Graph Theory & Combinatorics</span>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Graph Coloring, Chromatic Number & Chromatic Polynomial Explorer
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Compare DSATUR vs Welsh-Powell vertex colorings, compute exact chromatic number &chi;(G), and evaluate deletion-contraction valid plan counts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <select
            value={selectedPresetKey}
            onChange={(e) => setSelectedPresetKey(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-sm)'
            }}
          >
            {Object.entries(GRAPH_PRESETS).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Vertices |V| & Edges |E|</span>
          <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-math)' }}>
            {graph.getVertices().length} / {graph.getEdges().length}
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Graph Density: {(2 * graph.getEdges().length / Math.max(1, graph.getVertices().length * (graph.getVertices().length - 1))).toFixed(2)}</p>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Exact Chromatic Number &chi;(G)</span>
          <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-health)' }}>
            {analysis.exactChi}
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Minimal Colors for Proper Coloring</p>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>DSATUR vs Welsh-Powell</span>
          <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
            {analysis.dsatur.numColors} vs {analysis.welshPowell.numColors}
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            {analysis.dsatur.numColors === analysis.exactChi ? 'DSATUR Optimal' : 'Suboptimal Heuristic'}
          </p>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Valid Colorings P(G, k={availableSlotsK})</span>
          <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: analysis.polyCounts[availableSlotsK] > 0 ? 'var(--color-success)' : 'var(--color-error)' }}>
            {analysis.polyCounts[availableSlotsK]}
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Deletion-Contraction Form</p>
        </div>
      </div>

      {/* Main Grid: SVG Graph Visualizer & Coloring Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Left: SVG Force-Directed Layout */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>DSATUR Colored Graph Layout</h3>
            <span className="badge badge-math">Force-Directed Physics</span>
          </div>

          <div style={{
            height: '260px',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <svg width="100%" height="100%" viewBox="0 0 340 240">
              {/* Edges */}
              {graph.getEdges().map(([u, v], idx) => {
                const posU = analysis.layout[u] || { x: 50, y: 50 };
                const posV = analysis.layout[v] || { x: 290, y: 190 };
                return (
                  <line
                    key={idx}
                    x1={posU.x}
                    y1={posU.y}
                    x2={posV.x}
                    y2={posV.y}
                    stroke="var(--color-error)"
                    strokeWidth="2"
                    strokeDasharray="4,4"
                    opacity="0.8"
                  />
                );
              })}

              {/* Vertices */}
              {graph.getVertices().map((v) => {
                const pos = analysis.layout[v] || { x: 170, y: 120 };
                const colorIdx = analysis.dsatur.colors[v] ?? 0;
                const fill = COLOR_PALETTE[colorIdx % COLOR_PALETTE.length];

                return (
                  <g key={v} transform={`translate(${pos.x}, ${pos.y})`}>
                    <circle
                      r="18"
                      fill={fill}
                      stroke="#ffffff"
                      strokeWidth="2"
                      style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fontSize="10"
                      fontWeight="bold"
                      fill="#ffffff"
                      fontFamily="system-ui"
                    >
                      {v.length > 5 ? v.slice(0, 4) : v}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {Array.from({ length: analysis.dsatur.numColors }).map((_, cIdx) => (
              <span
                key={cIdx}
                className="badge"
                style={{
                  backgroundColor: COLOR_PALETTE[cIdx % COLOR_PALETTE.length],
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 'var(--text-xs)'
                }}
              >
                Color Class {cIdx + 1}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Chromatic Polynomial & Combinatorics Panel */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Chromatic Polynomial $P(G, k)$
            </h3>
            <span className="badge badge-health">Deletion-Contraction</span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Evaluated recursively via fundamental chromatic reduction: $P(G, k) = P(G - e, k) - P(G / e, k)$. Counts exact proper vertex colorings with $k$ colors.
          </p>

          <div style={{ border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                <tr>
                  <th style={{ padding: '6px' }}>Colors Available (k)</th>
                  <th style={{ padding: '6px' }}>Feasibility (&ge; &chi;(G))</th>
                  <th style={{ padding: '6px', color: 'var(--color-math)' }}>Distinct Valid Colorings P(G, k)</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((k) => {
                  const count = analysis.polyCounts[k];
                  const feasible = k >= analysis.exactChi;
                  return (
                    <tr
                      key={k}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        backgroundColor: k === availableSlotsK ? 'rgba(99, 102, 241, 0.1)' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '6px', fontWeight: 600 }}>k = {k}</td>
                      <td style={{ padding: '6px' }}>
                        {feasible ? (
                          <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Feasible</span>
                        ) : (
                          <span style={{ color: 'var(--color-error)' }}>Infeasible</span>
                        )}
                      </td>
                      <td style={{ padding: '6px', fontWeight: 700, fontFamily: 'monospace' }}>
                        {count.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pigeonhole Principle Check */}
          <div style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            fontSize: 'var(--text-xs)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Pigeonhole Principle Capacity Check:</strong>
              <span className={`badge ${analysis.phpCheck.feasible ? 'badge-success' : 'badge-error'}`}>
                {analysis.phpCheck.feasible ? 'Capacity OK' : 'Capacity Exceeded'}
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              {graph.getVertices().length} items into {availableSlotsK} slots (cap 1/slot): {analysis.phpCheck.reason}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}