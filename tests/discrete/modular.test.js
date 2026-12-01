import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { ModularArithmetic } from '../../src/core/discrete/modular.js';

describe('Discrete Modular Module: GCD, Bézout Identity & Modular Inverse', () => {
  it('computes GCD via Euclidean algorithm', () => {
    expect(ModularArithmetic.gcd(48, 18)).toBe(6);
    expect(ModularArithmetic.gcd(101, 10)).toBe(1);
    expect(ModularArithmetic.gcd(54, 24)).toBe(6);
  });

  it('computes Bézout coefficients a*x + b*y = gcd(a, b)', () => {
    const { gcd, x, y } = ModularArithmetic.extendedGcd(48, 18);
    expect(gcd).toBe(6);
    expect(48 * x + 18 * y).toBe(6);
  });

  it('computes modular inverse a^-1 mod m', () => {
    // 3 * x = 1 (mod 7) => 3 * 5 = 15 = 1 (mod 7) => x = 5
    expect(ModularArithmetic.modInverse(3, 7)).toBe(5);

    // No modular inverse if not coprime: gcd(6, 9) = 3 != 1
    expect(ModularArithmetic.modInverse(6, 9)).toBeNull();
  });

  it('computes modular exponentiation (base^exp) mod m', () => {
    // 2^10 = 1024 = 4 (mod 10)
    expect(ModularArithmetic.modPow(2, 10, 10)).toBe(4);
    // 7^256 mod 13
    expect(ModularArithmetic.modPow(7, 256, 13)).toBe(9);
  });

  it('property test: Bézout identity always holds: a*x + b*y == gcd(a, b)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 1, max: 1000 }),
        (a, b) => {
          const { gcd, x, y } = ModularArithmetic.extendedGcd(a, b);
          return a * x + b * y === gcd && gcd === ModularArithmetic.gcd(a, b);
        }
      )
    );
  });
});

describe('Discrete Modular Module: Periodisation Cycles (mod 4) & Weekly Rotations (mod 7)', () => {
  it('computes 4-week mesocycle blocks with deload on week 4', () => {
    // Week 1: Accumulation (1.0x)
    const w1 = ModularArithmetic.getPeriodisationWeek(1, 100);
    expect(w1.phase).toBe('Accumulation');
    expect(w1.targetVolume).toBe(100);
    expect(w1.isDeload).toBe(false);

    // Week 2: Intensification (1.05x)
    const w2 = ModularArithmetic.getPeriodisationWeek(2, 100);
    expect(w2.phase).toBe('Intensification');
    expect(w2.targetVolume).toBe(105);

    // Week 3: Peak (1.1x)
    const w3 = ModularArithmetic.getPeriodisationWeek(3, 100);
    expect(w3.phase).toBe('Peak');
    expect(w3.targetVolume).toBe(110);

    // Week 4: Deload (0.6x)
    const w4 = ModularArithmetic.getPeriodisationWeek(4, 100);
    expect(w4.phase).toBe('Deload');
    expect(w4.targetVolume).toBe(60);
    expect(w4.isDeload).toBe(true);

    // Week 5: Next cycle Accumulation
    const w5 = ModularArithmetic.getPeriodisationWeek(5, 100);
    expect(w5.cycleWeek).toBe(1);
    expect(w5.phase).toBe('Accumulation');
  });

  it('computes calendar day rotation mod 7', () => {
    // Start Monday (1), +2 days -> Wednesday (3)
    const wed = ModularArithmetic.getRotatedDay(2, 1);
    expect(wed.dayIndex).toBe(3);
    expect(wed.dayName).toBe('Wednesday');

    // Start Friday (5), +3 days -> Monday (1)
    const mon = ModularArithmetic.getRotatedDay(3, 5);
    expect(mon.dayIndex).toBe(1);
    expect(mon.dayName).toBe('Monday');
  });

  it('generates cyclic group (Zn, +n) Cayley addition table', () => {
    const { elements, table } = ModularArithmetic.generateZnCayleyTable(4);
    expect(elements).toEqual([0, 1, 2, 3]);
    expect(table[1][2]).toBe(3);
    expect(table[2][3]).toBe(1); // (2 + 3) mod 4 = 1
    expect(table[3][3]).toBe(2); // (3 + 3) mod 4 = 2
  });
});
