import { describe, it, expect } from 'vitest';
import { BoundedModelChecker, SYSTEM_INVARIANTS } from '../../src/core/discrete/proofs.js';

describe('Discrete Proofs Module: Mathematical Induction & Automated Bounded Model Checking', () => {
  const squatDFA = {
    states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
    alphabet: ['EXTENDED', 'MOVING', 'INFLECTION', 'INVALID'],
    initialState: 'STANDING',
    acceptingStates: ['STANDING'],
    transitions: {
      STANDING: { MOVING: 'DESCENDING', EXTENDED: 'STANDING', INFLECTION: 'BOTTOM', INVALID: 'INVALID_REP' },
      DESCENDING: { INFLECTION: 'BOTTOM', MOVING: 'DESCENDING', EXTENDED: 'INVALID_REP', INVALID: 'INVALID_REP' },
      BOTTOM: { MOVING: 'ASCENDING', INFLECTION: 'BOTTOM', EXTENDED: 'STANDING', INVALID: 'INVALID_REP' },
      ASCENDING: { EXTENDED: 'STANDING', MOVING: 'ASCENDING', INFLECTION: 'BOTTOM', INVALID: 'INVALID_REP' },
      INVALID_REP: { EXTENDED: 'STANDING', MOVING: 'INVALID_REP', INFLECTION: 'INVALID_REP', INVALID: 'INVALID_REP' }
    },
    outputs: {
      ASCENDING: { EXTENDED: 'rep_increment' }
    },
    deadState: 'INVALID_REP'
  };

  it('exposes formal written induction proof structures for system invariants', () => {
    const inv1 = SYSTEM_INVARIANTS.BOTTOM_REQUIRED;
    expect(inv1.proof.basis).toBeDefined();
    expect(inv1.proof.inductiveHypothesis).toBeDefined();
    expect(inv1.proof.inductiveStep).toBeDefined();

    const inv2 = SYSTEM_INVARIANTS.INVALID_REP_RESET;
    expect(inv2.proof.basis).toBeDefined();
    expect(inv2.proof.inductiveStep).toBeDefined();
  });

  it('exhaustively verifies Invariant 1 (BOTTOM_REQUIRED) over all Sigma^<=4 input strings', () => {
    const checker = new BoundedModelChecker(squatDFA);
    // Alphabet has 4 symbols. Total strings up to length 4: 1 + 4 + 16 + 64 + 256 = 341 strings
    const res = checker.verify('BOTTOM_REQUIRED', 4);

    expect(res.verified).toBe(true);
    expect(res.stringsEvaluated).toBe(341);
    expect(res.counterexample).toBeNull();
  });

  it('exhaustively verifies Invariant 2 (INVALID_REP_RESET) over all Sigma^<=4 input strings', () => {
    const checker = new BoundedModelChecker(squatDFA);
    const res = checker.verify('INVALID_REP_RESET', 4);

    expect(res.verified).toBe(true);
    expect(res.counterexample).toBeNull();
  });

  it('detects invariant violation and generates minimal counterexample trace on flawed DFA', () => {
    // Flawed automaton: allows DESCENDING directly to emit rep_increment without reaching BOTTOM!
    const flawedDFA = {
      ...squatDFA,
      outputs: {
        DESCENDING: { EXTENDED: 'rep_increment' }, // Flaw!
        ASCENDING: { EXTENDED: 'rep_increment' }
      }
    };

    const checker = new BoundedModelChecker(flawedDFA);
    const res = checker.verify('BOTTOM_REQUIRED', 3);

    expect(res.verified).toBe(false);
    expect(res.counterexample).toBeDefined();
    // Counterexample should show descent then extension without inflection
    expect(res.failureReason).toContain('Rep incremented at step');
  });
});
