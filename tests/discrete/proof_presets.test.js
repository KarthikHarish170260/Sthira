import { describe, it, expect } from 'vitest';
import { 
  BoundedModelChecker, 
  SYSTEM_INVARIANTS, 
  PROOF_PRESETS 
} from '../../src/core/discrete/proofs.js';
import { SchmittTriggerQuantizer } from '../../src/core/discrete/automata.js';

describe('Proof Lab Presets & Invariant Verification Suite', () => {
  it('exposes Invariant 3 (HYSTERESIS_STABILITY) with complete mathematical induction structure', () => {
    const inv3 = SYSTEM_INVARIANTS.HYSTERESIS_STABILITY;
    expect(inv3).toBeDefined();
    expect(inv3.title).toContain('Invariant 3');
    expect(inv3.proof.basis).toBeDefined();
    expect(inv3.proof.inductiveHypothesis).toBeDefined();
    expect(inv3.proof.inductiveStep).toBeDefined();

    const trigger = new SchmittTriggerQuantizer({ lowThreshold: 70, highThreshold: 110 });
    // In deadband [71, 109], symbol remains unchanged
    expect(inv3.evaluator(trigger, 'INFLECTION', 'INFLECTION', 85)).toBe(true);
    expect(inv3.evaluator(trigger, 'INFLECTION', 'EXTENSION', 85)).toBe(false);
  });

  it('proves CLEAN_SQUAT conforms to Invariant 1 (BOTTOM_REQUIRED) up to depth 4', () => {
    const checker = new BoundedModelChecker(PROOF_PRESETS.CLEAN_SQUAT);
    const res = checker.verify('BOTTOM_REQUIRED', 4);
    expect(res.verified).toBe(true);
    expect(res.counterexample).toBeNull();
    expect(res.stringsEvaluated).toBe(341);
  });

  it('proves CLEAN_SQUAT conforms to Invariant 2 (INVALID_REP_RESET) up to depth 4', () => {
    const checker = new BoundedModelChecker(PROOF_PRESETS.CLEAN_SQUAT);
    const res = checker.verify('INVALID_REP_RESET', 4);
    expect(res.verified).toBe(true);
    expect(res.counterexample).toBeNull();
  });

  it('detects violation in FLAWED_SQUAT_NO_BOTTOM and outputs minimal counterexample', () => {
    const checker = new BoundedModelChecker(PROOF_PRESETS.FLAWED_SQUAT_NO_BOTTOM);
    const res = checker.verify('BOTTOM_REQUIRED', 3);
    expect(res.verified).toBe(false);
    expect(res.counterexample).not.toBeNull();
    expect(res.failureReason).toContain('without visiting BOTTOM');
  });

  it('detects violation in FLAWED_TRAP_BYPASS and outputs minimal counterexample', () => {
    const checker = new BoundedModelChecker(PROOF_PRESETS.FLAWED_TRAP_BYPASS);
    const res = checker.verify('INVALID_REP_RESET', 3);
    expect(res.verified).toBe(false);
    expect(res.counterexample).not.toBeNull();
    expect(res.failureReason).toContain('INVALID_REP transitioned');
  });

  it('proves CLEAN_CURL conforms to Invariants 1 and 2 up to depth 4', () => {
    const checker = new BoundedModelChecker(PROOF_PRESETS.CLEAN_CURL);
    const res1 = checker.verify('BOTTOM_REQUIRED', 4);
    expect(res1.verified).toBe(true);
    expect(res1.counterexample).toBeNull();

    const res2 = checker.verify('INVALID_REP_RESET', 4);
    expect(res2.verified).toBe(true);
    expect(res2.counterexample).toBeNull();
  });
});