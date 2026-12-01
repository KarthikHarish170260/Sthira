import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { Recurrences } from '../../src/core/discrete/recurrences.js';

describe('Discrete Recurrences Module: Characteristic Equation & Progressive Overload', () => {
  it('solves Fibonacci recurrence a_n = a_{n-1} + a_{n-2} with distinct roots', () => {
    // c1 = 1, c2 = 1, a0 = 0, a1 = 1
    const fib = Recurrences.solveSecondOrderHomogeneous(1, 1, 0, 1);
    expect(fib.roots.isRepeated).toBe(false);
    expect(fib.roots.isComplex).toBe(false);

    // a5 = 5, a6 = 8, a7 = 13
    expect(Math.round(fib.closedForm(5))).toBe(5);
    expect(Math.round(fib.closedForm(6))).toBe(8);
    expect(Math.round(fib.closedForm(7))).toBe(13);
  });

  it('solves recurrence with repeated root a_n = 4*a_{n-1} - 4*a_{n-2}', () => {
    // r^2 - 4r + 4 = 0 => (r - 2)^2 = 0 => r = 2
    // a0 = 1, a1 = 4 => a_n = (1 + n) * 2^n
    const rep = Recurrences.solveSecondOrderHomogeneous(4, -4, 1, 4);
    expect(rep.roots.isRepeated).toBe(true);
    expect(rep.roots.r1).toBe(2);

    expect(Math.round(rep.closedForm(0))).toBe(1);
    expect(Math.round(rep.closedForm(1))).toBe(4);
    expect(Math.round(rep.closedForm(2))).toBe(12); // (1 + 2) * 4 = 12
    expect(Math.round(rep.closedForm(3))).toBe(32); // (1 + 3) * 8 = 32
  });

  it('solves recurrence with complex conjugate roots: r^2 - 2r + 2 = 0', () => {
    // c1 = 2, c2 = -2 => r^2 - 2r + 2 = 0 => (r - 1)^2 + 1 = 0 => r = 1 +/- i
    const comp = Recurrences.solveSecondOrderHomogeneous(2, -2, 1, 2);
    expect(comp.roots.isComplex).toBe(true);
    expect(comp.roots.r1).toBe(1); // Real part
    expect(comp.roots.r2).toBe(1); // Imag part
    expect(comp.closedForm(0)).toBeCloseTo(1, 4);
    expect(comp.closedForm(1)).toBeCloseTo(2, 4);
  });

  it('solves affine recurrence with c = 1 (linear accumulation)', () => {
    const affineLin = Recurrences.solveAffineOverload(1.0, 5, 50);
    expect(affineLin.closedForm(0)).toBe(50);
    expect(affineLin.closedForm(3)).toBe(65);
  });

  it('asserts closed-form equals iterative unrolling within epsilon', () => {
    // c1 = 1.5, c2 = -0.5, a0 = 20, a1 = 30
    const check = Recurrences.verifyClosedFormEquality(1.5, -0.5, 20, 30, 15, 1e-6);
    expect(check.verified).toBe(true);
    expect(check.maxError).toBeLessThan(1e-6);
  });

  it('property test: closed-form solution equals iterative computation across random horizons', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 20 }),
        (horizon) => {
          // c1 = 1, c2 = 2 (r^2 - r - 2 = (r - 2)(r + 1) = 0)
          const sol = Recurrences.solveSecondOrderHomogeneous(1, 2, 2, 5);
          const closed = sol.closedForm(horizon);
          const iter = Recurrences.iterateSecondOrder(1, 2, 2, 5, horizon)[horizon];
          return Math.abs(closed - iter) < 1e-5;
        }
      )
    );
  });
});

describe('Discrete Recurrences Module: Banister Fatigue/Fitness & DP Rep Counter', () => {
  it('simulates Banister impulse-response fatigue and fitness trajectory', () => {
    // 7 days of training doses: [100, 0, 100, 0, 100, 0, 0]
    const doses = [100, 0, 100, 0, 100, 0, 0];
    const trajectory = Recurrences.simulateBanisterModel(doses);

    expect(trajectory.length).toBe(7);
    expect(trajectory[0].fitness).toBeGreaterThan(0);
    expect(trajectory[0].fatigue).toBeGreaterThan(trajectory[0].fitness); // Fatigue rises faster than fitness initially
    // Day 7 (after 2 rest days), fatigue drops faster than fitness
    const day6 = trajectory[5];
    const day7 = trajectory[6];
    expect(day7.fatigue).toBeLessThan(day6.fatigue);
  });

  it('counts valid rep execution paths via dynamic programming table unrolling', () => {
    const simpleDFA = {
      states: ['S0', 'S1', 'S2'],
      alphabet: ['down', 'up'],
      initialState: 'S0',
      acceptingStates: ['S2'],
      transitions: {
        S0: { down: 'S1', up: 'S0' },
        S1: { up: 'S2', down: 'S1' },
        S2: { down: 'S1', up: 'S2' }
      }
    };

    // Length 2 paths from S0 to S2: only ['down', 'up'] -> exactly 1
    const count2 = Recurrences.countValidRepSequences(2, simpleDFA);
    expect(count2).toBe(1);

    // Length 3: ['up', 'down', 'up'], ['down', 'down', 'up'], or ['down', 'up', 'up'] -> exactly 3
    const count3 = Recurrences.countValidRepSequences(3, simpleDFA);
    expect(count3).toBe(3);
  });
});
