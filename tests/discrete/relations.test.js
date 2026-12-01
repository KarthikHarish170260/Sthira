import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { BinaryRelation, ExerciseRelations } from '../../src/core/discrete/relations.js';

describe('Discrete Relations Module: Binary Relations & Operations', () => {
  const domain = ['A', 'B', 'C'];

  it('computes relation composition via boolean matrix multiplication', () => {
    // R: A -> B, B -> C
    // S: B -> C, C -> A
    const R = BinaryRelation.fromPairs(domain, domain, [['A', 'B'], ['B', 'C']]);
    const S = BinaryRelation.fromPairs(domain, domain, [['B', 'C'], ['C', 'A']]);

    const composed = R.compose(S);
    // (A, B) and (B, C) => (A, C) in R o S
    // (B, C) and (C, A) => (B, A) in R o S
    expect(composed.hasPair('A', 'C')).toBe(true);
    expect(composed.hasPair('B', 'A')).toBe(true);
    expect(composed.hasPair('A', 'B')).toBe(false);
  });

  it('correctly verifies mathematical properties: reflexive, symmetric, antisymmetric, transitive', () => {
    // Equivalence relation
    const eqRel = BinaryRelation.fromPairs(domain, domain, [
      ['A', 'A'], ['B', 'B'], ['C', 'C'],
      ['A', 'B'], ['B', 'A']
    ]);
    expect(eqRel.isReflexive()).toBe(true);
    expect(eqRel.isSymmetric()).toBe(true);
    expect(eqRel.isTransitive()).toBe(true);
    expect(eqRel.isEquivalenceRelation()).toBe(true);
    expect(eqRel.isPartialOrder()).toBe(false);

    // Partial order relation (<= on {A, B, C} with A <= B <= C)
    const poRel = BinaryRelation.fromPairs(domain, domain, [
      ['A', 'A'], ['B', 'B'], ['C', 'C'],
      ['A', 'B'], ['B', 'C'], ['A', 'C']
    ]);
    expect(poRel.isReflexive()).toBe(true);
    expect(poRel.isAntisymmetric()).toBe(true);
    expect(poRel.isTransitive()).toBe(true);
    expect(poRel.isPartialOrder()).toBe(true);
  });

  it('partitions equivalence relation into quotient set equivalence classes', () => {
    const rel = BinaryRelation.fromPairs(domain, domain, [
      ['A', 'A'], ['B', 'B'], ['C', 'C'],
      ['A', 'B'], ['B', 'A']
    ]);
    const classes = rel.getEquivalenceClasses();
    expect(classes.length).toBe(2);
    // Class 1: {A, B}, Class 2: {C}
    const classAB = classes.find((c) => c.includes('A'));
    expect(classAB).toContain('B');
    const classC = classes.find((c) => c.includes('C'));
    expect(classC).toEqual(['C']);
  });
});

describe('Discrete Relations Module: Warshall Transitive Closure & Progression Posets', () => {
  it('computes transitive closure R+ via Warshall algorithm', () => {
    // A -> B, B -> C
    const rel = BinaryRelation.fromPairs(['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'D'], [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'D']
    ]);

    const closure = rel.transitiveClosure();
    expect(closure.hasPair('A', 'B')).toBe(true);
    expect(closure.hasPair('A', 'C')).toBe(true);
    expect(closure.hasPair('A', 'D')).toBe(true);
    expect(closure.hasPair('B', 'D')).toBe(true);
    expect(closure.hasPair('D', 'A')).toBe(false);
  });

  it('computes Hasse diagram transitive reduction for progression ladders', () => {
    // Wall Push-Up <= Incline Push-Up <= Push-Up <= Diamond Push-Up
    const exercises = ['Wall', 'Incline', 'Standard', 'Diamond'];
    const po = BinaryRelation.fromPairs(exercises, exercises, [
      ['Wall', 'Wall'], ['Incline', 'Incline'], ['Standard', 'Standard'], ['Diamond', 'Diamond'],
      ['Wall', 'Incline'], ['Incline', 'Standard'], ['Standard', 'Diamond'],
      ['Wall', 'Standard'], ['Wall', 'Diamond'], ['Incline', 'Diamond'] // transitive edges
    ]);

    const hasse = po.computeHasseDiagram();
    // Transitive reduction should eliminate (Wall -> Standard), (Wall -> Diamond), (Incline -> Diamond)
    expect(hasse.edges.length).toBe(3);
    expect(hasse.edges).toContainEqual({ from: 'Wall', to: 'Incline' });
    expect(hasse.edges).toContainEqual({ from: 'Incline', to: 'Standard' });
    expect(hasse.edges).toContainEqual({ from: 'Standard', to: 'Diamond' });

    // Topological sort should linearize the progression ladder
    const order = po.topologicalSort();
    expect(order).toEqual(['Wall', 'Incline', 'Standard', 'Diamond']);
  });

  it('builds exercise substitution model via transitive closure', () => {
    const exercises = ['bodyweight_squat', 'goblet_squat', 'barbell_squat'];
    const progressions = [
      ['bodyweight_squat', 'goblet_squat'],
      ['goblet_squat', 'barbell_squat']
    ];

    const model = ExerciseRelations.buildSubstitutionModel(exercises, progressions);
    expect(model.canSubstitute('bodyweight_squat', 'barbell_squat')).toBe(true);
    expect(model.canSubstitute('goblet_squat', 'barbell_squat')).toBe(true);
    expect(model.canSubstitute('barbell_squat', 'bodyweight_squat')).toBe(false);
  });

  it('property test: Warshall transitive closure is idempotent (R++ == R+)', () => {
    const domain = ['0', '1', '2', '3'];
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.constantFrom(...domain), fc.constantFrom(...domain)), { maxLength: 10 }),
        (pairs) => {
          const R = BinaryRelation.fromPairs(domain, domain, pairs);
          const RPlus = R.transitiveClosure();
          const RDoublePlus = RPlus.transitiveClosure();

          for (let i = 0; i < domain.length; i++) {
            for (let j = 0; j < domain.length; j++) {
              if (RPlus.matrix[i][j] !== RDoublePlus.matrix[i][j]) {
                return false;
              }
            }
          }
          return true;
        }
      )
    );
  });
});
