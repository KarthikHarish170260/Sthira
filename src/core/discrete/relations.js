/**
 * @file relations.js
 * @description Sets, Relations, Functions, and Posets Engine.
 * Implements binary relations as boolean incidence matrices, relation composition,
 * Warshall's transitive closure, equivalence partitions, partial orders, Hasse diagrams,
 * and exercise progression ladders.
 */

export class BinaryRelation {
  /**
   * @param {string[]} domain - Set A
   * @param {string[]} [codomain] - Set B (defaults to domain for homogeneous relations)
   * @param {number[][]} [matrix] - Boolean incidence matrix
   */
  constructor(domain, codomain = null, matrix = null) {
    this.domain = [...domain];
    this.codomain = codomain ? [...codomain] : [...domain];

    const rows = this.domain.length;
    const cols = this.codomain.length;

    if (matrix) {
      this.matrix = matrix.map((row) => [...row]);
    } else {
      this.matrix = Array.from({ length: rows }, () => Array(cols).fill(0));
    }
  }

  /**
   * Creates relation from pairs of elements: Array<[string, string]>.
   */
  static fromPairs(domain, codomain, pairs) {
    const rel = new BinaryRelation(domain, codomain);
    for (const [a, b] of pairs) {
      rel.addPair(a, b);
    }
    return rel;
  }

  addPair(a, b) {
    const i = this.domain.indexOf(a);
    const j = this.codomain.indexOf(b);
    if (i !== -1 && j !== -1) {
      this.matrix[i][j] = 1;
    }
  }

  hasPair(a, b) {
    const i = this.domain.indexOf(a);
    const j = this.codomain.indexOf(b);
    if (i === -1 || j === -1) return false;
    return this.matrix[i][j] === 1;
  }

  getPairs() {
    const pairs = [];
    for (let i = 0; i < this.domain.length; i++) {
      for (let j = 0; j < this.codomain.length; j++) {
        if (this.matrix[i][j] === 1) {
          pairs.push([this.domain[i], this.codomain[j]]);
        }
      }
    }
    return pairs;
  }

  /**
   * Relation Composition: (R o S)(x, z) = exists y such that R(x, y) and S(y, z).
   * Computed via Boolean Matrix Multiplication: M_R * M_S.
   * @param {BinaryRelation} other
   * @returns {BinaryRelation}
   */
  compose(other) {
    if (this.codomain.length !== other.domain.length) {
      throw new Error('Incompatible dimensions for relation composition: codomain of R must match domain of S');
    }

    const n = this.domain.length;
    const m = this.codomain.length;
    const p = other.codomain.length;

    const resultMatrix = Array.from({ length: n }, () => Array(p).fill(0));

    for (let i = 0; i < n; i++) {
      for (let k = 0; k < p; k++) {
        let sum = 0;
        for (let j = 0; j < m; j++) {
          if (this.matrix[i][j] === 1 && other.matrix[j][k] === 1) {
            sum = 1;
            break;
          }
        }
        resultMatrix[i][k] = sum;
      }
    }

    return new BinaryRelation(this.domain, other.codomain, resultMatrix);
  }

  /**
   * Converse / Inverse Relation: R^-1.
   * Matrix transpose.
   * @returns {BinaryRelation}
   */
  inverse() {
    const rows = this.domain.length;
    const cols = this.codomain.length;
    const transposed = Array.from({ length: cols }, () => Array(rows).fill(0));

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        transposed[j][i] = this.matrix[i][j];
      }
    }

    return new BinaryRelation(this.codomain, this.domain, transposed);
  }

  /**
   * Reflexivity check: for all x in A, (x, x) in R.
   * Only applicable when domain == codomain.
   */
  isReflexive() {
    if (this.domain.length !== this.codomain.length) return false;
    for (let i = 0; i < this.domain.length; i++) {
      if (this.matrix[i][i] !== 1) return false;
    }
    return true;
  }

  /**
   * Symmetry check: (x, y) in R implies (y, x) in R.
   */
  isSymmetric() {
    if (this.domain.length !== this.codomain.length) return false;
    const n = this.domain.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (this.matrix[i][j] !== this.matrix[j][i]) return false;
      }
    }
    return true;
  }

  /**
   * Antisymmetry check: (x, y) in R and (y, x) in R implies x = y.
   */
  isAntisymmetric() {
    if (this.domain.length !== this.codomain.length) return false;
    const n = this.domain.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && this.matrix[i][j] === 1 && this.matrix[j][i] === 1) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Transitivity check: (x, y) in R and (y, z) in R implies (x, z) in R.
   */
  isTransitive() {
    if (this.domain.length !== this.codomain.length) return false;
    const comp = this.compose(this);
    const n = this.domain.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (comp.matrix[i][j] === 1 && this.matrix[i][j] !== 1) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Equivalence relation check: reflexive, symmetric, and transitive.
   */
  isEquivalenceRelation() {
    return this.isReflexive() && this.isSymmetric() && this.isTransitive();
  }

  /**
   * Partial order check: reflexive, antisymmetric, and transitive.
   */
  isPartialOrder() {
    return this.isReflexive() && this.isAntisymmetric() && this.isTransitive();
  }

  /**
   * Warshall's Algorithm for Transitive Closure R^+.
   * Computes transitive reachability in O(n^3) using dynamic programming.
   * @returns {BinaryRelation}
   */
  transitiveClosure() {
    if (this.domain.length !== this.codomain.length) {
      throw new Error('Transitive closure requires homogeneous relation (domain == codomain)');
    }

    const n = this.domain.length;
    const W = this.matrix.map((row) => [...row]);

    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          W[i][j] = W[i][j] || (W[i][k] && W[k][j]) ? 1 : 0;
        }
      }
    }

    return new BinaryRelation(this.domain, this.codomain, W);
  }

  /**
   * Reflexive-Transitive Closure R*.
   * R^+ with identity diagonal.
   * @returns {BinaryRelation}
   */
  reflexiveTransitiveClosure() {
    const tc = this.transitiveClosure();
    for (let i = 0; i < this.domain.length; i++) {
      tc.matrix[i][i] = 1;
    }
    return tc;
  }

  /**
   * Computes quotient set A / ~ for an equivalence relation.
   * Partitions domain into disjoint equivalence classes.
   * @returns {string[][]} Array of equivalence classes
   */
  getEquivalenceClasses() {
    if (!this.isEquivalenceRelation()) {
      throw new Error('Cannot compute equivalence classes: relation is not an equivalence relation');
    }

    const visited = new Set();
    const classes = [];

    for (let i = 0; i < this.domain.length; i++) {
      const item = this.domain[i];
      if (visited.has(item)) continue;

      const eqClass = [];
      for (let j = 0; j < this.domain.length; j++) {
        if (this.matrix[i][j] === 1) {
          eqClass.push(this.domain[j]);
          visited.add(this.domain[j]);
        }
      }
      classes.push(eqClass);
    }

    return classes;
  }

  /**
   * Computes Transitive Reduction (Hasse Diagram Cover Relation) for a partial order.
   * Cover(R) = R \ (R o R^+), removing identity loops and indirect transitive edges.
   * @returns {{ nodes: string[], edges: Array<{ from: string, to: string }> }}
   */
  computeHasseDiagram() {
    if (!this.isPartialOrder()) {
      throw new Error('Hasse diagram requires a valid partial order (reflexive, antisymmetric, transitive)');
    }

    const n = this.domain.length;
    // Strict partial order matrix: remove self-loops
    const strictMatrix = this.matrix.map((row, i) =>
      row.map((val, j) => (i === j ? 0 : val))
    );

    // Cover matrix: start with strict edges, remove edges if intermediate path exists
    const coverMatrix = strictMatrix.map((row) => [...row]);

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (coverMatrix[i][j] === 1) {
          // Check if there is an intermediate node k such that i < k and k < j
          for (let k = 0; k < n; k++) {
            if (k !== i && k !== j && strictMatrix[i][k] === 1 && strictMatrix[k][j] === 1) {
              coverMatrix[i][j] = 0;
              break;
            }
          }
        }
      }
    }

    const edges = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (coverMatrix[i][j] === 1) {
          edges.push({ from: this.domain[i], to: this.domain[j] });
        }
      }
    }

    return {
      nodes: [...this.domain],
      edges
    };
  }

  /**
   * Topological sort of a strict partial order via Kahn's algorithm.
   * @returns {string[]} Linearized progression order
   */
  topologicalSort() {
    const hasse = this.computeHasseDiagram();
    const inDegree = {};
    const adj = {};

    for (const node of hasse.nodes) {
      inDegree[node] = 0;
      adj[node] = [];
    }

    for (const edge of hasse.edges) {
      adj[edge.from].push(edge.to);
      inDegree[edge.to] = (inDegree[edge.to] || 0) + 1;
    }

    const queue = hasse.nodes.filter((node) => inDegree[node] === 0);
    const order = [];

    while (queue.length > 0) {
      const current = queue.shift();
      order.push(current);

      for (const neighbor of adj[current]) {
        inDegree[neighbor]--;
        if (inDegree[neighbor] === 0) {
          queue.push(neighbor);
        }
      }
    }

    if (order.length !== hasse.nodes.length) {
      throw new Error('Cycle detected in progression relation: not a valid DAG');
    }

    return order;
  }
}

/**
 * Exercise Substitution & Progression System.
 * Connects exercise-to-muscle relations and builds substitution chains via Warshall closure.
 */
export const ExerciseRelations = {
  /**
   * Builds exercise substitution relation using transitive closure.
   * If exercise A is easier variant of B, and B is easier variant of C,
   * Warshall closure derives that A can substitute or regress C.
   * @param {string[]} exercises
   * @param {Array<[string, string]>} directProgressions - Pairs [easier, harder]
   * @returns {{ canSubstitute: (from: string, to: string) => boolean, substitutionMatrix: number[][], closure: BinaryRelation }}
   */
  buildSubstitutionModel(exercises, directProgressions) {
    const directRel = BinaryRelation.fromPairs(exercises, exercises, directProgressions);
    // Add reflexivity: each exercise can substitute itself
    for (let i = 0; i < exercises.length; i++) {
      directRel.matrix[i][i] = 1;
    }

    const closure = directRel.transitiveClosure();

    return {
      canSubstitute: (a, b) => closure.hasPair(a, b),
      substitutionMatrix: closure.matrix,
      closure
    };
  }
};

export const WarshallClosure = {
  transitiveClosure: (rel) => rel.transitiveClosure(),
  reflexiveTransitiveClosure: (rel) => {
    const n = rel.domain.length;
    const reflexive = BinaryRelation.fromPairs(rel.domain, rel.domain, rel.toPairs());
    for (let i = 0; i < n; i++) reflexive.matrix[i][i] = 1;
    return reflexive.transitiveClosure();
  }
};

export const EquivalenceRelation = {
  isEquivalence: (rel) => rel.isEquivalence(),
  computePartitions: (rel) => rel.computeEquivalenceClasses()
};

export const PartialOrder = {
  isPartialOrder: (rel) => rel.isPartialOrder(),
  transitiveReduction: (rel) => {
    const hasse = rel.computeHasseDiagram();
    return BinaryRelation.fromPairs(hasse.nodes, hasse.nodes, hasse.edges);
  },
  topologicalSort: (rel) => rel.topologicalSort()
};
