import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { SchmittTriggerQuantizer, RepetitionAutomaton, AutomataValidator } from '../../src/core/discrete/automata.js';

describe('Discrete Automata Module: Schmitt Trigger Quantizer', () => {
  it('correctly quantizes angles with hysteresis band', () => {
    const quantizer = new SchmittTriggerQuantizer({
      lowThreshold: 90,
      highThreshold: 160,
      hysteresisBand: 5
    });

    // Standing (high)
    expect(quantizer.quantize(170)).toBe('EXTENDED');
    // Descending into middle band
    expect(quantizer.quantize(130)).toBe('MOVING');
    // Bottom (at or below 95)
    expect(quantizer.quantize(92)).toBe('INFLECTION');
    // Ascending into middle band
    expect(quantizer.quantize(120)).toBe('MOVING');
    // Standing again
    expect(quantizer.quantize(165)).toBe('EXTENDED');
  });

  it('rejects invalid numerical inputs with INVALID symbol', () => {
    const quantizer = new SchmittTriggerQuantizer({ lowThreshold: 90, highThreshold: 160 });
    expect(quantizer.quantize(NaN)).toBe('INVALID');
    expect(quantizer.quantize(null)).toBe('INVALID');
  });
});

describe('Discrete Automata Module: Repetition Automaton (Mealy / DFA)', () => {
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

  it('counts a repetition only on full cycle visiting BOTTOM', () => {
    const auto = new RepetitionAutomaton(squatDFA);

    // Full valid squat cycle: STANDING -> DESCENDING -> BOTTOM -> ASCENDING -> STANDING
    auto.step('MOVING'); // -> DESCENDING
    expect(auto.currentState).toBe('DESCENDING');
    expect(auto.repsCounted).toBe(0);

    auto.step('INFLECTION'); // -> BOTTOM
    expect(auto.currentState).toBe('BOTTOM');
    expect(auto.repsCounted).toBe(0);

    auto.step('MOVING'); // -> ASCENDING
    expect(auto.currentState).toBe('ASCENDING');
    expect(auto.repsCounted).toBe(0);

    const res = auto.step('EXTENDED'); // -> STANDING
    expect(res.nextState).toBe('STANDING');
    expect(res.output).toBe('rep_increment');
    expect(auto.repsCounted).toBe(1);
    expect(auto.invalidReps).toBe(0);
  });

  it('rejects partial depth rep and routes to INVALID_REP without counting', () => {
    const auto = new RepetitionAutomaton(squatDFA);

    // Partial rep: STANDING -> DESCENDING -> turns around before BOTTOM -> tries to EXTEND
    auto.step('MOVING'); // -> DESCENDING
    auto.step('EXTENDED'); // aborted descent -> INVALID_REP

    expect(auto.currentState).toBe('INVALID_REP');
    expect(auto.repsCounted).toBe(0);
    expect(auto.invalidReps).toBe(1);
  });
});

describe('Discrete Automata Module: Automata Validation & Minimisation', () => {
  const testDFA = {
    states: ['A', 'B', 'C', 'D', 'UNREACHABLE'],
    alphabet: ['0', '1'],
    initialState: 'A',
    acceptingStates: ['D'],
    transitions: {
      A: { '0': 'B', '1': 'C' },
      B: { '0': 'A', '1': 'D' },
      C: { '0': 'D', '1': 'A' },
      D: { '0': 'D', '1': 'D' },
      UNREACHABLE: { '0': 'A', '1': 'B' }
    }
  };

  it('detects unreachable states via BFS', () => {
    const check = AutomataValidator.checkReachability(testDFA);
    expect(check.allReachable).toBe(false);
    expect(check.unreachableStates).toContain('UNREACHABLE');
  });

  it('verifies determinism and missing transitions', () => {
    const incompleteDFA = {
      states: ['A', 'B'],
      alphabet: ['0', '1'],
      initialState: 'A',
      acceptingStates: ['B'],
      transitions: {
        A: { '0': 'B' }, // Missing transition for '1'
        B: { '0': 'A', '1': 'B' }
      }
    };
    const det = AutomataValidator.checkDeterminism(incompleteDFA);
    expect(det.isDeterministic).toBe(false);
    expect(det.missingTransitions).toEqual([{ state: 'A', symbol: '1' }]);
  });

  it('minimises DFA using table-filling algorithm', () => {
    // States B and C have identical transition behavior: both go to D on '1'/'0'
    const minimized = AutomataValidator.minimizeDFA(testDFA);
    expect(minimized.isMinimal).toBe(true);
    expect(minimized.states.length).toBeLessThan(testDFA.states.length);
  });

  it('property test: minimized DFA accepts or rejects identical sequences as original DFA', () => {
    const dfa = {
      states: ['S0', 'S1', 'S2'],
      alphabet: ['a', 'b'],
      initialState: 'S0',
      acceptingStates: ['S2'],
      transitions: {
        S0: { a: 'S1', b: 'S0' },
        S1: { a: 'S2', b: 'S1' },
        S2: { a: 'S2', b: 'S2' }
      }
    };

    const minDFA = AutomataValidator.minimizeDFA(dfa);

    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b'), { maxLength: 20 }), (symbols) => {
        // Run original
        let origState = dfa.initialState;
        for (const s of symbols) {
          origState = dfa.transitions[origState][s];
        }
        const origAccepted = dfa.acceptingStates.includes(origState);

        // Run minimized
        let minState = minDFA.initialState;
        for (const s of symbols) {
          minState = minDFA.transitions[minState][s];
        }
        const minAccepted = minDFA.acceptingStates.includes(minState);

        return origAccepted === minAccepted;
      })
    );
  });
});
