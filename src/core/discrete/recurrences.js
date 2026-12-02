/**
 * @file recurrences.js
 * @description Recurrence Relations and Discrete Dynamics Engine.
 * Solves progressive overload and fatigue/recovery models via characteristic equation,
 * derives closed-form formulas, verifies against iterative computation within epsilon,
 * implements Banister impulse-response models, and DP rep-sequence counters.
 */

export const Recurrences = {
  /**
   * Solves second-order linear homogeneous recurrence:
   * a_n = c1 * a_{n-1} + c2 * a_{n-2}
   * Characteristic Equation: r^2 - c1 * r - c2 = 0.
   *
   * @param {number} c1
   * @param {number} c2
   * @param {number} a0 - Initial condition a_0
   * @param {number} a1 - Initial condition a_1
   * @returns {{
   *   roots: { r1: number, r2: number, isRepeated: boolean, isComplex: boolean },
   *   constants: { C1: number, C2: number },
   *   closedForm: (n: number) => number,
   *   formulaString: string
   * }}
   */
  solveSecondOrderHomogeneous(c1, c2, a0, a1) {
    // Discriminant: Delta = c1^2 + 4 * c2
    const discriminant = c1 * c1 + 4 * c2;

    if (Math.abs(discriminant) < 1e-12) {
      // Case 1: Repeated Real Root r = c1 / 2
      const r = c1 / 2;
      // General form: a_n = (C1 + C2 * n) * r^n
      // n = 0: a_0 = C1
      const C1 = a0;
      // n = 1: a_1 = (C1 + C2) * r => C2 = a_1 / r - C1 (if r != 0)
      const C2 = Math.abs(r) > 1e-12 ? a1 / r - C1 : 0;

      const closedForm = (n) => (C1 + C2 * n) * Math.pow(r, n);
      const formulaString = `a_n = (${C1.toFixed(3)} + ${C2.toFixed(3)} * n) * (${r.toFixed(3)})^n`;

      return {
        roots: { r1: r, r2: r, isRepeated: true, isComplex: false },
        constants: { C1, C2 },
        closedForm,
        formulaString
      };
    } else if (discriminant > 0) {
      // Case 2: Distinct Real Roots
      const sqrtD = Math.sqrt(discriminant);
      const r1 = (c1 + sqrtD) / 2;
      const r2 = (c1 - sqrtD) / 2;

      // a_n = C1 * r1^n + C2 * r2^n
      // n = 0: C1 + C2 = a_0
      // n = 1: C1 * r1 + C2 * r2 = a_1
      // Linear system:
      // C1 = (a_1 - a_0 * r2) / (r1 - r2)
      // C2 = a_0 - C1
      const C1 = (a1 - a0 * r2) / (r1 - r2);
      const C2 = a0 - C1;

      const closedForm = (n) => C1 * Math.pow(r1, n) + C2 * Math.pow(r2, n);
      const formulaString = `a_n = ${C1.toFixed(3)} * (${r1.toFixed(3)})^n + ${C2.toFixed(3)} * (${r2.toFixed(3)})^n`;

      return {
        roots: { r1, r2, isRepeated: false, isComplex: false },
        constants: { C1, C2 },
        closedForm,
        formulaString
      };
    } else {
      // Case 3: Complex Conjugate Roots
      const realPart = c1 / 2;
      const imagPart = Math.sqrt(-discriminant) / 2;
      const modulus = Math.sqrt(realPart * realPart + imagPart * imagPart);
      const theta = Math.atan2(imagPart, realPart);

      // a_n = R^n * (C1 * cos(n * theta) + C2 * sin(n * theta))
      // n = 0: a_0 = C1
      const C1 = a0;
      // n = 1: a_1 = R * (C1 * cos(theta) + C2 * sin(theta))
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);
      const C2 = Math.abs(sinTheta) > 1e-12
        ? (a1 / modulus - C1 * cosTheta) / sinTheta
        : 0;

      const closedForm = (n) =>
        Math.pow(modulus, n) * (C1 * Math.cos(n * theta) + C2 * Math.sin(n * theta));
      const formulaString = `a_n = (${modulus.toFixed(3)})^n * (${C1.toFixed(3)} * cos(n * ${theta.toFixed(3)}) + ${C2.toFixed(3)} * sin(n * ${theta.toFixed(3)}))`;

      return {
        roots: { r1: realPart, r2: imagPart, isRepeated: false, isComplex: true },
        constants: { C1, C2 },
        closedForm,
        formulaString
      };
    }
  },

  /**
   * Solves first-order affine recurrence for progressive overload:
   * L_n = c * L_{n-1} + g
   * Closed form: L_n = L_0 * c^n + g * (c^n - 1) / (c - 1) for c != 1; L_0 + n * g for c == 1.
   *
   * @param {number} c - Multiplicative rate (e.g. 1.025 for 2.5% weekly overload)
   * @param {number} g - Constant volume increment (e.g. 2.5 kg)
   * @param {number} L0 - Baseline load
   * @returns {{ closedForm: (n: number) => number, formulaString: string }}
   */
  solveAffineOverload(c, g, L0) {
    if (Math.abs(c - 1) < 1e-12) {
      return {
        closedForm: (n) => L0 + n * g,
        formulaString: `L_n = ${L0} + ${g} * n`
      };
    }

    const closedForm = (n) =>
      L0 * Math.pow(c, n) + g * ((Math.pow(c, n) - 1) / (c - 1));

    return {
      closedForm,
      formulaString: `L_n = ${L0} * (${c})^n + ${g} * ((${c})^n - 1) / (${c - 1})`
    };
  },

  /**
   * Iterative unrolling of second-order recurrence.
   * @param {number} c1
   * @param {number} c2
   * @param {number} a0
   * @param {number} a1
   * @param {number} n
   * @returns {number[]} Array of terms [a0, a1, ..., an]
   */
  iterateSecondOrder(c1, c2, a0, a1, n) {
    if (n === 0) return [a0];
    if (n === 1) return [a0, a1];

    const terms = [a0, a1];
    for (let i = 2; i <= n; i++) {
      const next = c1 * terms[i - 1] + c2 * terms[i - 2];
      terms.push(next);
    }
    return terms;
  },

  /**
   * Verifies equality between closed-form and iterative solutions within epsilon.
   * @param {number} c1
   * @param {number} c2
   * @param {number} a0
   * @param {number} a1
   * @param {number} horizon
   * @param {number} [epsilon=1e-6]
   * @returns {{ verified: boolean, maxError: number, comparisons: Array<{ n: number, closed: number, iterative: number, diff: number }> }}
   */
  verifyClosedFormEquality(c1, c2, a0, a1, horizon = 20, epsilon = 1e-6) {
    const solution = this.solveSecondOrderHomogeneous(c1, c2, a0, a1);
    const iterative = this.iterateSecondOrder(c1, c2, a0, a1, horizon);

    const comparisons = [];
    let maxError = 0;
    let verified = true;

    for (let i = 0; i <= horizon; i++) {
      const closedVal = solution.closedForm(i);
      const iterVal = iterative[i];
      const diff = Math.abs(closedVal - iterVal);

      if (diff > maxError) maxError = diff;
      if (diff > epsilon) verified = false;

      comparisons.push({ n: i, closed: closedVal, iterative: iterVal, diff });
    }

    return {
      verified,
      maxError,
      comparisons
    };
  },

  /**
   * Banister Impulse-Response Fitness/Fatigue Discrete Recurrence Model.
   * Fitness_t = lambda_p * Fitness_{t-1} + k_p * Dose_t
   * Fatigue_t = lambda_f * Fatigue_{t-1} + k_f * Dose_t
   * Performance_t = Fitness_t - Fatigue_t
   *
   * @param {number[]} dailyDoses - Volume doses per day
   * @param {object} [params]
   * @param {number} [params.lambdaP=0.975] - Fitness decay (~45 days half-life)
   * @param {number} [params.lambdaF=0.88] - Fatigue decay (~15 days half-life)
   * @param {number} [params.kP=1.0] - Fitness gain factor
   * @param {number} [params.kF=2.0] - Fatigue gain factor
   * @returns {Array<{ day: number, dose: number, fitness: number, fatigue: number, preparedness: number }>}
   */
  simulateBanisterModel(
    dailyDoses,
    { lambdaP = 0.975, lambdaF = 0.88, kP = 1.0, kF = 2.0 } = {}
  ) {
    const trajectory = [];
    let fitness = 0;
    let fatigue = 0;

    for (let t = 0; t < dailyDoses.length; t++) {
      const dose = dailyDoses[t] || 0;
      fitness = lambdaP * fitness + kP * dose;
      fatigue = lambdaF * fatigue + kF * dose;
      const preparedness = fitness - fatigue;

      trajectory.push({
        day: t + 1,
        dose,
        fitness: Number(fitness.toFixed(2)),
        fatigue: Number(fatigue.toFixed(2)),
        preparedness: Number(preparedness.toFixed(2)),
        performance: Number(preparedness.toFixed(2))
      });
    }

    return trajectory;
  },

  /**
   * Time-constant parameterized Banister Impulse-Response model used by History & Analytics.
   * Converts continuous time constants (tauFitness, tauFatigue in days) to discrete
   * exponential decay rates lambda = exp(-1 / tau).
   *
   * @param {object} [config]
   * @param {number[]} [config.dailyTrainingDose=[]] - Training dose / rep volume per day
   * @param {number} [config.tauFitness=42] - Fitness decay time constant in days
   * @param {number} [config.tauFatigue=7] - Fatigue decay time constant in days
   * @param {number} [config.kFitness=1.0] - Fitness gain multiplier
   * @param {number} [config.kFatigue=2.0] - Fatigue gain multiplier
   * @returns {{
   *   days: Array<{ day: number, dose: number, fitness: number, fatigue: number, preparedness: number, performance: number }>,
   *   peakPerformanceDay: number,
   *   maxPerformance: number,
   *   currentFitness: number,
   *   currentFatigue: number,
   *   currentPerformance: number,
   *   overtrainingRisk: boolean
   * }}
   */
  banisterModel({
    dailyTrainingDose = [],
    tauFitness = 42,
    tauFatigue = 7,
    kFitness = 1.0,
    kFatigue = 2.0
  } = {}) {
    const doses = Array.isArray(dailyTrainingDose) ? dailyTrainingDose : [];
    const safeTauFitness = Math.max(1, Number(tauFitness) || 42);
    const safeTauFatigue = Math.max(1, Number(tauFatigue) || 7);

    const lambdaP = Math.exp(-1 / safeTauFitness);
    const lambdaF = Math.exp(-1 / safeTauFatigue);

    const days = this.simulateBanisterModel(doses, {
      lambdaP,
      lambdaF,
      kP: kFitness,
      kF: kFatigue
    });

    let peakPerformanceDay = 1;
    let maxPerformance = -Infinity;
    for (const pt of days) {
      if (pt.performance > maxPerformance) {
        maxPerformance = pt.performance;
        peakPerformanceDay = pt.day;
      }
    }
    if (days.length === 0) {
      maxPerformance = 0;
    }

    // Evaluate overload at the end of the active training window (mid-point if 14-day projection) or last day
    const todayIdx = days.length >= 14 ? 6 : Math.max(0, days.length - 1);
    const currentDay = days[todayIdx] || { fitness: 0, fatigue: 0, performance: 0 };
    const overtrainingRisk =
      currentDay.fitness > 0
        ? currentDay.fatigue >= 2.5 * currentDay.fitness
        : currentDay.fatigue > 0;

    return {
      days,
      peakPerformanceDay,
      maxPerformance: Number(maxPerformance.toFixed(2)),
      currentFitness: currentDay.fitness,
      currentFatigue: currentDay.fatigue,
      currentPerformance: currentDay.performance,
      overtrainingRisk
    };
  },

  /**
   * Dynamic Programming Valid Rep-Sequence Counter.
   * Counts the number of distinct transition paths of length N that complete
   * exactly R repetitions according to an automaton transition matrix.
   *
   * @param {number} n - Sequence length
   * @param {object} dfa
   * @returns {number} Count of valid execution paths
   */
  countValidRepSequences(n, dfa) {
    const states = dfa.states;
    const alphabet = dfa.alphabet;
    const numStates = states.length;

    // dp[len][stateIndex] = number of paths of length 'len' ending in 'stateIndex'
    let dp = Array(numStates).fill(0);
    const initialIndex = states.indexOf(dfa.initialState);
    if (initialIndex === -1) return 0;
    dp[initialIndex] = 1;

    for (let step = 0; step < n; step++) {
      const nextDp = Array(numStates).fill(0);
      for (let s = 0; s < numStates; s++) {
        if (dp[s] === 0) continue;
        const stateName = states[s];

        for (const sym of alphabet) {
          const nextStateName = dfa.transitions[stateName]?.[sym];
          if (nextStateName) {
            const nextIdx = states.indexOf(nextStateName);
            if (nextIdx !== -1) {
              nextDp[nextIdx] += dp[s];
            }
          }
        }
      }
      dp = nextDp;
    }

    // Return total paths ending in accepting states
    const acceptingIndices = (dfa.acceptingStates || []).map((s) => states.indexOf(s));
    let totalAccepted = 0;
    for (const idx of acceptingIndices) {
      if (idx !== -1) totalAccepted += dp[idx];
    }

    return totalAccepted;
  }
};

export const LinearRecurrenceSolver = {
  solveSecondOrder: (c1, c2, a0, a1) => {
    const res = Recurrences.solveSecondOrderHomogeneous(c1, c2, a0, a1);
    return {
      roots: [res.roots.r1, res.roots.r2],
      isRepeated: res.roots.isRepeated,
      isComplex: res.roots.isComplex,
      coefficients: [res.constants.C1, res.constants.C2],
      closedForm: res.closedForm,
      unroll: (n) => Recurrences.iterateSecondOrder(c1, c2, a0, a1, n),
      rootsDescription: res.roots.isRepeated ? 'Repeated Real Root' : res.roots.isComplex ? 'Complex Conjugate Roots' : 'Distinct Real Roots'
    };
  }
};

export const OverloadRecurrence = {
  solveAffine: (a, b, L0) => {
    const { closedForm } = Recurrences.solveAffineOverload(a, b, L0);
    return {
      closedForm,
      unroll: (n) => {
        const values = [L0];
        let curr = L0;
        for (let i = 1; i <= n; i++) {
          curr = a * curr + b;
          values.push(curr);
        }
        return values[n];
      }
    };
  }
};

export const BanisterImpulseResponse = {
  computeLoad: (day, tau1 = 42, tau2 = 7) => {
    const dailyDoses = Array.from({ length: day }, () => 10);
    const res = Recurrences.banisterModel({
      dailyTrainingDose: dailyDoses,
      tauFitness: tau1,
      tauFatigue: tau2
    });
    const lastDay = res.days[res.days.length - 1] || { fitness: 0, fatigue: 0, performance: 0 };
    return {
      fitness: lastDay.fitness,
      fatigue: lastDay.fatigue,
      performance: lastDay.performance
    };
  }
};

export const RepetitionSequenceCounter = {
  countValidSequences: (dfa, n) => Recurrences.countValidRepSequences(n, dfa)
};
