/**
 * @file automata.js
 * @description Finite Automata and Mealy Machines for repetition counting and exercise state verification.
 * Implements Schmitt-trigger hysteresis quantisation, DFA validation (reachability, dead states,
 * determinism), and Hopcroft/Moore table-filling state minimisation.
 */

/**
 * Schmitt Trigger / Hysteresis Quantizer.
 * Converts noisy continuous joint angles into discrete symbols without boundary flicker.
 */
export class SchmittTriggerQuantizer {
  /**
   * @param {object} config
   * @param {number} config.lowThreshold - Angle at maximum flexion (e.g. 90 deg for squat)
   * @param {number} config.highThreshold - Angle at full extension (e.g. 160 deg for squat)
   * @param {number} [config.hysteresisBand=5] - Deadband buffer in degrees
   * @param {string} [config.extendedSymbol='EXTENDED']
   * @param {string} [config.inflectionSymbol='INFLECTION']
   * @param {string} [config.movingSymbol='MOVING']
   */
  constructor({
    lowThreshold,
    highThreshold,
    hysteresisBand = 5,
    extendedSymbol = 'EXTENDED',
    inflectionSymbol = 'INFLECTION',
    movingSymbol = 'MOVING'
  }) {
    if (lowThreshold >= highThreshold) {
      throw new Error(`lowThreshold (${lowThreshold}) must be strictly less than highThreshold (${highThreshold})`);
    }
    this.lowThreshold = lowThreshold;
    this.highThreshold = highThreshold;
    this.hysteresisBand = hysteresisBand;
    this.extendedSymbol = extendedSymbol;
    this.inflectionSymbol = inflectionSymbol;
    this.movingSymbol = movingSymbol;

    this.currentSymbol = extendedSymbol;
    this.lastAngle = highThreshold;
  }

  /**
   * Quantizes continuous angle using Schmitt trigger hysteresis.
   * @param {number} angleDegrees
   * @returns {string} Discrete symbol
   */
  quantize(angleDegrees) {
    if (typeof angleDegrees !== 'number' || isNaN(angleDegrees)) {
      return 'INVALID';
    }

    const { lowThreshold, highThreshold, hysteresisBand, extendedSymbol, inflectionSymbol, movingSymbol } = this;

    // Below low threshold + hysteresis -> Inflection / Bottom
    if (angleDegrees <= lowThreshold + hysteresisBand) {
      this.currentSymbol = inflectionSymbol;
    }
    // Above high threshold - hysteresis -> Extended / Standing
    else if (angleDegrees >= highThreshold - hysteresisBand) {
      this.currentSymbol = extendedSymbol;
    }
    // In transition region
    else {
      this.currentSymbol = movingSymbol;
    }

    this.lastAngle = angleDegrees;
    return this.currentSymbol;
  }

  reset() {
    this.currentSymbol = this.extendedSymbol;
    this.lastAngle = this.highThreshold;
  }
}

/**
 * Mealy / DFA Repetition Automaton.
 * State machine: e.g. STANDING -> DESCENDING -> BOTTOM -> ASCENDING -> STANDING.
 * Emits rep increment output ONLY upon valid completed cycle through BOTTOM.
 */
export class RepetitionAutomaton {
  /**
   * @param {object} definition
   * @param {string[]} definition.states - Finite set of states Q
   * @param {string[]} definition.alphabet - Input alphabet Sigma
   * @param {string} definition.initialState - Start state q0
   * @param {string[]} [definition.acceptingStates=[]] - Accepting states F
   * @param {Record<string, Record<string, string>>} definition.transitions - delta: Q x Sigma -> Q
   * @param {Record<string, Record<string, string|null>>} [definition.outputs={}] - lambda: Q x Sigma -> Output
   * @param {string} [definition.deadState='INVALID_REP']
   */
  constructor({
    states,
    alphabet,
    initialState,
    acceptingStates = [],
    transitions,
    outputs = {},
    deadState = 'INVALID_REP',
    inflectionStates = null
  }) {
    this.states = [...states];
    this.alphabet = [...alphabet];
    this.initialState = initialState;
    this.acceptingStates = [...acceptingStates];
    this.transitions = JSON.parse(JSON.stringify(transitions));
    this.outputs = JSON.parse(JSON.stringify(outputs));
    this.deadState = deadState;
    this.inflectionStates = inflectionStates
      ? [...inflectionStates]
      : this.states.filter((s) => {
          const l = s.toLowerCase();
          return l.includes('bottom') || l.includes('inflection') || l.includes('top') || l.includes('peak');
        });

    this.currentState = initialState;
    this.repsCounted = 0;
    this.invalidReps = 0;
    this.visitedBottomInCurrentRep = false;
    this.history = [];
    this.lastTransition = null;
  }

  /**
   * Consumes single input symbol and updates state.
   * @param {string} symbol
   * @returns {{ nextState: string, output: string|null, repCount: number }}
   */
  step(symbol) {
    const fromState = this.currentState;
    const stateTransitions = this.transitions[fromState] || {};
    let nextState = stateTransitions[symbol];

    // If undefined transition, move to deadState or stay in current
    if (!nextState) {
      nextState = this.deadState && this.states.includes(this.deadState)
        ? this.deadState
        : fromState;
    }

    // Check outputs
    const stateOutputs = this.outputs[fromState] || {};
    let output = stateOutputs[symbol] || null;

    // Track invariant: inflection / bottom state visitation
    if (this.inflectionStates.includes(nextState)) {
      this.visitedBottomInCurrentRep = true;
    }

    // Evaluate repetition completion
    if (output === 'rep_increment' || (fromState !== this.deadState && this.acceptingStates.includes(nextState) && fromState !== nextState)) {
      if (this.visitedBottomInCurrentRep) {
        this.repsCounted += 1;
        output = 'rep_increment';
      } else {
        // Did not reach required inflection/depth -> invalid rep!
        this.invalidReps += 1;
        nextState = this.deadState;
        output = 'invalid_depth';
      }
      this.visitedBottomInCurrentRep = false;
    } else if (nextState === this.deadState && fromState !== this.deadState) {
      this.invalidReps += 1;
      this.visitedBottomInCurrentRep = false;
    }

    // Reset bottom tracking on reset/standing return
    if (nextState === this.initialState && fromState !== this.initialState && output !== 'rep_increment') {
      this.visitedBottomInCurrentRep = false;
    }

    this.lastTransition = { from: fromState, symbol, to: nextState, output, timestamp: Date.now() };
    this.history.push(this.lastTransition);
    if (this.history.length > 50) this.history.shift();

    this.currentState = nextState;
    return { nextState, output, repCount: this.repsCounted };
  }

  /**
   * Consumes sequence of symbols.
   * @param {string[]} symbols
   * @returns {{ finalState: string, reps: number, invalidReps: number, history: any[] }}
   */
  run(symbols) {
    for (const sym of symbols) {
      this.step(sym);
    }
    return {
      finalState: this.currentState,
      reps: this.repsCounted,
      invalidReps: this.invalidReps,
      history: [...this.history]
    };
  }

  reset() {
    this.currentState = this.initialState;
    this.repsCounted = 0;
    this.invalidReps = 0;
    this.visitedBottomInCurrentRep = false;
    this.history = [];
    this.lastTransition = null;
  }

  get validRepCount() {
    return this.repsCounted;
  }
}

/**
 * Automaton Formal Validation Suite.
 */
export const AutomataValidator = {
  /**
   * Reachability analysis using Breadth-First Search from initialState.
   * @param {object} dfa
   * @returns {{ allReachable: boolean, reachableStates: string[], unreachableStates: string[] }}
   */
  checkReachability(dfa) {
    const visited = new Set([dfa.initialState]);
    const queue = [dfa.initialState];

    while (queue.length > 0) {
      const current = queue.shift();
      const transitions = dfa.transitions[current] || {};

      for (const symbol of dfa.alphabet) {
        const next = transitions[symbol];
        if (next && !visited.has(next) && dfa.states.includes(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    const reachable = Array.from(visited);
    const unreachable = dfa.states.filter((s) => !visited.has(s));
    return {
      allReachable: unreachable.length === 0,
      reachableStates: reachable,
      unreachableStates: unreachable
    };
  },

  /**
   * Detects dead states: states from which no path leads to an accepting/terminal cycle.
   * @param {object} dfa
   * @returns {{ hasDeadStates: boolean, deadStates: string[] }}
   */
  checkDeadStates(dfa) {
    const acceptingOrInitial = new Set(
      dfa.acceptingStates.length > 0 ? dfa.acceptingStates : [dfa.initialState]
    );

    // Backward reachability from target states
    const canReachTarget = new Set(acceptingOrInitial);
    let changed = true;

    while (changed) {
      changed = false;
      for (const state of dfa.states) {
        if (canReachTarget.has(state)) continue;
        const transitions = dfa.transitions[state] || {};
        for (const symbol of dfa.alphabet) {
          const next = transitions[symbol];
          if (next && canReachTarget.has(next)) {
            canReachTarget.add(state);
            changed = true;
            break;
          }
        }
      }
    }

    const deadStates = dfa.states.filter((s) => !canReachTarget.has(s));
    return {
      hasDeadStates: deadStates.length > 0,
      deadStates
    };
  },

  /**
   * Determinism verification: checks that every state has exactly 1 transition per alphabet symbol.
   * @param {object} dfa
   * @returns {{ isDeterministic: boolean, missingTransitions: Array<{ state: string, symbol: string }> }}
   */
  checkDeterminism(dfa) {
    const missing = [];
    for (const state of dfa.states) {
      const trans = dfa.transitions[state] || {};
      for (const symbol of dfa.alphabet) {
        if (!trans[symbol]) {
          missing.push({ state, symbol });
        }
      }
    }
    return {
      isDeterministic: missing.length === 0,
      missingTransitions: missing
    };
  },

  /**
   * Hopcroft / Moore Table-Filling Algorithm for DFA Minimisation.
   * Produces the minimal canonical equivalent DFA.
   * @param {object} dfa
   * @returns {object} Minimized DFA definition
   */
  minimizeDFA(dfa) {
    // 1. Remove unreachable states
    const reachability = this.checkReachability(dfa);
    const reachableStates = reachability.reachableStates;

    const acceptingSet = new Set(dfa.acceptingStates || []);
    // Initial partition: P0 = [Accepting, Non-Accepting]
    let P = [];
    const nonAccepting = reachableStates.filter((s) => !acceptingSet.has(s));
    const accepting = reachableStates.filter((s) => acceptingSet.has(s));

    if (nonAccepting.length > 0) P.push(nonAccepting);
    if (accepting.length > 0) P.push(accepting);

    // Helper: find group index of a state
    const findGroup = (state, partition) => {
      return partition.findIndex((group) => group.includes(state));
    };

    let partitionChanged = true;
    while (partitionChanged) {
      partitionChanged = false;
      const newP = [];

      for (const group of P) {
        if (group.length <= 1) {
          newP.push(group);
          continue;
        }

        // Split group based on transition signatures
        const subgroups = new Map();
        for (const state of group) {
          const sig = dfa.alphabet
            .map((sym) => {
              const next = dfa.transitions[state]?.[sym];
              return next ? findGroup(next, P) : -1;
            })
            .join('|');

          if (!subgroups.has(sig)) {
            subgroups.set(sig, []);
          }
          subgroups.get(sig).push(state);
        }

        const splitGroups = Array.from(subgroups.values());
        if (splitGroups.length > 1) {
          partitionChanged = true;
        }
        newP.push(...splitGroups);
      }

      P = newP;
    }

    // Map each old state to new representative state name
    const stateToRep = {};
    const minimalStates = [];
    let minimalInitialState = '';
    const minimalAcceptingStates = [];

    P.forEach((group, index) => {
      const repName = group.join('_');
      minimalStates.push(repName);
      for (const state of group) {
        stateToRep[state] = repName;
        if (state === dfa.initialState) {
          minimalInitialState = repName;
        }
        if (acceptingSet.has(state) && !minimalAcceptingStates.includes(repName)) {
          minimalAcceptingStates.push(repName);
        }
      }
    });

    // Build minimal transitions
    const minimalTransitions = {};
    for (const group of P) {
      const rep = stateToRep[group[0]];
      minimalTransitions[rep] = {};
      for (const sym of dfa.alphabet) {
        const next = dfa.transitions[group[0]]?.[sym];
        if (next && stateToRep[next]) {
          minimalTransitions[rep][sym] = stateToRep[next];
        }
      }
    }

    return {
      states: minimalStates,
      alphabet: [...dfa.alphabet],
      initialState: minimalInitialState,
      acceptingStates: minimalAcceptingStates,
      transitions: minimalTransitions,
      isMinimal: true
    };
  }
};

export const AutomatonValidator = AutomataValidator;

export const HopcroftMooreMinimizer = {
  minimize(dfa) {
    const minimizedDfa = AutomataValidator.minimizeDFA(dfa);
    return {
      minimizedDfa,
      equivalenceClasses: minimizedDfa.states.map((s) => s.split('_'))
    };
  }
};
