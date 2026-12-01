import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  tokenize,
  parseFormula,
  evaluateAST,
  generateTruthTable,
  toCNFClauses,
  DPLLSolver,
  ExerciseRuleValidator
} from '../../src/core/discrete/logic.js';

describe('Discrete Logic Module: Lexer, Parser & Evaluator', () => {
  it('parses complex boolean formulas with operator precedence', () => {
    const formula = '(depth_reached AND !knee_valgus) OR torso_upright';
    const ast = parseFormula(formula);

    expect(ast.type).toBe('OR');
    expect(ast.left.type).toBe('AND');
    expect(ast.left.left.type).toBe('VAR');
    expect(ast.left.left.name).toBe('depth_reached');
    expect(ast.left.right.type).toBe('NOT');
    expect(ast.left.right.child.name).toBe('knee_valgus');
    expect(ast.right.type).toBe('VAR');
    expect(ast.right.name).toBe('torso_upright');
  });

  it('correctly evaluates AST under boolean valuations', () => {
    const ast = parseFormula('p AND (q OR !r)');
    expect(evaluateAST(ast, { p: true, q: true, r: false })).toBe(true);
    expect(evaluateAST(ast, { p: false, q: true, r: false })).toBe(false);
    expect(evaluateAST(ast, { p: true, q: false, r: true })).toBe(false);
    expect(evaluateAST(ast, { p: true, q: false, r: false })).toBe(true);
  });

  it('generates complete 2^n truth table rows', () => {
    const tt = generateTruthTable('p -> q');
    expect(tt.variables).toEqual(['p', 'q']);
    expect(tt.rows.length).toBe(4);

    // p -> q is false ONLY when p=true, q=false
    const falseRow = tt.rows.find((r) => r.assignments.p === true && r.assignments.q === false);
    expect(falseRow.result).toBe(false);

    const trueRows = tt.rows.filter((r) => r.result === true);
    expect(trueRows.length).toBe(3);
  });
});

describe('Discrete Logic Module: CNF Converter & DPLL SAT Solver', () => {
  it('converts implication and De Morgan formulas to CNF clauses', () => {
    const clauses = toCNFClauses('!(p AND q)');
    // !(p /\ q) == ~p \/ ~q -> single clause: [ "~p", "~q" ]
    expect(clauses.length).toBe(1);
    expect(clauses[0]).toContain('~p');
    expect(clauses[0]).toContain('~q');
  });

  it('DPLL solver satisfies consistent clause sets with valid model', () => {
    // (p \/ q) /\ (~p \/ q) /\ (p \/ ~q) -> should satisfy with p=true, q=true
    const clauses = [
      ['p', 'q'],
      ['~p', 'q'],
      ['p', '~q']
    ];
    const res = DPLLSolver.solve(clauses);
    expect(res.satisfiable).toBe(true);
    expect(res.model.p).toBe(true);
    expect(res.model.q).toBe(true);
  });

  it('DPLL solver detects contradictory clause sets as UNSAT', () => {
    // p /\ ~p
    const clauses = [['p'], ['~p']];
    const res = DPLLSolver.solve(clauses);
    expect(res.satisfiable).toBe(false);
    expect(res.model).toBeNull();
  });

  it('property test: DPLL SAT solver agrees with truth table brute force on generated formulas', () => {
    // Generates random simple boolean expressions over 3 variables (p, q, r)
    const varArb = fc.constantFrom('p', 'q', 'r');
    const formulaArb = fc.letrec((tie) => ({
      atom: varArb.map((v) => v),
      not: varArb.map((v) => `!${v}`),
      clause: fc.tuple(tie('atom'), tie('atom')).map(([a, b]) => `(${a} OR ${b})`),
      formula: fc.tuple(tie('clause'), tie('clause')).map(([c1, c2]) => `${c1} AND ${c2}`)
    })).formula;

    fc.assert(
      fc.property(formulaArb, (formulaStr) => {
        const ast = parseFormula(formulaStr);
        const tt = generateTruthTable(ast);
        const bruteForceSAT = tt.rows.some((r) => r.result === true);

        const clauses = toCNFClauses(ast);
        const dpllRes = DPLLSolver.solve(clauses);

        return bruteForceSAT === dpllRes.satisfiable;
      }),
      { numRuns: 50 }
    );
  });
});

describe('Discrete Logic Module: Exercise Rule Set Consistency & Failure Diagnostics', () => {
  it('detects contradictory exercise rules at load time', () => {
    const badRules = [
      'depth_reached AND knee_valgus',
      '!knee_valgus',
      'depth_reached'
    ];
    const analysis = ExerciseRuleValidator.analyzeRules(badRules);
    expect(analysis.isConsistent).toBe(false);
    expect(analysis.contradictions.length).toBeGreaterThan(0);
  });

  it('detects redundant rules entailed by other rules', () => {
    const rulesWithRedundancy = [
      'depth_reached AND torso_upright',
      'depth_reached' // Redundant: already required by rule 1
    ];
    const analysis = ExerciseRuleValidator.analyzeRules(rulesWithRedundancy);
    expect(analysis.isConsistent).toBe(true);
    expect(analysis.redundancies.length).toBeGreaterThan(0);
  });

  it('diagnoses failed clauses on a bad rep and outputs cues', () => {
    const formula = 'depth_reached AND NOT knee_valgus AND torso_upright';
    const cueMap = {
      knee_valgus: 'Push your knees outward over your toes.',
      depth_reached: 'Descend until your thighs are parallel to the floor.',
      torso_upright: 'Keep your chest elevated and back straight.'
    };

    const diagnostics = ExerciseRuleValidator.diagnoseFailure(
      formula,
      { depth_reached: true, knee_valgus: false, torso_upright: false }, // torso failed
      cueMap
    );

    expect(diagnostics.passed).toBe(false);
    expect(diagnostics.failedPredicates).toContain('torso_upright');
    expect(diagnostics.cues).toContain('Keep your chest elevated and back straight.');
  });
});
