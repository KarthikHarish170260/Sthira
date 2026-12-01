import React, { useState, useMemo } from 'react';
import { 
  PeriodisationCycle, 
  WeeklyRotation, 
  ModularArithmetic, 
  CyclicGroup 
} from '../../../core/discrete/modular.js';
import { Calendar, Repeat, ShieldCheck, Hash } from 'lucide-react';

export default function ModularExplorer() {
  const [activeTab, setActiveTab] = useState('mesocycle');

  // Euclidean GCD inputs
  const [euclidA, setEuclidA] = useState(48);
  const [euclidB, setEuclidB] = useState(18);

  // Cyclic group n
  const [groupN, setGroupN] = useState(7);

  // Extended Euclidean computation
  const euclidResult = useMemo(() => {
    try {
      return ModularArithmetic.extendedEuclidean(euclidA, euclidB);
    } catch (e) {
      return { error: e.message };
    }
  }, [euclidA, euclidB]);

  // Cyclic group Cayley table
  const cayleyData = useMemo(() => {
    try {
      return CyclicGroup.additionTable(groupN);
    } catch (e) {
      return { error: e.message };
    }
  }, [groupN]);

  // 12-week mesocycle blocks (3 full 4-week blocks)
  const mesocycleWeeks = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const weekNum = i + 1;
      return PeriodisationCycle.getWeekInfo(weekNum);
    });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-math">Module 7 &bull; Modular Arithmetic & Periodisation</span>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Modular Congruences, Periodisation Cycles & Group Theory
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Model training periodisation via w (mod 4) deload cycles, weekly scheduling via d (mod 7), solve B&eacute;zout's identity, and inspect (&Zopf;_n, +_n) Cayley tables.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            onClick={() => setActiveTab('mesocycle')}
            className={`btn ${activeTab === 'mesocycle' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            4-Week Mesocycle
          </button>
          <button
            onClick={() => setActiveTab('euclidean')}
            className={`btn ${activeTab === 'euclidean' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            B&eacute;zout / GCD
          </button>
          <button
            onClick={() => setActiveTab('cayley')}
            className={`btn ${activeTab === 'cayley' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            (&Zopf;n, +n) Cayley Table
          </button>
        </div>
      </div>

      {/* Tab 1: 4-Week Mesocycle Periodisation (mod 4) */}
      {activeTab === 'mesocycle' && (
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              12-Week Macrocycle Periodisation: w &equiv; 0 (mod 4) Congruence
            </h3>
            <span className="badge badge-health">Preventive Recovery Invariant</span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Every 4th week satisfies w &equiv; 0 (mod 4), enforcing an automatic 40% volume reduction deload to prevent musculoskeletal overtraining and central nervous system fatigue.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
            {mesocycleWeeks.map((info) => {
              const isDeload = info.isDeload;
              const blockIndex = Math.floor((info.week - 1) / 4) + 1;

              return (
                <div
                  key={info.week}
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isDeload ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-surface)',
                    border: isDeload ? '1px solid var(--color-success)' : '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>Week {info.week}</span>
                    <span className={`badge ${isDeload ? 'badge-success' : 'badge-math'}`} style={{ fontSize: '10px' }}>
                      {isDeload ? 'DELOAD (w mod 4 = 0)' : `Block ${blockIndex}`}
                    </span>
                  </div>

                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    <div><strong>Phase:</strong> {info.phaseName}</div>
                    <div><strong>Intensity:</strong> {Math.round(info.intensityFactor * 100)}%</div>
                    <div><strong>Volume:</strong> {Math.round(info.volumeFactor * 100)}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Euclidean Algorithm & Bézout's Identity */}
      {activeTab === 'euclidean' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Extended Euclidean Algorithm</h3>

            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Integer a:</label>
                <input
                  type="number"
                  value={euclidA}
                  onChange={(e) => setEuclidA(Number(e.target.value))}
                  style={{ width: '100%', padding: '6px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Integer b:</label>
                <input
                  type="number"
                  value={euclidB}
                  onChange={(e) => setEuclidB(Number(e.target.value))}
                  style={{ width: '100%', padding: '6px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
                />
              </div>
            </div>

            {euclidResult && !euclidResult.error && (
              <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontSize: 'var(--text-xs)' }}>
                <p style={{ color: 'var(--color-math)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                  &gcd;({euclidA}, {euclidB}) = {euclidResult.gcd}
                </p>
                <p style={{ marginTop: '4px', color: 'var(--text-secondary)' }}>
                  B&eacute;zout's Identity: ({euclidA}) &middot; ({euclidResult.x}) + ({euclidB}) &middot; ({euclidResult.y}) = {euclidResult.gcd}
                </p>
              </div>
            )}
          </div>

          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Division Steps & Quotients</h3>

            <div style={{ maxHeight: '220px', overflowY: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
              <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <tr>
                    <th style={{ padding: '6px' }}>Step</th>
                    <th style={{ padding: '6px' }}>Dividend</th>
                    <th style={{ padding: '6px' }}>Divisor</th>
                    <th style={{ padding: '6px' }}>Quotient</th>
                    <th style={{ padding: '6px', color: 'var(--color-math)' }}>Remainder</th>
                  </tr>
                </thead>
                <tbody>
                  {euclidResult.steps && euclidResult.steps.map((st, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '6px' }}>{i + 1}</td>
                      <td style={{ padding: '6px' }}>{st.a}</td>
                      <td style={{ padding: '6px' }}>{st.b}</td>
                      <td style={{ padding: '6px' }}>{st.q}</td>
                      <td style={{ padding: '6px', fontWeight: 600, color: 'var(--color-math)' }}>{st.r}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Cyclic Group Cayley Table */}
      {activeTab === 'cayley' && (
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Cyclic Group (&Zopf;{groupN}, +) Addition Cayley Table
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Order n:</span>
              <input
                type="number"
                min="2"
                max="12"
                value={groupN}
                onChange={(e) => setGroupN(Math.max(2, Math.min(12, Number(e.target.value))))}
                style={{ width: '50px', padding: '4px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-card)', borderRadius: '4px', color: '#fff', fontSize: 'var(--text-xs)' }}
              />
            </div>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Identity element e = 0. Generators are elements g in &Zopf;_{groupN} such that &gcd;(g, {groupN}) = 1.
            {cayleyData.generators && (
              <span style={{ color: 'var(--color-math)', fontWeight: 600, marginLeft: '6px' }}>
                Generators: {`{ ${cayleyData.generators.join(', ')} }`}
              </span>
            )}
          </p>

          {cayleyData.table && (
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
              <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <tr>
                    <th style={{ padding: '8px', color: 'var(--color-math)' }}>+_{groupN}</th>
                    {cayleyData.elements.map((el) => (
                      <th key={el} style={{ padding: '8px', color: 'var(--color-math)', fontWeight: 600 }}>{el}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cayleyData.elements.map((rowEl, rIdx) => (
                    <tr key={rowEl} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '8px', color: 'var(--color-math)', fontWeight: 600, backgroundColor: 'var(--bg-surface)' }}>
                        {rowEl}
                      </td>
                      {cayleyData.elements.map((colEl, cIdx) => {
                        const sum = cayleyData.table[rIdx][cIdx];
                        const isIdentity = sum === 0;

                        return (
                          <td
                            key={colEl}
                            style={{
                              padding: '8px',
                              backgroundColor: isIdentity ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                              fontWeight: isIdentity ? 700 : 400
                            }}
                          >
                            {sum}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}