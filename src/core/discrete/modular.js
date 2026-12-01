/**
 * @file modular.js
 * @description Modular Arithmetic Engine for Periodisation and Schedule Rotations.
 * Implements 4-week mesocycle blocks with deloads (mod 4), weekly rotation (mod 7),
 * Euclidean algorithm, Bézout's identity, modular inverse, and Z_n cyclic group tables.
 */

export const ModularArithmetic = {
  /**
   * Euclidean Algorithm for Greatest Common Divisor (GCD).
   * gcd(a, b) = gcd(b, a mod b).
   * @param {number} a
   * @param {number} b
   * @returns {number}
   */
  gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const temp = y;
      y = x % y;
      x = temp;
    }
    return x;
  },

  /**
   * Extended Euclidean Algorithm.
   * Computes integers x, y such that a * x + b * y = gcd(a, b) (Bézout's identity).
   * @param {number} a
   * @param {number} b
   * @returns {{ gcd: number, x: number, y: number }}
   */
  extendedGcd(a, b) {
    let oldR = Math.round(a), r = Math.round(b);
    let oldS = 1, s = 0;
    let oldT = 0, t = 1;

    while (r !== 0) {
      const quotient = Math.floor(oldR / r);
      let temp = oldR - quotient * r;
      oldR = r;
      r = temp;

      temp = oldS - quotient * s;
      oldS = s;
      s = temp;

      temp = oldT - quotient * t;
      oldT = t;
      t = temp;
    }

    return { gcd: oldR, x: oldS, y: oldT };
  },

  /**
   * Modular Inverse: computes x such that (a * x) = 1 (mod m).
   * Exists if and only if gcd(a, m) = 1.
   * @param {number} a
   * @param {number} m
   * @returns {number|null} Modular inverse in range [0, m - 1], or null if coprime condition fails
   */
  modInverse(a, m) {
    const { gcd, x } = this.extendedGcd(a, m);
    if (gcd !== 1) return null;
    return ((x % m) + m) % m;
  },

  /**
   * Modular Exponentiation: (base^exp) mod m.
   * Efficient O(log exp) repeated squaring.
   * @param {number} base
   * @param {number} exp
   * @param {number} m
   * @returns {number}
   */
  modPow(base, exp, m) {
    if (m === 1) return 0;
    let res = 1;
    let b = base % m;
    let e = exp;

    while (e > 0) {
      if (e % 2 === 1) {
        res = (res * b) % m;
      }
      e = Math.floor(e / 2);
      b = (b * b) % m;
    }

    return res;
  },

  /**
   * Periodisation Mesocycle Block Calculator.
   * Classical 4-week block periodisation:
   * w mod 4 == 0: Accumulation (1.0x volume load)
   * w mod 4 == 1: Intensification (1.05x volume load)
   * w mod 4 == 2: Peak / Overreaching (1.10x volume load)
   * w mod 4 == 3: Deload / Active Recovery (0.60x volume load)
   *
   * @param {number} weekNumber - 1-based training week
   * @param {number} [baseVolume=100]
   * @returns {{
   *   week: number,
   *   cycleWeek: number,
   *   phase: 'Accumulation' | 'Intensification' | 'Peak' | 'Deload',
   *   volumeMultiplier: number,
   *   targetVolume: number,
   *   isDeload: boolean
   * }}
   */
  getPeriodisationWeek(weekNumber, baseVolume = 100) {
    const zeroBased = Math.max(0, weekNumber - 1);
    const cycleWeek = (zeroBased % 4) + 1; // 1, 2, 3, 4

    let phase = 'Accumulation';
    let volumeMultiplier = 1.0;
    let isDeload = false;

    switch (cycleWeek) {
      case 1:
        phase = 'Accumulation';
        volumeMultiplier = 1.0;
        break;
      case 2:
        phase = 'Intensification';
        volumeMultiplier = 1.05;
        break;
      case 3:
        phase = 'Peak';
        volumeMultiplier = 1.1;
        break;
      case 4:
        phase = 'Deload';
        volumeMultiplier = 0.6;
        isDeload = true;
        break;
    }

    return {
      week: weekNumber,
      cycleWeek,
      phase,
      volumeMultiplier,
      targetVolume: Math.round(baseVolume * volumeMultiplier),
      isDeload
    };
  },

  /**
   * Weekly Day Rotation Calculator (mod 7).
   * Maps training session offsets to calendar days.
   * @param {number} dayOffset
   * @param {number} startDay - 0 = Sunday, 1 = Monday, ..., 6 = Saturday
   * @returns {{ dayIndex: number, dayName: string }}
   */
  getRotatedDay(dayOffset, startDay = 1) {
    const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIndex = ((startDay + dayOffset) % 7 + 7) % 7;
    return {
      dayIndex,
      dayName: DAY_NAMES[dayIndex]
    };
  },

  /**
   * Cyclic Group (Z_n, +_n) Cayley Table Generator.
   * Generates addition table mod n for visual rotation analysis.
   * @param {number} n - Modulus
   * @returns {{ elements: number[], table: number[][] }}
   */
  generateZnCayleyTable(n) {
    const elements = Array.from({ length: n }, (_, i) => i);
    const table = Array.from({ length: n }, () => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        table[i][j] = (i + j) % n;
      }
    }

    return { elements, table };
  }
};

// Extended Euclidean alias with step telemetry
ModularArithmetic.extendedEuclidean = function (a, b) {
  const steps = [];
  let r0 = Math.abs(Math.round(a)), r1 = Math.abs(Math.round(b));
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    const r = r0 % r1;
    steps.push({ a: r0, b: r1, q, r });
    r0 = r1;
    r1 = r;
  }
  const ext = ModularArithmetic.extendedGcd(a, b);
  return {
    gcd: ext.gcd,
    x: ext.x,
    y: ext.y,
    steps
  };
};

export const PeriodisationCycle = {
  getWeekInfo: (weekNumber, baseVolume = 100) => {
    const res = ModularArithmetic.getPeriodisationWeek(weekNumber, baseVolume);
    return {
      week: res.week,
      blockWeek: res.cycleWeek,
      isDeload: res.isDeload,
      intensityFactor: res.isDeload ? 0.6 : 0.75 + (res.cycleWeek * 0.05),
      volumeFactor: res.volumeMultiplier,
      phaseName: res.phase
    };
  }
};

export const WeeklyRotation = {
  getDaySession: (dayOffset, startDay = 1) => ModularArithmetic.getRotatedDay(dayOffset, startDay)
};

export const CyclicGroup = {
  additionTable: (n) => {
    const res = ModularArithmetic.generateZnCayleyTable(n);
    const generators = [];
    for (let i = 1; i < n; i++) {
      if (ModularArithmetic.gcd(i, n) === 1) generators.push(i);
    }
    return {
      elements: res.elements,
      table: res.table,
      generators,
      identity: 0
    };
  }
};
