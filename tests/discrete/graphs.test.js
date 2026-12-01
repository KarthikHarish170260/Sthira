import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { Graph, GraphColoring, computeForceLayout } from '../../src/core/discrete/graphs.js';

describe('Discrete Graphs Module: Graph ADT & Coloring Algorithms', () => {
  it('colors a bipartite / cycle graph properly using Welsh-Powell and DSATUR', () => {
    // C4: 4-cycle graph (chromatic number = 2)
    const g = new Graph(['1', '2', '3', '4']);
    g.addEdge('1', '2');
    g.addEdge('2', '3');
    g.addEdge('3', '4');
    g.addEdge('4', '1');

    const wp = GraphColoring.welshPowell(g);
    expect(wp.numColors).toBe(2);
    expect(GraphColoring.verifyColoring(g, wp.coloring).isProper).toBe(true);

    const ds = GraphColoring.dsatur(g);
    expect(ds.numColors).toBe(2);
    expect(GraphColoring.verifyColoring(g, ds.coloring).isProper).toBe(true);
  });

  it('computes exact chromatic number for complete graph K4', () => {
    // K4: 4 vertices, every pair connected -> chi(K4) = 4
    const k4 = new Graph(['A', 'B', 'C', 'D']);
    k4.addEdge('A', 'B');
    k4.addEdge('A', 'C');
    k4.addEdge('A', 'D');
    k4.addEdge('B', 'C');
    k4.addEdge('B', 'D');
    k4.addEdge('C', 'D');

    const exact = GraphColoring.exactChromaticNumber(k4);
    expect(exact.chromaticNumber).toBe(4);
    expect(GraphColoring.verifyColoring(k4, exact.optimalColoring).isProper).toBe(true);
  });

  it('computes exact chromatic number for odd cycle C5 (chi = 3)', () => {
    const c5 = new Graph(['1', '2', '3', '4', '5']);
    c5.addEdge('1', '2');
    c5.addEdge('2', '3');
    c5.addEdge('3', '4');
    c5.addEdge('4', '5');
    c5.addEdge('5', '1');

    const exact = GraphColoring.exactChromaticNumber(c5);
    expect(exact.chromaticNumber).toBe(3);
  });

  it('extracts minimal conflicting subgraph on infeasible schedules', () => {
    // If we have a K4 conflict graph, but user has only 3 available days
    const k4 = new Graph(['Legs1', 'Legs2', 'Legs3', 'Legs4']);
    k4.addEdge('Legs1', 'Legs2');
    k4.addEdge('Legs1', 'Legs3');
    k4.addEdge('Legs1', 'Legs4');
    k4.addEdge('Legs2', 'Legs3');
    k4.addEdge('Legs2', 'Legs4');
    k4.addEdge('Legs3', 'Legs4');

    const result = GraphColoring.findMinimalConflictingSubgraph(k4, 3);
    expect(result.isFeasible).toBe(false);
    // All 4 vertices are needed to force chromatic number 4
    expect(result.minimalConflictVertices.length).toBe(4);
    expect(result.minimalConflictEdges.length).toBe(6);
  });

  it('generates 2D force-directed layout coordinates within viewport', () => {
    const g = new Graph(['A', 'B', 'C']);
    g.addEdge('A', 'B');
    g.addEdge('B', 'C');

    const layout = computeForceLayout(g, 600, 400, 30);
    expect(Object.keys(layout).length).toBe(3);
    for (const v of ['A', 'B', 'C']) {
      expect(layout[v].x).toBeGreaterThanOrEqual(40);
      expect(layout[v].x).toBeLessThanOrEqual(560);
      expect(layout[v].y).toBeGreaterThanOrEqual(40);
      expect(layout[v].y).toBeLessThanOrEqual(360);
    }
  });

  it('property test: DSATUR colorings are ALWAYS proper (c(u) != c(v) for all edges)', () => {
    // Generate random graphs with up to 6 vertices
    const vertices = ['v0', 'v1', 'v2', 'v3', 'v4', 'v5'];

    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.constantFrom(...vertices), fc.constantFrom(...vertices)), { maxLength: 12 }),
        (edges) => {
          const g = new Graph(vertices);
          for (const [u, v] of edges) {
            if (u !== v) g.addEdge(u, v);
          }

          const { coloring } = GraphColoring.dsatur(g);
          const verification = GraphColoring.verifyColoring(g, coloring);
          return verification.isProper;
        }
      ),
      { numRuns: 50 }
    );
  });
});
