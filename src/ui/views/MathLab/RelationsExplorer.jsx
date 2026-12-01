import React, { useState, useMemo } from 'react';
import { 
  BinaryRelation, 
  WarshallClosure, 
  EquivalenceRelation, 
  PartialOrder 
} from '../../../core/discrete/relations.js';
import { GitCommit, Network, ArrowRight, CheckCircle2 } from 'lucide-react';

// Preset: Exercise to Muscle Group Relation
const EXERCISES = ['Squat', 'Bicep Curl', 'Push-up', 'Deadlift', 'Overhead Press'];
const MUSCLE_GROUPS = ['Quadriceps', 'Gluteals', 'Biceps', 'Pectorals', 'Triceps', 'Hamstrings', 'Deltoids'];

const EXERCISE_MUSCLE_PAIRS = [
  ['Squat', 'Quadriceps'],
  ['Squat', 'Gluteals'],
  ['Bicep Curl', 'Biceps'],
  ['Push-up', 'Pectorals'],
  ['Push-up', 'Triceps'],
  ['Deadlift', 'Hamstrings'],
  ['Deadlift', 'Gluteals'],
  ['Overhead Press', 'Deltoids'],
  ['Overhead Press', 'Triceps']
];

// Preset: Calisthenics Push Progression Ladder (Partial Order)
const PUSH_PROGRESSION = [
  'Wall Push-up',
  'Incline Push-up',
  'Knee Push-up',
  'Standard Push-up',
  'Decline Push-up',
  'Diamond Push-up',
  'One-Arm Push-up'
];

const PROGRESSION_PAIRS = [
  ['Wall Push-up', 'Incline Push-up'],
  ['Incline Push-up', 'Knee Push-up'],
  ['Knee Push-up', 'Standard Push-up'],
  ['Standard Push-up', 'Decline Push-up'],
  ['Standard Push-up', 'Diamond Push-up'],
  ['Decline Push-up', 'One-Arm Push-up'],
  ['Diamond Push-up', 'One-Arm Push-up']
];

export default function RelationsExplorer() {
  const [activeTab, setActiveTab] = useState('exercise_muscle');

  // Exercise to Muscle Relation
  const exerciseRelation = useMemo(() => {
    return BinaryRelation.fromPairs(EXERCISES, MUSCLE_GROUPS, EXERCISE_MUSCLE_PAIRS);
  }, []);

  // Progression Ladder Partial Order
  const progressionData = useMemo(() => {
    // Generate reflexive and transitive closure for partial order
    const baseRel = BinaryRelation.fromPairs(PUSH_PROGRESSION, PUSH_PROGRESSION, PROGRESSION_PAIRS);
    const tc = WarshallClosure.transitiveClosure(baseRel);
    // Add reflexive pairs for poset definition:
    const reflexivePairs = PUSH_PROGRESSION.map((e) => [e, e]);
    const allPosetPairs = [...tc.toPairs(), ...reflexivePairs];
    const posetRel = BinaryRelation.fromPairs(PUSH_PROGRESSION, PUSH_PROGRESSION, allPosetPairs);

    const isPoset = PartialOrder.isPartialOrder(posetRel);
    const hasseReduction = PartialOrder.transitiveReduction(posetRel);
    const topoSort = PartialOrder.topologicalSort(posetRel);

    return {
      posetRel,
      isPoset,
      hasseReduction,
      topoSort
    };
  }, []);

  // Warshall demo relation on 5 elements
  const warshallDemo = useMemo(() => {
    const nodes = ['A', 'B', 'C', 'D', 'E'];
    const initialEdges = [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'D'],
      ['D', 'E']
    ];
    const initialRel = BinaryRelation.fromPairs(nodes, nodes, initialEdges);
    const closureRel = WarshallClosure.transitiveClosure(initialRel);
    return {
      nodes,
      initialRel,
      closureRel
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-math">Module 3 &bull; Sets, Relations & Posets</span>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Binary Relations, Warshall's Transitive Closure & Hasse Diagrams
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Model exercise-to-muscle mappings as boolean matrices, compute Warshall reachability closures, and evaluate partial order progression ladders.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            onClick={() => setActiveTab('exercise_muscle')}
            className={`btn ${activeTab === 'exercise_muscle' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            Exercise &rarr; Muscle Matrix
          </button>
          <button
            onClick={() => setActiveTab('progression_hasse')}
            className={`btn ${activeTab === 'progression_hasse' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            Poset & Hasse Ladder
          </button>
          <button
            onClick={() => setActiveTab('warshall_closure')}
            className={`btn ${activeTab === 'warshall_closure' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-xs)' }}
          >
            Warshall Algorithm
          </button>
        </div>
      </div>

      {/* Tab 1: Exercise to Muscle Binary Relation Matrix */}
      {activeTab === 'exercise_muscle' && (
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Boolean Adjacency Matrix M_R &isin; {'{0, 1}'}<sup>5 &times; 7</sup>
            </h3>
            <span className="badge badge-health">
              {EXERCISE_MUSCLE_PAIRS.length} Active Binary Relations
            </span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            M_R(i, j) = 1 &hArr; Exercise_i engages Muscle_j. Used by the Weekly Planner to generate recovery conflict edges.
          </p>

          <div style={{ overflowX: 'auto', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-card)' }}>
                <tr>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Exercise \ Muscle</th>
                  {MUSCLE_GROUPS.map((m) => (
                    <th key={m} style={{ padding: '8px', color: 'var(--color-math)' }}>{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXERCISES.map((ex, i) => (
                  <tr key={ex} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{ex}</td>
                    {MUSCLE_GROUPS.map((m, j) => {
                      const hasRelation = exerciseRelation.matrix[i][j];
                      return (
                        <td
                          key={m}
                          style={{
                            padding: '8px',
                            fontWeight: 700,
                            backgroundColor: hasRelation ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                            color: hasRelation ? 'var(--color-math)' : 'var(--text-muted)'
                          }}
                        >
                          {hasRelation ? '1' : '0'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Progression Ladder Hasse Diagram (Poset) */}
      {activeTab === 'progression_hasse' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-6)' }}>
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
                Hasse Diagram Transitive Reduction $Cover(R)$
              </h3>
              <span className={`badge ${progressionData.isPoset ? 'badge-success' : 'badge-error'}`}>
                {progressionData.isPoset ? 'Strict Partial Order Verified' : 'Violates Poset Axioms'}
              </span>
            </div>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              A partial order (P, &le;) is reflexive, antisymmetric, and transitive. Transitive reduction eliminates redundant bypass edges (u &rarr; w when u &rarr; v &rarr; w exists).
            </p>

            {/* Direct Hasse Reduction Pairs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {progressionData.hasseReduction.toPairs().map(([from, to], idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-2) var(--space-4)',
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 'var(--text-xs)'
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--color-math)' }}>{from}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Covered by &prec;</span>
                    <ArrowRight size={14} color="var(--color-health)" />
                  </div>
                  <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>{to}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Poset Properties & Topological Sort */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Poset Axiom Verification</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>1. Reflexivity: &forall; x, x &le; x</span>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Every exercise is reachable from itself.
                </p>
              </div>

              <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>2. Antisymmetry: x &le; y &and; y &le; x &rArr; x = y</span>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                  No circular progression shortcuts exist (acyclic structure).
                </p>
              </div>

              <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>3. Transitivity: x &le; y &and; y &le; z &rArr; x &le; z</span>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Mastering Knee Push-ups guarantees mastery of Wall Push-ups.
                </p>
              </div>
            </div>

            {/* Topological Sort Linear Order */}
            <div style={{ marginTop: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Topological Sort (Linear Extension):</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: 'var(--space-2)' }}>
                {progressionData.topoSort.map((item, idx) => (
                  <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-xs)' }}>
                    <span className="badge badge-math" style={{ width: '22px', textAlign: 'center' }}>{idx + 1}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Warshall's Algorithm Transitive Closure */}
      {activeTab === 'warshall_closure' && (
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>
              Warshall's Algorithm for Reachability Closure W^(n)
            </h3>
            <span className="badge badge-math">Time Complexity O(|V|^3)</span>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Warshall's algorithm iteratively updates the reachability matrix:
            W^(k)(i, j) = W^(k-1)(i, j) &or; (W^(k-1)(i, k) &and; W^(k-1)(k, j)),
            allowing the system to determine whether exercise substitution or progression paths exist.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                Initial Direct Precedence $W^{(0)}$:
              </h4>
              <div style={{ border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                  <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                    <tr>
                      <th style={{ padding: '6px' }}>Node</th>
                      {warshallDemo.nodes.map((n) => <th key={n} style={{ padding: '6px' }}>{n}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {warshallDemo.nodes.map((rowNode, rIdx) => (
                      <tr key={rowNode} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '6px', fontWeight: 600 }}>{rowNode}</td>
                        {warshallDemo.nodes.map((colNode, cIdx) => (
                          <td key={colNode} style={{ padding: '6px' }}>
                            {warshallDemo.initialRel.matrix[rIdx][cIdx] ? '1' : '0'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                Transitive Closure $W^{(5)} = R^+$:
              </h4>
              <div style={{ border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'center', borderCollapse: 'collapse' }}>
                  <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                    <tr>
                      <th style={{ padding: '6px' }}>Node</th>
                      {warshallDemo.nodes.map((n) => <th key={n} style={{ padding: '6px', color: 'var(--color-math)' }}>{n}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {warshallDemo.nodes.map((rowNode, rIdx) => (
                      <tr key={rowNode} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '6px', fontWeight: 600 }}>{rowNode}</td>
                        {warshallDemo.nodes.map((colNode, cIdx) => {
                          const isNew = warshallDemo.closureRel.matrix[rIdx][cIdx] && !warshallDemo.initialRel.matrix[rIdx][cIdx];
                          return (
                            <td
                              key={colNode}
                              style={{
                                padding: '6px',
                                fontWeight: 700,
                                color: isNew ? 'var(--color-success)' : 'inherit',
                                backgroundColor: isNew ? 'rgba(16, 185, 129, 0.15)' : 'transparent'
                              }}
                            >
                              {warshallDemo.closureRel.matrix[rIdx][cIdx] ? '1' : '0'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}