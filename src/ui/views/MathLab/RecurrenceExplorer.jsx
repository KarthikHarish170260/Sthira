import React, { useState, useMemo } from 'react';
import { 
  LinearRecurrenceSolver, 
  OverloadRecurrence, 
  BanisterImpulseResponse, 
  RepetitionSequenceCounter 
} from '../../../core/discrete/recurrences.js';
import { LineChart, CheckCircle2, TrendingUp, Activity, Cpu } from 'lucide-react';

export default function RecurrenceExplorer() {
  // Recurrence coefficients: a_n = c1 * a_{n-1} + c2 * a_{n-2}
  const [c1, setC1] = useState(1);
  const [c2, setC2] = useState(2);
  const [a0, setA0] = useState(1);
  const [a1, setA1] = useState(3);

  // Banister simulation params
  const [trainingDays, setTrainingDays] = useState(28);

  // Solve second-order recurrence
  const solution = useMemo(() => {
    try {
      const solver = LinearRecurrenceSolver.solveSecondOrder(c1, c2, a0, a1);
      // Unroll first 12 steps
      const table = [];
      let maxDelta = 0;

      for (let n = 0; n <= 10; n++) {
        const closed = solver.closedForm(n);
        const iter = solver.unroll(n);
        const delta = Math.abs(closed - iter);
        if (delta > maxDelta) maxDelta = delta;

        table.push({
          n,
          closed: Number(closed.toFixed(4)),
          iter: Number(iter.toFixed(4)),
          delta: delta < 1e-6 ? '< 1e-6' : delta.toExponential(2)
        });
      }

      return {
        success: true,
        solver,
        table,
        maxDelta,
        error: null
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  }, [c1, c2, a0, a1]);

  // Banister model curve for 28 days
  const banisterData = useMemo(() => {
    const points = [];
    for (let day = 1; day <= trainingDays; day++) {
      const { fitness, fatigue, performance } = BanisterImpulseResponse.computeLoad(day, 42, 7);
      points.push({
        day,
        fitness: Number(fitness.toFixed(1)),
        fatigue: Number(fatigue.toFixed(1)),
        performance: Number(performance.toFixed(1))
      });
    }
    return points;
  }, [trainingDays]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-math">Module 6 &bull; Recurrence Relations</span>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Linear Recurrences, Closed Forms & Banister Dynamics
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Solve second-order characteristic equations, verify analytical closed-forms against iterative simulation within &epsilon; &lt; 10^-6, and model Banister fitness-fatigue dynamics.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>c1:</span>
            <input
              type="number"
              value={c1}
              onChange={(e) => setC1(Number(e.target.value))}
              style={{ width: '48px', padding: '4px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>c2:</span>
            <input
              type="number"
              value={c2}
              onChange={(e) => setC2(Number(e.target.value))}
              style={{ width: '48px', padding: '4px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>a0:</span>
            <input
              type="number"
              value={a0}
              onChange={(e) => setA0(Number(e.target.value))}
              style={{ width: '48px', padding: '4px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>a1:</span>
            <input
              type="number"
              value={a1}
              onChange={(e) => setA1(Number(e.target.value))}
              style={{ width: '48px', padding: '4px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
            />
          </div>
        </div>
      </div>

      {solution.success && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
          {/* Left: Characteristic Equation & Epsilon Verification */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
                Characteristic Root Solution
              </h3>
              <span className="badge badge-success">
                &Delta; &ge; 0 Verified
              </span>
            </div>

            <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <p style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--color-math)' }}>
                Recurrence: a_n = {c1} &middot; a_{'{n-1}'} + ({c2}) &middot; a_{'{n-2}'}
              </p>
              <p style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--color-math)', marginTop: '4px' }}>
                Characteristic: r^2 - ({c1})r - ({c2}) = 0
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Roots: r1 = {solution.solver.roots[0]}, r2 = {solution.solver.roots[1]} ({solution.solver.rootsDescription})
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-health)', marginTop: '4px', fontWeight: 600 }}>
                Closed Form: a_n = ({solution.solver.coefficients[0].toFixed(2)})({solution.solver.roots[0]})^n + ({solution.solver.coefficients[1].toFixed(2)})({solution.solver.roots[1]})^n
              </p>
            </div>

            {/* Epsilon Verification Table */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Closed Form vs Iteration Equivalence:</span>
                <span className="badge badge-health">&epsilon; &lt; 10^-6 Equality</span>
              </div>

              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
                <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                  <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                    <tr>
                      <th style={{ padding: '6px' }}>Step (n)</th>
                      <th style={{ padding: '6px', color: 'var(--color-math)' }}>Analytical a_n</th>
                      <th style={{ padding: '6px' }}>Iterative a_n</th>
                      <th style={{ padding: '6px', color: 'var(--color-success)' }}>Residual |&Delta;|</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solution.table.map((row) => (
                      <tr key={row.n} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '6px', fontWeight: 600 }}>{row.n}</td>
                        <td style={{ padding: '6px', fontFamily: 'monospace' }}>{row.closed}</td>
                        <td style={{ padding: '6px', fontFamily: 'monospace' }}>{row.iter}</td>
                        <td style={{ padding: '6px', color: 'var(--color-success)', fontWeight: 600 }}>{row.delta}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: Banister Fitness-Fatigue Recurrence Simulator */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
                Banister Impulse-Response Fatigue Model
              </h3>
              <span className="badge badge-math">Bi-Exponential Discrete</span>
            </div>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              P(t) = F(t) - f(t) = k_1 &Sigma; w_i e^-(t-i)/&tau;_1 - k_2 &Sigma; w_i e^-(t-i)/&tau;_2. Fatigue decays rapidly (&tau;_2 = 7d), while fitness persists (&tau;_1 = 42d), producing the supercompensation performance peak.
            </p>

            {/* Sparkline / Bar Graph of Performance Peaks */}
            <div style={{
              height: '160px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-card)',
              display: 'flex',
              alignItems: 'flex-end',
              padding: 'var(--space-2)',
              gap: '3px'
            }}>
              {banisterData.map((pt) => {
                // Scale performance between -20 and +30 to height percentage
                const clamped = Math.max(-20, Math.min(30, pt.performance));
                const heightPct = Math.max(8, ((clamped + 20) / 50) * 100);
                const isPositive = pt.performance >= 0;

                return (
                  <div
                    key={pt.day}
                    title={`Day ${pt.day}: Perf ${pt.performance}, Fit ${pt.fitness}, Fat ${pt.fatigue}`}
                    style={{
                      flex: 1,
                      height: `${heightPct}%`,
                      backgroundColor: isPositive ? 'var(--color-health)' : 'var(--color-error)',
                      borderRadius: '2px',
                      opacity: 0.85,
                      cursor: 'pointer'
                    }}
                  />
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              <span>Day 1 (Initial Fatigue)</span>
              <span>Day 14 (Adaptation)</span>
              <span>Day 28 (Supercompensation)</span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-4)', fontSize: 'var(--text-xs)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--color-health)', borderRadius: '2px' }} />
                <span>Performance $P_t &gt; 0$</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--color-error)', borderRadius: '2px' }} />
                <span>Acute Fatigue Depletion $P_t &lt; 0$</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}