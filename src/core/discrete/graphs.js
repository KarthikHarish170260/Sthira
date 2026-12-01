/**
 * @file graphs.js
 * @description Graph Theory and Graph Coloring Engine for Weekly Workout Planning.
 * Implements DSATUR coloring, exact chromatic number via branch-and-bound backtracking,
 * minimal conflicting subgraph extraction for infeasibility diagnosis, and force-directed layout.
 */

export class Graph {
  /**
   * @param {string[]} [vertices=[]]
   */
  constructor(vertices = []) {
    this.vertices = [...vertices];
    this.adjacencyList = new Map();
    for (const v of this.vertices) {
      this.adjacencyList.set(v, new Set());
    }
  }

  addVertex(v) {
    if (!this.adjacencyList.has(v)) {
      this.vertices.push(v);
      this.adjacencyList.set(v, new Set());
    }
  }

  addEdge(u, v) {
    this.addVertex(u);
    this.addVertex(v);
    if (u !== v) {
      this.adjacencyList.get(u).add(v);
      this.adjacencyList.get(v).add(u);
    }
  }

  hasEdge(u, v) {
    return this.adjacencyList.has(u) && this.adjacencyList.get(u).has(v);
  }

  getNeighbors(v) {
    return Array.from(this.adjacencyList.get(v) || []);
  }

  getDegree(v) {
    return (this.adjacencyList.get(v) || new Set()).size;
  }

  getEdges() {
    const edges = [];
    const seen = new Set();
    for (const [u, neighbors] of this.adjacencyList.entries()) {
      for (const v of neighbors) {
        const edgeKey = u < v ? `${u}|${v}` : `${v}|${u}`;
        if (!seen.has(edgeKey)) {
          seen.add(edgeKey);
          edges.push([u, v]);
        }
      }
    }
    return edges;
  }

  clone() {
    const g = new Graph(this.vertices);
    for (const [u, v] of this.getEdges()) {
      g.addEdge(u, v);
    }
    return g;
  }

  inducedSubgraph(subset) {
    const set = new Set(subset);
    const g = new Graph(subset);
    for (const u of subset) {
      for (const v of this.getNeighbors(u)) {
        if (set.has(v) && u < v) {
          g.addEdge(u, v);
        }
      }
    }
    return g;
  }
}

/**
 * Graph Coloring Algorithms Suite.
 */
export const GraphColoring = {
  /**
   * Welsh-Powell Heuristic Graph Coloring.
   * Orders vertices by descending degree, greedily assigns lowest valid color.
   * @param {Graph} graph
   * @returns {{ coloring: Record<string, number>, numColors: number }}
   */
  welshPowell(graph) {
    const sorted = [...graph.vertices].sort(
      (a, b) => graph.getDegree(b) - graph.getDegree(a)
    );

    const coloring = {};
    for (const v of sorted) {
      const neighborColors = new Set(
        graph.getNeighbors(v).map((n) => coloring[n]).filter((c) => c !== undefined)
      );

      let color = 1;
      while (neighborColors.has(color)) {
        color++;
      }
      coloring[v] = color;
    }

    const numColors = Math.max(0, ...Object.values(coloring));
    return { coloring, numColors };
  },

  /**
   * DSATUR (Degree of Saturation) Algorithm.
   * Orders vertices dynamically by number of distinct colors assigned to neighbors.
   * Produces exact or near-optimal proper graph colorings.
   * @param {Graph} graph
   * @returns {{ coloring: Record<string, number>, numColors: number, steps: Array<{ vertex: string, color: number, satDegree: number }> }}
   */
  dsatur(graph) {
    const n = graph.vertices.length;
    if (n === 0) return { coloring: {}, numColors: 0, steps: [] };

    const coloring = {};
    const uncolored = new Set(graph.vertices);
    const steps = [];

    // Computes saturation degree: count of unique colors assigned to neighbors
    const getSaturation = (v) => {
      const colors = new Set();
      for (const neighbor of graph.getNeighbors(v)) {
        if (coloring[neighbor] !== undefined) {
          colors.add(coloring[neighbor]);
        }
      }
      return colors.size;
    };

    while (uncolored.size > 0) {
      let maxSat = -1;
      let maxDeg = -1;
      let bestVertex = null;

      for (const v of uncolored) {
        const sat = getSaturation(v);
        const deg = graph.getDegree(v);

        if (sat > maxSat || (sat === maxSat && deg > maxDeg)) {
          maxSat = sat;
          maxDeg = deg;
          bestVertex = v;
        }
      }

      // Assign smallest permissible color
      const usedColors = new Set();
      for (const neighbor of graph.getNeighbors(bestVertex)) {
        if (coloring[neighbor] !== undefined) {
          usedColors.add(coloring[neighbor]);
        }
      }

      let color = 1;
      while (usedColors.has(color)) {
        color++;
      }

      coloring[bestVertex] = color;
      uncolored.delete(bestVertex);
      steps.push({ vertex: bestVertex, color, satDegree: maxSat });
    }

    const numColors = Math.max(0, ...Object.values(coloring));
    return { coloring, numColors, steps };
  },

  /**
   * Exact Chromatic Number chi(G) via Branch-and-Bound Backtracking.
   * @param {Graph} graph
   * @returns {{ chromaticNumber: number, optimalColoring: Record<string, number> }}
   */
  exactChromaticNumber(graph) {
    const n = graph.vertices.length;
    if (n === 0) return { chromaticNumber: 0, optimalColoring: {} };

    // Upper bound from DSATUR
    const dsaturResult = this.dsatur(graph);
    let bestNumColors = dsaturResult.numColors;
    let bestColoring = { ...dsaturResult.coloring };

    // Lower bound: maximum clique size or degree
    const vertices = [...graph.vertices];
    const coloring = {};

    function canColor(vertex, color) {
      for (const neighbor of graph.getNeighbors(vertex)) {
        if (coloring[neighbor] === color) return false;
      }
      return true;
    }

    function backtrack(index, maxColorUsed) {
      if (maxColorUsed >= bestNumColors) {
        // Prune: cannot beat best solution
        return;
      }
      if (index === n) {
        if (maxColorUsed < bestNumColors) {
          bestNumColors = maxColorUsed;
          bestColoring = { ...coloring };
        }
        return;
      }

      const v = vertices[index];
      // Try existing colors up to maxColorUsed + 1
      for (let c = 1; c <= Math.min(maxColorUsed + 1, bestNumColors - 1); c++) {
        if (canColor(v, c)) {
          coloring[v] = c;
          backtrack(index + 1, Math.max(maxColorUsed, c));
          delete coloring[v];
        }
      }
    }

    backtrack(0, 0);

    return {
      chromaticNumber: bestNumColors,
      optimalColoring: bestColoring
    };
  },

  /**
   * Checks if a given coloring is proper: for all (u, v) in E, c(u) != c(v).
   * @param {Graph} graph
   * @param {Record<string, number>} coloring
   * @returns {{ isProper: boolean, violations: Array<[string, string]> }}
   */
  verifyColoring(graph, coloring) {
    const violations = [];
    for (const [u, v] of graph.getEdges()) {
      if (coloring[u] !== undefined && coloring[v] !== undefined && coloring[u] === coloring[v]) {
        violations.push([u, v]);
      }
    }
    return {
      isProper: violations.length === 0,
      violations
    };
  },

  /**
   * Minimal Conflicting Subgraph Extractor.
   * If chromatic number > maxAvailableColors, extracts the minimal induced subgraph
   * whose chromatic number still exceeds maxAvailableColors.
   * Displays the exact collision set to the user.
   * @param {Graph} graph
   * @param {number} maxAvailableColors
   * @returns {{ isFeasible: boolean, minimalConflictVertices: string[], minimalConflictEdges: Array<[string, string]> }}
   */
  findMinimalConflictingSubgraph(graph, maxAvailableColors) {
    const exact = this.exactChromaticNumber(graph);
    if (exact.chromaticNumber <= maxAvailableColors) {
      return { isFeasible: true, minimalConflictVertices: [], minimalConflictEdges: [] };
    }

    // Iterative vertex reduction
    let currentVertices = [...graph.vertices];

    for (let i = 0; i < currentVertices.length; i++) {
      const candidateSubset = currentVertices.filter((_, idx) => idx !== i);
      const sub = graph.inducedSubgraph(candidateSubset);
      const subExact = this.exactChromaticNumber(sub);

      // If the subgraph is STILL infeasible without vertex i, vertex i was not essential
      if (subExact.chromaticNumber > maxAvailableColors) {
        currentVertices = candidateSubset;
        i--; // Adjust index after removal
      }
    }

    const minimalGraph = graph.inducedSubgraph(currentVertices);
    return {
      isFeasible: false,
      minimalConflictVertices: currentVertices,
      minimalConflictEdges: minimalGraph.getEdges()
    };
  }
};

/**
 * 2D Force-Directed Graph Layout (Fruchterman-Reingold / Spring Embedder).
 * Generates aesthetic node coordinates for visualization.
 */
export function computeForceLayout(graph, width = 600, height = 400, iterations = 60) {
  const nodes = graph.vertices;
  const n = nodes.length;
  if (n === 0) return {};

  const area = width * height;
  const k = Math.sqrt(area / (n || 1));
  const positions = {};

  // Initialize nodes in a circle
  nodes.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / n;
    positions[node] = {
      x: width / 2 + (width / 3) * Math.cos(angle),
      y: height / 2 + (height / 3) * Math.sin(angle)
    };
  });

  const tempInitial = width / 10;
  let temp = tempInitial;

  for (let iter = 0; iter < iterations; iter++) {
    const disp = {};
    for (const v of nodes) {
      disp[v] = { x: 0, y: 0 };
    }

    // Repulsive forces between all node pairs
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const u = nodes[i];
        const v = nodes[j];
        const dx = positions[u].x - positions[v].x;
        const dy = positions[u].y - positions[v].y;
        const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const repForce = (k * k) / dist;

        const fx = (dx / dist) * repForce;
        const fy = (dy / dist) * repForce;

        disp[u].x += fx;
        disp[u].y += fy;
        disp[v].x -= fx;
        disp[v].y -= fy;
      }
    }

    // Attractive forces along edges
    for (const [u, v] of graph.getEdges()) {
      const dx = positions[u].x - positions[v].x;
      const dy = positions[u].y - positions[v].y;
      const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      const attForce = (dist * dist) / k;

      const fx = (dx / dist) * attForce;
      const fy = (dy / dist) * attForce;

      disp[u].x -= fx;
      disp[u].y -= fy;
      disp[v].x += fx;
      disp[v].y += fy;
    }

    // Apply displacements limited by temperature
    for (const v of nodes) {
      const d = disp[v];
      const dist = Math.max(1, Math.sqrt(d.x * d.x + d.y * d.y));
      positions[v].x += (d.x / dist) * Math.min(dist, temp);
      positions[v].y += (d.y / dist) * Math.min(dist, temp);

      // Keep within bounds
      positions[v].x = Math.max(40, Math.min(width - 40, positions[v].x));
      positions[v].y = Math.max(40, Math.min(height - 40, positions[v].y));
    }

    // Cool temperature
    temp = tempInitial * (1 - iter / iterations);
  }

  return positions;
}

export const WelshPowellColorer = {
  color: (graph) => GraphColoring.welshPowell(graph)
};

export const DSATURColorer = {
  color: (graph) => GraphColoring.dsatur(graph)
};

export const ExactChromaticNumber = {
  computeChromaticNumber: (graph) => GraphColoring.chromaticNumber(graph)
};

export const MinimalConflictingSubgraph = {
  findConflict: (graph, k) => GraphColoring.findMinimalConflictingSubgraph(graph, k)
};

export const ForceDirectedLayout = {
  computeLayout: computeForceLayout
};
