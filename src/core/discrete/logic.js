/**
 * @file logic.js
 * @description Propositional Logic Engine for form verification.
 * Includes lexer, recursive descent AST parser, truth table generator, CNF converter,
 * DPLL SAT solver, and rule consistency / redundancy / failure diagnostics analyzers.
 */

export const TokenType = {
  IDENT: 'IDENT',
  NOT: 'NOT',
  AND: 'AND',
  OR: 'OR',
  IMPLIES: 'IMPLIES',
  IFF: 'IFF',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  EOF: 'EOF'
};

/**
 * Lexical Tokenizer for Propositional Formulas.
 * Supports: AND, OR, NOT, IMPLIES, IFF, &&, ||, !, ->, <->, parentheses, identifiers.
 */
export function tokenize(input) {
  const tokens = [];
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: TokenType.LPAREN, value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: TokenType.RPAREN, value: ')' });
      i++;
      continue;
    }

    // Two-character operators
    if (ch === '<' && input[i + 1] === '-' && input[i + 2] === '>') {
      tokens.push({ type: TokenType.IFF, value: '<->' });
      i += 3;
      continue;
    }
    if (ch === '<' && input[i + 1] === '=' && input[i + 2] === '>') {
      tokens.push({ type: TokenType.IFF, value: '<=>' });
      i += 3;
      continue;
    }
    if (ch === '-' && input[i + 1] === '>') {
      tokens.push({ type: TokenType.IMPLIES, value: '->' });
      i += 2;
      continue;
    }
    if (ch === '=' && input[i + 1] === '>') {
      tokens.push({ type: TokenType.IMPLIES, value: '=>' });
      i += 2;
      continue;
    }
    if (ch === '&' && input[i + 1] === '&') {
      tokens.push({ type: TokenType.AND, value: '&&' });
      i += 2;
      continue;
    }
    if (ch === '|' && input[i + 1] === '|') {
      tokens.push({ type: TokenType.OR, value: '||' });
      i += 2;
      continue;
    }

    // Single-character symbols
    if (ch === '!' || ch === '~') {
      tokens.push({ type: TokenType.NOT, value: ch });
      i++;
      continue;
    }
    if (ch === '&') {
      tokens.push({ type: TokenType.AND, value: '&' });
      i++;
      continue;
    }
    if (ch === '|') {
      tokens.push({ type: TokenType.OR, value: '|' });
      i++;
      continue;
    }

    // Identifiers and keyword operators
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < len && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i];
        i++;
      }
      const upper = ident.toUpperCase();
      if (upper === 'AND') {
        tokens.push({ type: TokenType.AND, value: 'AND' });
      } else if (upper === 'OR') {
        tokens.push({ type: TokenType.OR, value: 'OR' });
      } else if (upper === 'NOT') {
        tokens.push({ type: TokenType.NOT, value: 'NOT' });
      } else if (upper === 'IMPLIES') {
        tokens.push({ type: TokenType.IMPLIES, value: 'IMPLIES' });
      } else if (upper === 'IFF') {
        tokens.push({ type: TokenType.IFF, value: 'IFF' });
      } else {
        tokens.push({ type: TokenType.IDENT, value: ident });
      }
      continue;
    }

    throw new Error(`Unexpected character in formula at position ${i}: '${ch}'`);
  }

  tokens.push({ type: TokenType.EOF, value: '' });
  return tokens;
}

/**
 * Recursive Descent Parser for Propositional Logic.
 * Grammar Precedence:
 * 1. IFF (<->)
 * 2. IMPLIES (->)
 * 3. OR (||)
 * 4. AND (&&)
 * 5. NOT (!)
 * 6. Atom / Parentheses
 */
export class LogicParser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek() {
    return this.tokens[this.pos];
  }

  consume(expectedType) {
    const token = this.peek();
    if (expectedType && token.type !== expectedType) {
      throw new Error(`Expected token ${expectedType} but found ${token.type} ('${token.value}') at position ${this.pos}`);
    }
    this.pos++;
    return token;
  }

  parse() {
    const ast = this.parseIff();
    if (this.peek().type !== TokenType.EOF) {
      throw new Error(`Unexpected token at end of formula: '${this.peek().value}'`);
    }
    return ast;
  }

  parseIff() {
    let node = this.parseImplies();
    while (this.peek().type === TokenType.IFF) {
      this.consume(TokenType.IFF);
      const right = this.parseImplies();
      node = { type: 'IFF', left: node, right };
    }
    return node;
  }

  parseImplies() {
    let node = this.parseOr();
    if (this.peek().type === TokenType.IMPLIES) {
      this.consume(TokenType.IMPLIES);
      const right = this.parseImplies(); // Right-associative
      node = { type: 'IMPLIES', left: node, right };
    }
    return node;
  }

  parseOr() {
    let node = this.parseAnd();
    while (this.peek().type === TokenType.OR) {
      this.consume(TokenType.OR);
      const right = this.parseAnd();
      node = { type: 'OR', left: node, right };
    }
    return node;
  }

  parseAnd() {
    let node = this.parseNot();
    while (this.peek().type === TokenType.AND) {
      this.consume(TokenType.AND);
      const right = this.parseNot();
      node = { type: 'AND', left: node, right };
    }
    return node;
  }

  parseNot() {
    if (this.peek().type === TokenType.NOT) {
      this.consume(TokenType.NOT);
      const child = this.parseNot();
      return { type: 'NOT', child };
    }
    return this.parsePrimary();
  }

  parsePrimary() {
    const token = this.peek();
    if (token.type === TokenType.IDENT) {
      this.consume(TokenType.IDENT);
      return { type: 'VAR', name: token.value };
    }
    if (token.type === TokenType.LPAREN) {
      this.consume(TokenType.LPAREN);
      const node = this.parseIff();
      this.consume(TokenType.RPAREN);
      return node;
    }
    throw new Error(`Expected identifier or '(' but found '${token.value}'`);
  }
}

export function parseFormula(input) {
  const tokens = tokenize(input);
  const parser = new LogicParser(tokens);
  return parser.parse();
}

/**
 * Evaluates an AST given a truth assignment valuation.
 * @param {object} ast
 * @param {Record<string, boolean>} valuation
 * @returns {boolean}
 */
export function evaluateAST(ast, valuation) {
  switch (ast.type) {
    case 'VAR':
      return Boolean(valuation[ast.name]);
    case 'NOT':
      return !evaluateAST(ast.child, valuation);
    case 'AND':
      return evaluateAST(ast.left, valuation) && evaluateAST(ast.right, valuation);
    case 'OR':
      return evaluateAST(ast.left, valuation) || evaluateAST(ast.right, valuation);
    case 'IMPLIES':
      return !evaluateAST(ast.left, valuation) || evaluateAST(ast.right, valuation);
    case 'IFF':
      return evaluateAST(ast.left, valuation) === evaluateAST(ast.right, valuation);
    default:
      throw new Error(`Unknown AST node type: ${ast.type}`);
  }
}

/**
 * Extracts unique variable names from an AST.
 * @param {object} ast
 * @returns {string[]}
 */
export function extractVariables(ast) {
  const vars = new Set();
  function traverse(node) {
    if (!node) return;
    if (node.type === 'VAR') {
      vars.add(node.name);
    } else if (node.type === 'NOT') {
      traverse(node.child);
    } else if (node.left && node.right) {
      traverse(node.left);
      traverse(node.right);
    }
  }
  traverse(ast);
  return Array.from(vars).sort();
}

/**
 * Generates the complete 2^n truth table.
 * @param {object|string} formulaOrAst
 * @returns {{ variables: string[], rows: Array<{ assignments: Record<string, boolean>, result: boolean }> }}
 */
export function generateTruthTable(formulaOrAst) {
  const ast = typeof formulaOrAst === 'string' ? parseFormula(formulaOrAst) : formulaOrAst;
  const variables = extractVariables(ast);
  const n = variables.length;
  const totalRows = Math.pow(2, n);
  const rows = [];

  for (let i = 0; i < totalRows; i++) {
    const valuation = {};
    for (let j = 0; j < n; j++) {
      // (totalRows - 1 - i) ensures standard true/false order
      const bit = (i >> (n - 1 - j)) & 1;
      valuation[variables[j]] = bit === 1;
    }
    const result = evaluateAST(ast, valuation);
    rows.push({ assignments: valuation, result });
  }

  return { variables, rows };
}

/**
 * Converts AST to Negation Normal Form (NNF).
 * Eliminates IMPLIES and IFF, pushes negations to the leaves.
 */
export function toNNF(ast) {
  switch (ast.type) {
    case 'VAR':
      return { type: 'VAR', name: ast.name };
    case 'IMPLIES':
      // A -> B == ~A \/ B
      return toNNF({ type: 'OR', left: { type: 'NOT', child: ast.left }, right: ast.right });
    case 'IFF':
      // A <-> B == (A -> B) /\ (B -> A)
      return toNNF({
        type: 'AND',
        left: { type: 'IMPLIES', left: ast.left, right: ast.right },
        right: { type: 'IMPLIES', left: ast.right, right: ast.left }
      });
    case 'AND':
      return { type: 'AND', left: toNNF(ast.left), right: toNNF(ast.right) };
    case 'OR':
      return { type: 'OR', left: toNNF(ast.left), right: toNNF(ast.right) };
    case 'NOT': {
      const child = ast.child;
      if (child.type === 'NOT') {
        // ~~A == A
        return toNNF(child.child);
      }
      if (child.type === 'AND') {
        // ~(A /\ B) == ~A \/ ~B (De Morgan)
        return {
          type: 'OR',
          left: toNNF({ type: 'NOT', child: child.left }),
          right: toNNF({ type: 'NOT', child: child.right })
        };
      }
      if (child.type === 'OR') {
        // ~(A \/ B) == ~A /\ ~B (De Morgan)
        return {
          type: 'AND',
          left: toNNF({ type: 'NOT', child: child.left }),
          right: toNNF({ type: 'NOT', child: child.right })
        };
      }
      if (child.type === 'IMPLIES') {
        return toNNF({ type: 'NOT', child: toNNF(child) });
      }
      if (child.type === 'IFF') {
        return toNNF({ type: 'NOT', child: toNNF(child) });
      }
      return { type: 'NOT', child: { type: 'VAR', name: child.name } };
    }
    default:
      throw new Error(`Unhandled NNF node: ${ast.type}`);
  }
}

/**
 * Distributes OR over AND to produce Conjunctive Normal Form (CNF).
 */
function distributeOrOverAnd(left, right) {
  if (left.type === 'AND') {
    return {
      type: 'AND',
      left: distributeOrOverAnd(left.left, right),
      right: distributeOrOverAnd(left.right, right)
    };
  }
  if (right.type === 'AND') {
    return {
      type: 'AND',
      left: distributeOrOverAnd(left, right.left),
      right: distributeOrOverAnd(left, right.right)
    };
  }
  return { type: 'OR', left, right };
}

function cnfAST(ast) {
  const nnf = toNNF(ast);
  function convert(node) {
    if (node.type === 'VAR' || node.type === 'NOT') {
      return node;
    }
    if (node.type === 'AND') {
      return { type: 'AND', left: convert(node.left), right: convert(node.right) };
    }
    if (node.type === 'OR') {
      return distributeOrOverAnd(convert(node.left), convert(node.right));
    }
    return node;
  }
  return convert(nnf);
}

/**
 * Converts formula to set of clauses (arrays of literal strings).
 * e.g. [[ "depth_reached", "~knee_valgus" ], [ "torso_upright" ]]
 * @param {object|string} formulaOrAst
 * @returns {string[][]} Array of clauses
 */
export function toCNFClauses(formulaOrAst) {
  const ast = typeof formulaOrAst === 'string' ? parseFormula(formulaOrAst) : formulaOrAst;
  const cnf = cnfAST(ast);

  const clauses = [];
  function collectClauses(node) {
    if (node.type === 'AND') {
      collectClauses(node.left);
      collectClauses(node.right);
    } else {
      const literals = [];
      function collectLiterals(litNode) {
        if (litNode.type === 'OR') {
          collectLiterals(litNode.left);
          collectLiterals(litNode.right);
        } else if (litNode.type === 'NOT') {
          literals.push(`~${litNode.child.name}`);
        } else if (litNode.type === 'VAR') {
          literals.push(litNode.name);
        }
      }
      collectLiterals(node);
      clauses.push(Array.from(new Set(literals)));
    }
  }

  collectClauses(cnf);
  return clauses;
}

/**
 * DPLL (Davis-Putnam-Logemann-Loveland) SAT Solver.
 * Dependency-free, pure ES2022 algorithm with Unit Propagation, Pure Literal Elimination, and Backtracking.
 */
export class DPLLSolver {
  /**
   * Solves a set of CNF clauses.
   * @param {string[][]} clauses - Array of clauses
   * @param {Record<string, boolean>} [assignment={}]
   * @returns {{ satisfiable: boolean, model: Record<string, boolean> | null }}
   */
  static solve(clauses, assignment = {}) {
    let currentClauses = clauses.map((c) => [...c]);
    const currentAssignment = { ...assignment };

    // 1. Unit Propagation
    let unitFound = true;
    while (unitFound) {
      unitFound = false;
      for (const clause of currentClauses) {
        if (clause.length === 1) {
          const lit = clause[0];
          const varName = lit.startsWith('~') ? lit.slice(1) : lit;
          const val = !lit.startsWith('~');

          if (varName in currentAssignment && currentAssignment[varName] !== val) {
            return { satisfiable: false, model: null }; // Contradiction
          }

          currentAssignment[varName] = val;
          currentClauses = DPLLSolver.simplify(currentClauses, lit);
          unitFound = true;
          break;
        }
      }
    }

    // Check base conditions after unit propagation
    if (currentClauses.length === 0) {
      return { satisfiable: true, model: currentAssignment };
    }
    if (currentClauses.some((c) => c.length === 0)) {
      return { satisfiable: false, model: null };
    }

    // 2. Pure Literal Elimination
    const litCounts = {};
    for (const clause of currentClauses) {
      for (const lit of clause) {
        litCounts[lit] = (litCounts[lit] || 0) + 1;
      }
    }

    for (const lit in litCounts) {
      const negation = lit.startsWith('~') ? lit.slice(1) : `~${lit}`;
      if (!litCounts[negation]) {
        // Pure literal found
        const varName = lit.startsWith('~') ? lit.slice(1) : lit;
        const val = !lit.startsWith('~');
        currentAssignment[varName] = val;
        currentClauses = DPLLSolver.simplify(currentClauses, lit);
      }
    }

    if (currentClauses.length === 0) {
      return { satisfiable: true, model: currentAssignment };
    }
    if (currentClauses.some((c) => c.length === 0)) {
      return { satisfiable: false, model: null };
    }

    // 3. Choose branching variable (heuristic: first unassigned variable)
    let branchVar = null;
    for (const clause of currentClauses) {
      for (const lit of clause) {
        const v = lit.startsWith('~') ? lit.slice(1) : lit;
        if (!(v in currentAssignment)) {
          branchVar = v;
          break;
        }
      }
      if (branchVar) break;
    }

    if (!branchVar) {
      return { satisfiable: true, model: currentAssignment };
    }

    // Branch 1: Try branchVar = true
    const trueBranch = DPLLSolver.solve(
      [...currentClauses, [branchVar]],
      { ...currentAssignment, [branchVar]: true }
    );
    if (trueBranch.satisfiable) {
      return trueBranch;
    }

    // Branch 2: Backtrack with branchVar = false
    return DPLLSolver.solve(
      [...currentClauses, [`~${branchVar}`]],
      { ...currentAssignment, [branchVar]: false }
    );
  }

  /**
   * Simplifies clause set when a literal is satisfied.
   * Removes clauses containing the literal; removes negated literal from clauses.
   */
  static simplify(clauses, literal) {
    const negation = literal.startsWith('~') ? literal.slice(1) : `~${literal}`;
    const simplified = [];

    for (const clause of clauses) {
      if (clause.includes(literal)) {
        // Clause is satisfied -> omit
        continue;
      }
      if (clause.includes(negation)) {
        // Negation is false -> remove it from clause
        const filtered = clause.filter((l) => l !== negation);
        simplified.push(filtered);
      } else {
        simplified.push(clause);
      }
    }

    return simplified;
  }
}

/**
 * Exercise Rule Set Validator:
 * Detects contradictory rules and redundant rules at configuration load time.
 */
export const ExerciseRuleValidator = {
  /**
   * Analyzes an array of propositional rule strings.
   * @param {string[]} rules
   * @returns {{ isConsistent: boolean, contradictions: string[], redundancies: string[] }}
   */
  analyzeRules(rules) {
    if (!rules || rules.length === 0) {
      return { isConsistent: true, contradictions: [], redundancies: [] };
    }

    const parsed = rules.map((r) => parseFormula(r));
    // Conjunction of all rules
    let combinedAST = parsed[0];
    for (let i = 1; i < parsed.length; i++) {
      combinedAST = { type: 'AND', left: combinedAST, right: parsed[i] };
    }

    const allClauses = toCNFClauses(combinedAST);
    const overallSAT = DPLLSolver.solve(allClauses);

    const contradictions = [];
    if (!overallSAT.satisfiable) {
      contradictions.push('The complete set of exercise form rules is unsatisfiable (contains a logical contradiction).');
    }

    // Check redundancy: For each rule Ri, is it entailed by the rest?
    // Ri is redundant iff (conjunction of others /\ ~Ri) is UNSAT.
    const redundancies = [];
    if (rules.length > 1 && overallSAT.satisfiable) {
      for (let i = 0; i < rules.length; i++) {
        const others = rules.filter((_, idx) => idx !== i);
        let othersAST = parseFormula(others[0]);
        for (let j = 1; j < others.length; j++) {
          othersAST = { type: 'AND', left: othersAST, right: parseFormula(others[j]) };
        }

        const negatedRi = { type: 'NOT', child: parsed[i] };
        const testAST = { type: 'AND', left: othersAST, right: negatedRi };
        const testClauses = toCNFClauses(testAST);
        const testSAT = DPLLSolver.solve(testClauses);

        if (!testSAT.satisfiable) {
          redundancies.push(`Rule "${rules[i]}" is logically redundant (already entailed by the other rules).`);
        }
      }
    }

    return {
      isConsistent: overallSAT.satisfiable,
      contradictions,
      redundancies
    };
  },

  /**
   * Diagnoses which clauses failed given real-time predicate measurements.
   * @param {string} formula
   * @param {Record<string, boolean>} valuations
   * @param {Record<string, string>} [cueMap={}] - Maps predicate name to human coaching cue
   * @returns {{ passed: boolean, failedPredicates: string[], cues: string[] }}
   */
  diagnoseFailure(formula, valuations, cueMap = {}) {
    const ast = parseFormula(formula);
    const passed = evaluateAST(ast, valuations);
    if (passed) {
      return { passed: true, failedPredicates: [], cues: [] };
    }

    const clauses = toCNFClauses(ast);
    const failedPreds = new Set();

    for (const clause of clauses) {
      let clauseSatisfied = false;
      for (const lit of clause) {
        const isNeg = lit.startsWith('~');
        const varName = isNeg ? lit.slice(1) : lit;
        const val = Boolean(valuations[varName]);
        const litValue = isNeg ? !val : val;
        if (litValue) {
          clauseSatisfied = true;
          break;
        }
      }

      if (!clauseSatisfied) {
        for (const lit of clause) {
          const varName = lit.startsWith('~') ? lit.slice(1) : lit;
          failedPreds.add(varName);
        }
      }
    }

    const failedPredicates = Array.from(failedPreds);
    const cues = failedPredicates.map((p) => cueMap[p] || `Form check failed: ${p}`);

    return {
      passed: false,
      failedPredicates,
      cues
    };
  }
};

export const PropositionalParser = {
  tokenize,
  parse: parseFormula
};

export const TruthTableGenerator = {
  generate: generateTruthTable
};

export const CNFConverter = {
  toNNF,
  toCNF: (ast) => toNNF(ast),
  toClauseSet: (ast) => toCNFClauses(ast)
};

export const RuleSetAnalyzer = ExerciseRuleValidator;
