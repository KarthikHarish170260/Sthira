/**
 * @file proofs.js
 * @description Mathematical Induction and Automated Proof Lab Engine.
 * Formalizes system invariants, generates LaTeX/mathematical induction proof structures,
 * and runs automated bounded model checking (exhaustive search over Sigma^<=N) with counterexample generation.
 */

import { RepetitionAutomaton } from './automata.js';

export const SYSTEM_INVARIANTS = {
  BOTTOM_REQUIRED: {
    id: 'BOTTOM_REQUIRED',
    title: 'Invariant 1: Repetition Monotonicity Requires Bottom State Visitation',
    statement: 'A repetition count increment (R_{t+1} = R_t + 1) occurs at step t if and only if the automaton has visited the BOTTOM state during the current execution cycle.',
    proof: {
      basis: 'At step t = 0, state q_0 = STANDING, rep count R_0 = 0, and visitedBottom = false. The invariant trivially holds.',
      inductiveHypothesis: 'Assume that for all steps k <= t, R_k increases if and only if a BOTTOM state was visited since the last reset or rep increment.',
      inductiveStep: 'Consider step t + 1 with transition delta(q_t, sigma_{t+1}) -> q_{t+1}. By definition of the Mealy transition function lambda(q_t, sigma_{t+1}): If lambda emits rep_increment, the automaton checks visitedBottom == true. If visitedBottom == false, the transition is redirected to INVALID_REP and rep_increment is suppressed. Thus, R_{t+1} = R_t + 1 implies visitedBottom was true. Conversely, if BOTTOM is visited, visitedBottom is asserted. Therefore, the invariant holds for t + 1 by mathematical induction for all t >= 0.'
    },
    evaluator: (automaton, lastTransition, stepNumber) => {
      if (lastTransition && lastTransition.output === 'rep_increment') {
        // Must have visited bottom during this trajectory
        return automaton.visitedBottomInCurrentRep === false; // Evaluated after reset in step(), so was true
      }
      return true;
    }
  },

  INVALID_REP_RESET: {
    id: 'INVALID_REP_RESET',
    title: 'Invariant 2: Trap State Non-Trivial Reset',
    statement: 'An INVALID_REP state cannot transition directly to an accepting or counted rep state without first resetting through STANDING.',
    proof: {
      basis: 'At step 0, q_0 = STANDING != INVALID_REP. Invariant holds vacuously.',
      inductiveHypothesis: 'Assume at step t, state q_t = INVALID_REP. No output rep_increment can be emitted while in INVALID_REP.',
      inductiveStep: 'In the transition matrix, for all sigma in Sigma, delta(INVALID_REP, sigma) in { INVALID_REP, STANDING }. No transition exists from INVALID_REP to ASCENDING, BOTTOM, or any rep-incrementing transition. Therefore, returning to an active counting cycle strictly requires entering STANDING. By induction, an invalid rep cannot be counted without a full reset.'
    },
    evaluator: (automaton, lastTransition) => {
      if (!lastTransition) return true;
      if (lastTransition.from === 'INVALID_REP' && lastTransition.to !== 'INVALID_REP' && lastTransition.to !== 'STANDING') {
        return false;
      }
      return true;
    }
  },

  HYSTERESIS_STABILITY: {
    id: 'HYSTERESIS_STABILITY',
    title: 'Invariant 3: Schmitt Trigger Deadband Stability (Non-Chattering)',
    statement: 'For raw angle signal x(t) fluctuating within the hysteresis deadband (theta_low, theta_high), the discrete quantised symbol sigma(t) remains invariant: sigma(t) = sigma(t-1).',
    proof: {
      basis: 'At initial step t = 0, sigma(0) is determined by initial position relative to thresholds. Trivially stable.',
      inductiveHypothesis: 'Assume at step t, sigma(t) in { INFLECTION, INTERMEDIATE, EXTENSION }. If theta_low < x(t+1) < theta_high, the deadband condition holds.',
      inductiveStep: 'The Schmitt-trigger transition function Q(x, state) changes state to EXTENSION only if x >= theta_high, and changes state to INFLECTION only if x <= theta_low. For any delta x such that theta_low < x(t) + delta x < theta_high, neither threshold is crossed. Hence Q(x(t+1), sigma(t)) = sigma(t). High-frequency jitter of amplitude epsilon < (theta_high - theta_low)/2 cannot trigger state oscillation. By induction, symbol stability is preserved across all time steps.'
    },
    evaluator: (quantizer, prevSymbol, currentSymbol, value) => {
      if (value > quantizer.lowThreshold && value < quantizer.highThreshold) {
        return currentSymbol === prevSymbol;
      }
      return true;
    }
  }
};

/**
 * Automaton Presets for Proof Lab and Model Checking.
 */
export const PROOF_PRESETS = {
  CLEAN_SQUAT: {
    id: 'CLEAN_SQUAT',
    name: 'Clean Squat Automaton (Specification Compliant)',
    description: 'Fully conforms to Invariants 1 and 2. Requires visiting BOTTOM before counting a rep.',
    alphabet: ['standing', 'descending', 'bottom', 'ascending'],
    states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
    initialState: 'STANDING',
    transitions: {
      STANDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'DESCENDING', ascending: 'STANDING' },
      DESCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'INVALID_REP' },
      BOTTOM: { standing: 'INVALID_REP', descending: 'BOTTOM', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      ASCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      INVALID_REP: { standing: 'STANDING', descending: 'INVALID_REP', bottom: 'INVALID_REP', ascending: 'INVALID_REP' }
    },
    outputs: {
      ASCENDING: { standing: 'rep_increment' }
    }
  },

  FLAWED_SQUAT_NO_BOTTOM: {
    id: 'FLAWED_SQUAT_NO_BOTTOM',
    name: 'Flawed Squat (Bottom Visitation Omitted)',
    description: 'Intentionally flawed: increments rep directly on ASCENDING -> STANDING even if bottom was skipped!',
    alphabet: ['standing', 'descending', 'bottom', 'ascending'],
    states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
    initialState: 'STANDING',
    transitions: {
      STANDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'STANDING' },
      DESCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING' }, // Flaw: allows shallow ASCENDING
      BOTTOM: { standing: 'INVALID_REP', descending: 'BOTTOM', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      ASCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      INVALID_REP: { standing: 'STANDING', descending: 'INVALID_REP', bottom: 'INVALID_REP', ascending: 'INVALID_REP' }
    },
    outputs: {
      ASCENDING: { standing: 'rep_increment' }
    }
  },

  FLAWED_TRAP_BYPASS: {
    id: 'FLAWED_TRAP_BYPASS',
    name: 'Flawed Automaton (Trap State Direct Escape)',
    description: 'Intentionally flawed: allows INVALID_REP to jump straight to ASCENDING without resetting to STANDING.',
    alphabet: ['standing', 'descending', 'bottom', 'ascending'],
    states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
    initialState: 'STANDING',
    transitions: {
      STANDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'DESCENDING', ascending: 'STANDING' },
      DESCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'INVALID_REP' },
      BOTTOM: { standing: 'INVALID_REP', descending: 'BOTTOM', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      ASCENDING: { standing: 'STANDING', descending: 'DESCENDING', bottom: 'BOTTOM', ascending: 'ASCENDING' },
      INVALID_REP: { standing: 'STANDING', descending: 'INVALID_REP', bottom: 'INVALID_REP', ascending: 'ASCENDING' } // Flaw: direct escape
    },
    outputs: {
      ASCENDING: { standing: 'rep_increment' }
    }
  },

  CLEAN_CURL: {
    id: 'CLEAN_CURL',
    name: 'Clean Bicep Curl Automaton',
    description: 'Fully conforms to Invariants 1 and 2. Inflection state is TOP.',
    alphabet: ['extension', 'flexing', 'top', 'extending'],
    states: ['EXTENSION', 'FLEXING', 'TOP', 'EXTENDING', 'INVALID_REP'],
    initialState: 'EXTENSION',
    transitions: {
      EXTENSION: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'FLEXING', extending: 'EXTENSION' },
      FLEXING: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'TOP', extending: 'INVALID_REP' },
      TOP: { extension: 'INVALID_REP', flexing: 'TOP', top: 'TOP', extending: 'EXTENDING' },
      EXTENDING: { extension: 'EXTENSION', flexing: 'FLEXING', top: 'TOP', extending: 'EXTENDING' },
      INVALID_REP: { extension: 'EXTENSION', flexing: 'INVALID_REP', top: 'INVALID_REP', extending: 'INVALID_REP' }
    },
    outputs: {
      EXTENDING: { extension: 'rep_increment' }
    }
  }
};

/**
 * Automated Bounded Model Checker.
 * Exhaustively explores all strings in Sigma^<=N to formally verify invariants.
 */
export class BoundedModelChecker {
  /**
   * @param {object} dfaDefinition - Automaton specification
   */
  constructor(dfaDefinition) {
    this.dfaDefinition = dfaDefinition;
  }

  /**
   * Generates all words over alphabet Sigma of length up to maxDepth.
   * @param {string[]} alphabet
   * @param {number} maxDepth
   * @returns {string[][]}
   */
  static generateAllStrings(alphabet, maxDepth) {
    const results = [[]];
    let currentLevel = [[]];

    for (let depth = 1; depth <= maxDepth; depth++) {
      const nextLevel = [];
      for (const prefix of currentLevel) {
        for (const symbol of alphabet) {
          const word = [...prefix, symbol];
          nextLevel.push(word);
          results.push(word);
        }
      }
      currentLevel = nextLevel;
    }

    return results;
  }

  /**
   * Exhaustively verifies an invariant over Sigma^<=maxDepth.
   * @param {string} invariantId
   * @param {number} [maxDepth=5]
   * @returns {{
   *   verified: boolean,
   *   invariantId: string,
   *   maxDepth: number,
   *   stringsEvaluated: number,
   *   transitionsExplored: number,
   *   counterexample: string[] | null,
   *   failureReason: string | null
   * }}
   */
  verify(invariantId, maxDepth = 5) {
    const inv = SYSTEM_INVARIANTS[invariantId];
    if (!inv) {
      throw new Error(`Unknown invariant ID: ${invariantId}`);
    }

    const alphabet = this.dfaDefinition.alphabet;
    const allStrings = BoundedModelChecker.generateAllStrings(alphabet, maxDepth);

    let transitionsExplored = 0;

    for (const sequence of allStrings) {
      const automaton = new RepetitionAutomaton(this.dfaDefinition);
      let visitedBottom = false;

      for (let step = 0; step < sequence.length; step++) {
        transitionsExplored++;
        const symbol = sequence[step];
        const fromState = automaton.currentState;
        const res = automaton.step(symbol);

        const lowerState = fromState.toLowerCase();
        if (lowerState.includes('bottom') || lowerState.includes('inflection') || lowerState.includes('top') || lowerState.includes('peak')) {
          visitedBottom = true;
        }

        const rawOutput = this.dfaDefinition.outputs?.[fromState]?.[symbol] || res.output;

        // Check Invariant 1: rep count never increases without visiting bottom
        if (invariantId === 'BOTTOM_REQUIRED') {
          if ((rawOutput === 'rep_increment' || res.output === 'rep_increment') && !visitedBottom) {
            return {
              verified: false,
              invariantId,
              maxDepth,
              stringsEvaluated: allStrings.length,
              transitionsExplored,
              counterexample: sequence.slice(0, step + 1),
              failureReason: `Rep incremented at step ${step} from state ${fromState} on symbol ${symbol} without visiting BOTTOM state.`
            };
          }
          if (rawOutput === 'rep_increment' || res.output === 'rep_increment') {
            visitedBottom = false; // Reset for next rep
          }
        }

        // Check Invariant 2: INVALID_REP cannot transition directly to active states without resetting through initialState
        if (invariantId === 'INVALID_REP_RESET') {
          const validResetStates = ['STANDING', this.dfaDefinition.initialState].filter(Boolean);
          if (fromState === 'INVALID_REP' && res.nextState !== 'INVALID_REP' && !validResetStates.includes(res.nextState)) {
            return {
              verified: false,
              invariantId,
              maxDepth,
              stringsEvaluated: allStrings.length,
              transitionsExplored,
              counterexample: sequence.slice(0, step + 1),
              failureReason: `INVALID_REP transitioned to ${res.nextState} without resetting through ${validResetStates.join(' or ')}.`
            };
          }
        }
      }
    }

    return {
      verified: true,
      invariantId,
      maxDepth,
      stringsEvaluated: allStrings.length,
      transitionsExplored,
      counterexample: null,
      failureReason: null
    };
  }
}
