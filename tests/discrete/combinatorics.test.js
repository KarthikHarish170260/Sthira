import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { Combinatorics } from '../../src/core/discrete/combinatorics.js';
import { Graph } from '../../src/core/discrete/graphs.js';

describe('Discrete Combinatorics Module: Binomial, Multinomial & PIE', () => {
  it('computes binomial coefficients correctly', () => {
    expect(Combinatorics.binomial(5, 0)).toBe(1);
    expect(Combinatorics.binomial(5, 1)).toBe(5);
    expect(Combinatorics.binomial(5, 2)).toBe(10);
    expect(Combinatorics.binomial(5, 5)).toBe(1);
    expect(Combinatorics.binomial(10, 4)).toBe(210);
  });

  it('computes multinomial coefficients for split permutations', () => {
    // 7 days split into: 3 push days, 2 pull days, 2 leg days -> 7! / (3! * 2! * 2!) = 210
    expect(Combinatorics.multinomial(7, [3, 2, 2])).toBe(210);
  });

  it('computes union size via Principle of Inclusion-Exclusion (PIE)', () => {
    // |A U B| = |A| + |B| - |A n B|
    // |A| = 10, |B| = 8, |A n B| = 3 -> 15
    const union2 = Combinatorics.inclusionExclusionUnion([10, 8], { '0,1': 3 });
    expect(union2).toBe(15);

    // 3 sets: |A| = 10, |B| = 10, |C| = 10; pair intersections = 3; triple intersection = 1
    // Total = 30 - 3*3 + 1 = 22
    const union3 = Combinatorics.inclusionExclusionUnion([10, 10, 10], {
      '0,1': 3,
      '0,2': 3,
      '1,2': 3,
      '0,1,2': 1
    });
    expect(union3).toBe(22);
  });

  it('checks Pigeonhole Principle capacity constraints', () => {
    // 4 high-intensity workouts across 3 available days (1 per day) -> fails
    const fail = Combinatorics.pigeonholePreCheck(4, 3, 1);
    expect(fail.passes).toBe(false);
    expect(fail.reason).toContain('Pigeonhole violation');

    // 3 workouts across 3 days -> passes
    const pass = Combinatorics.pigeonholePreCheck(3, 3, 1);
    expect(pass.passes).toBe(true);
  });
});

describe('Discrete Combinatorics Module: Chromatic Polynomial via Deletion-Contraction', () => {
  it('computes chromatic polynomial P(Kn, k) for complete graph K3', () => {
    // K3: P(K3, k) = k * (k - 1) * (k - 2)
    const k3 = new Graph(['1', '2', '3']);
    k3.addEdge('1', '2');
    k3.addEdge('2', '3');
    k3.addEdge('3', '1');

    // For k = 3: 3 * 2 * 1 = 6 valid colorings
    expect(Combinatorics.countValidColorings(k3, 3)).toBe(6);
    // For k = 2: 0 valid colorings (need at least 3 colors)
    expect(Combinatorics.countValidColorings(k3, 2)).toBe(0);
    // For k = 4: 4 * 3 * 2 = 24 valid colorings
    expect(Combinatorics.countValidColorings(k3, 4)).toBe(24);
  });

  it('computes chromatic polynomial for tree / path graph P3', () => {
    // P3 (path of 3 vertices, 2 edges: 1-2-3): P(P3, k) = k * (k - 1)^2
    const p3 = new Graph(['1', '2', '3']);
    p3.addEdge('1', '2');
    p3.addEdge('2', '3');

    // For k = 3: 3 * (3 - 1)^2 = 3 * 4 = 12
    expect(Combinatorics.countValidColorings(p3, 3)).toBe(12);
    // For k = 2: 2 * (1)^2 = 2
    expect(Combinatorics.countValidColorings(p3, 2)).toBe(2);
  });

  it('property test: deletion-contraction chromatic polynomial matches brute force count', () => {
    // Small graphs of 4 vertices
    const vertices = ['a', 'b', 'c', 'd'];

    // Brute force counter
    function bruteForceCount(graph, k) {
      let count = 0;
      const n = vertices.length;
      const total = Math.pow(k, n);

      for (let i = 0; i < total; i++) {
        let temp = i;
        const coloring = {};
        for (let v = 0; v < n; v++) {
          coloring[vertices[v]] = (temp % k) + 1;
          temp = Math.floor(temp / k);
        }

        let isProper = true;
        for (const [u, v] of graph.getEdges()) {
          if (coloring[u] === coloring[v]) {
            isProper = false;
            break;
          }
        }
        if (isProper) count++;
      }
      return count;
    }

    // Test a cycle graph C4
    const c4 = new Graph(vertices);
    c4.addEdge('a', 'b');
    c4.addEdge('b', 'c');
    c4.addEdge('c', 'd');
    c4.addEdge('d', 'a');

    for (let k = 1; k <= 4; k++) {
      const delContr = Combinatorics.countValidColorings(c4, k);
      const brute = bruteForceCount(c4, k);
      expect(delContr).toBe(brute);
    }
  });
});
