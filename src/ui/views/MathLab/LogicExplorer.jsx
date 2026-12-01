import React, { useState, useMemo } from 'react';
import { 
  PropositionalParser, 
  TruthTableGenerator, 
  CNFConverter, 
  DPLLSolver, 
  RuleSetAnalyzer 
} from '../../../core/discrete/logic.js';
import { Check, X, Cpu, Search, Sparkles } from 'lucide-react';

const PRESET_FORMULAS = [
  {
    name: 'Squat Depth & Valgus Rule',
    formula: '(knee_valgus -> NOT depth_reached) AND (depth_reached OR back_angle_ok)'
  },
  {
    name: 'Bicep Curl Elbow Stability Rule',
    formula: '(elbow_flared -> NOT full_extension) AND (full_extension OR controlled_tempo)'
  },
  {
    name: 'Tautology (Law of Excluded Middle)',
    formula: 'depth_reached OR NOT depth_reached'
  },
  {
    name: 'Contradiction / Unsatisfiable Form',
    formula: 'depth_reached AND NOT depth_reached'
  },
  {
    name: 'Three-Variable SAT Benchmark',
    formula: '(A OR B OR C) AND (NOT A OR B) AND (NOT B OR C) AND (NOT C OR NOT A)'
  }
];

export default function LogicExplorer() {
  const [formulaInput, setFormulaInput] = useState(PRESET_FORMULAS[0].formula);
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);

  // Parse and evaluate formula
  const analysis = useMemo(() => {
    try {
      const ast = PropositionalParser.parse(formulaInput);
      const truthTable = TruthTableGenerator.generate(ast);
      const nnf = CNFConverter.toNNF(ast);
      const cnf = CNFConverter.toCNF(ast);
      const clauseSet = CNFConverter.toClauseSet(cnf);
      const dpllResult = DPLLSolver.solve(clauseSet);

      const satisfyingCount = truthTable.rows.filter((r) => r.result).length;
      const isTautology = satisfyingCount === truthTable.rows.length;
      const isContradiction = satisfyingCount === 0;

      return {
        success: true,
        ast,
        truthTable,
        clauseSet,
        dpllResult,
        satisfyingCount,
        isTautology,
        isContradiction,
        error: null
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  }, [formulaInput]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header & Formula Bar */}
      <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="badge badge-math">Module 2 &bull; Propositional Logic & DPLL</span>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
              Boolean Logic, Truth Table & SAT Solver Explorer
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              Parse boolean formulas, inspect $2^n$ truth table models, convert to Conjunctive Normal Form (CNF), and solve via DPLL backtracking.
            </p>
          </div>

          <div>
            <select
              value={selectedPresetIndex}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setSelectedPresetIndex(idx);
                setFormulaInput(PRESET_FORMULAS[idx].formula);
              }}
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-sm)'
              }}
            >
              {PRESET_FORMULAS.map((p, idx) => (
                <option key={idx} value={idx}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Formula Input */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input
            type="text"
            value={formulaInput}
            onChange={(e) => setFormulaInput(e.target.value)}
            placeholder="e.g. (A -> NOT B) AND (B OR C)"
            style={{
              flex: 1,
              fontFamily: 'monospace',
              fontSize: 'var(--text-sm)',
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)'
            }}
          />
        </div>

        {analysis.error && (
          <div style={{
            padding: 'var(--space-3)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--color-error)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-error)',
            fontSize: 'var(--text-xs)'
          }}>
            <strong>Syntax Error:</strong> {analysis.error}
          </div>
        )}
      </div>

      {analysis.success && (
        <>
          {/* Status Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
            <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Variables (n)</span>
              <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-math)' }}>
                {analysis.truthTable.variables.length}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {analysis.truthTable.variables.join(', ')}
              </p>
            </div>

            <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Valuations (2^n)</span>
              <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
                {analysis.truthTable.rows.length}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                Exhaustive State Space
              </p>
            </div>

            <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Satisfying Models</span>
              <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-success)' }}>
                {analysis.satisfyingCount}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {analysis.isTautology ? 'Tautology (All True)' : analysis.isContradiction ? 'Contradiction (All False)' : 'Contingency'}
              </p>
            </div>

            <div className="sthira-card" style={{ padding: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>DPLL Decision</span>
              <p style={{
                fontSize: 'var(--text-xl)',
                fontWeight: 700,
                color: analysis.dpllResult.satisfiable ? 'var(--color-success)' : 'var(--color-error)'
              }}>
                {analysis.dpllResult.satisfiable ? 'SATISFIABLE' : 'UNSATISFIABLE'}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                CNF Clause Resolution
              </p>
            </div>
          </div>

          {/* Grid: Truth Table & DPLL Solver Trace */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 'var(--space-6)' }}>
            {/* Truth Table */}
            <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Truth Table (2^{analysis.truthTable.variables.length} Rows)</h3>
                <span className="badge badge-math">Brute Force Ground Truth</span>
              </div>

              <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
                <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                  <thead style={{ backgroundColor: 'var(--bg-surface)', position: 'sticky', top: 0, borderBottom: '1px solid var(--border-card)' }}>
                    <tr>
                      <th style={{ padding: '6px' }}>#</th>
                      {analysis.truthTable.variables.map((v) => (
                        <th key={v} style={{ padding: '6px', color: 'var(--color-math)', fontFamily: 'monospace' }}>{v}</th>
                      ))}
                      <th style={{ padding: '6px', backgroundColor: 'var(--bg-active)' }}>Formula Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.truthTable.rows.map((row, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid var(--border-subtle)',
                          backgroundColor: row.result ? 'rgba(16, 185, 129, 0.06)' : 'transparent'
                        }}
                      >
                        <td style={{ padding: '6px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                        {analysis.truthTable.variables.map((v) => (
                          <td key={v} style={{ padding: '6px', fontFamily: 'monospace' }}>
                            {row.assignment[v] ? (
                              <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>T</span>
                            ) : (
                              <span style={{ color: 'var(--text-muted)' }}>F</span>
                            )}
                          </td>
                        ))}
                        <td style={{ padding: '6px', fontWeight: 700 }}>
                          {row.result ? (
                            <span style={{ color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                              <Check size={12} /> TRUE
                            </span>
                          ) : (
                            <span style={{ color: 'var(--color-error)', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                              <X size={12} /> FALSE
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* CNF & DPLL SAT Solver Panel */}
            <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>CNF & DPLL Solver Trace</h3>
                <span className="badge badge-health">Polynomial Propagator</span>
              </div>

              {/* Clause Set */}
              <div style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)'
              }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Conjunctive Normal Form (Clause Set &and;):</span>
                <p style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--color-math)', marginTop: 'var(--space-1)' }}>
                  {analysis.clauseSet.length > 0
                    ? analysis.clauseSet.map((c) => `(${c.join(' &or; ')})`).join(' &and; ')
                    : '&empty; (Empty Clause Set)'}
                </p>
              </div>

              {/* Satisfying Model if SAT */}
              {analysis.dpllResult.satisfiable && analysis.dpllResult.model && (
                <div style={{
                  padding: 'var(--space-3)',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-success)'
                }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', fontWeight: 600 }}>
                    Satisfying Assignment Found by DPLL:
                  </span>
                  <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)', flexWrap: 'wrap' }}>
                    {Object.entries(analysis.dpllResult.model).map(([k, v]) => (
                      <span key={k} className="badge badge-success" style={{ fontFamily: 'monospace' }}>
                        {k} = {v ? 'TRUE' : 'FALSE'}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* DPLL Trace Log */}
              <div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>DPLL Execution Steps:</span>
                <div style={{
                  maxHeight: '130px',
                  overflowY: 'auto',
                  marginTop: 'var(--space-1)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--space-2)',
                  fontSize: 'var(--text-xs)',
                  fontFamily: 'monospace',
                  backgroundColor: 'var(--bg-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}>
                  {analysis.dpllResult.steps && analysis.dpllResult.steps.length > 0 ? (
                    analysis.dpllResult.steps.map((st, i) => (
                      <div key={i} style={{ color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--color-math)' }}>[{st.action}]</span> {st.variable ? `${st.variable} &rarr; ${st.value}` : ''} {st.clause ? `(${st.clause.join(', ')})` : ''}
                      </div>
                    ))
                  ) : (
                    <div style={{ color: 'var(--text-muted)' }}>Direct valuation satisfied without branching.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}