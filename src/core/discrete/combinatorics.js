/**
 * @file combinatorics.js
 * @description Counting and Combinatorics Engine for Sthira.
 * Implements chromatic polynomial computation via Deletion-Contraction,
 * binomial/multinomial coefficients, Principle of Inclusion-Exclusion (PIE),
 * and Pigeonhole Principle feasibility pre-checks.
 */

import { Graph } from './graphs.js';

export const Combinatorics = {
  /**
   * Binomial Coefficient C(n, k) = n! / (k! * (n - k)!).
   * Computed iteratively using multiplicative formula to prevent overflow.
   * @param {number} n
   * @param {number} k
   * @returns {number}
   */
  binomial(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;

    let r = Math.min(k, n - k);
    let res = 1;
    for (let i = 1; i <= r; i++) {
      res = (res * (n - i + 1)) / i;
    }
    return Math.round(res);
  },

  /**
   * Multinomial Coefficient: n! / (k1! * k2! * ... * km!).
   * @param {number} n
   * @param {number[]} groups
   * @returns {number}
   */
  multinomial(n, groups) {
    const sum = groups.reduce((acc, x) => acc + x, 0);
    if (sum !== n) {
      throw new Error(`Sum of groups (${sum}) must equal total n (${n})`);
    }

    let res = 1;
    let remaining = n;
    for (const k of groups) {
      res *= this.binomial(remaining, k);
      remaining -= k;
    }
    return Math.round(res);
  },

  /**
   * Principle of Inclusion-Exclusion (PIE) for Union Size.
   * |A1 U A2 U ... U Am| = sum |Ai| - sum |Ai n Aj| + ... + (-1)^(m-1) |n Ai|.
   * @param {number[]} individualSizes - |Ai|
   * @param {Record<string, number>} intersectionSizes - Map of sorted indices "i,j" or "i,j,k" -> size
   * @returns {number} Cardinality of the union
   */
  inclusionExclusionUnion(individualSizes, intersectionSizes = {}) {
    const m = individualSizes.length;
    let total = 0;

    // 1-set terms: sum |Ai|
    for (const size of individualSizes) {
      total += size;
    }

    // k-set intersections for k >= 2
    for (const key in intersectionSizes) {
      const indices = key.split(',').map(Number);
      const k = indices.length;
      const sign = k % 2 === 1 ? 1 : -1;
      total += sign * intersectionSizes[key];
    }

    return total;
  },

  /**
   * Pigeonhole Principle Pre-Check.
   * Tests whether target training sessions can fit into available day slots.
   * e.g., if there are m high-fatigue sessions that cannot share the same day,
   * and available days < m, by PHP at least two must collide.
   * @param {number} totalSessions
   * @param {number} availableDays
   * @param {number} maxPerDay
   * @returns {{ passes: boolean, reason: string }}
   */
  pigeonholePreCheck(totalSessions, availableDays, maxPerDay = 1) {
    const capacity = availableDays * maxPerDay;
    if (totalSessions > capacity) {
      return {
        passes: false,
        reason: `Pigeonhole violation: ${totalSessions} sessions cannot be scheduled across ${availableDays} days with a max of ${maxPerDay} session(s) per day (maximum capacity = ${capacity}).`
      };
    }

    return {
      passes: true,
      reason: `Pigeonhole check satisfied: ${totalSessions} sessions fit within ${capacity} available slots.`
    };
  },

  /**
   * Evaluates the Chromatic Polynomial P(G, k) of graph G at k colors.
   * Counts the EXACT number of valid proper k-colorings.
   * Uses recursive Deletion-Contraction: P(G, k) = P(G - e, k) - P(G / e, k).
   * @param {Graph} graph
   * @param {number} k - Available colors (days)
   * @returns {number} Number of valid plans
   */
  countValidColorings(graph, k) {
    if (k <= 0) return 0;
    const n = graph.vertices.length;
    if (n === 0) return 1;

    const edges = graph.getEdges();

    // Base Case 1: Empty graph (no edges) -> k^n
    if (edges.length === 0) {
      return Math.pow(k, n);
    }

    // Base Case 2: Complete graph Kn -> k * (k - 1) * ... * (k - n + 1)
    if (edges.length === (n * (n - 1)) / 2) {
      if (k < n) return 0;
      let count = 1;
      for (let i = 0; i < n; i++) {
        count *= k - i;
      }
      return count;
    }

    // Pick first edge e = (u, v) for deletion-contraction
    const [u, v] = edges[0];

    // 1. Edge Deletion: G - e
    const gDelete = new Graph(graph.vertices);
    for (const [x, y] of edges) {
      if (!((x === u && y === v) || (x === v && y === u))) {
        gDelete.addEdge(x, y);
      }
    }
    const countDelete = this.countValidColorings(gDelete, k);

    // 2. Edge Contraction: G / e (merge u and v into single vertex)
    const mergedVertex = `${u}+${v}`;
    const contractedVertices = graph.vertices
      .filter((x) => x !== u && x !== v)
      .concat([mergedVertex]);

    const gContract = new Graph(contractedVertices);

    for (const [x, y] of edges) {
      // Ignore edge between u and v
      if ((x === u && y === v) || (x === v && y === u)) continue;

      const newX = x === u || x === v ? mergedVertex : x;
      const newY = y === u || y === v ? mergedVertex : y;

      if (newX !== newY) {
        gContract.addEdge(newX, newY);
      }
    }
    const countContract = this.countValidColorings(gContract, k);

    // Fundamental Recurrence: P(G, k) = P(G - e, k) - P(G / e, k)
    return Math.max(0, countDelete - countContract);
  }
};

export const ChromaticPolynomial = {
  evaluateAt: (graph, k) => Combinatorics.countValidColorings(graph, k),
  computePolynomial: (graph) => Combinatorics.countValidColorings(graph, 3)
};

export const PigeonholePrinciple = {
  checkFeasibility: (items, holes, cap) => Combinatorics.checkPigeonholeFeasibility(items, holes, cap)
};

export const BinomialCoefficients = {
  choose: (n, k) => Combinatorics.binomial(n, k),
  multinomial: (n, groups) => Combinatorics.multinomial(n, groups)
};

export const InclusionExclusion = {
  computeUnionCardinality: (sizes, inters) => Combinatorics.inclusionExclusion(sizes, inters)
};
