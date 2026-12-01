import { describe, it, expect } from 'vitest';
import { SchmittTriggerQuantizer, RepetitionAutomaton, AutomataValidator } from '../../src/core/discrete/automata.js';

describe('Discrete Automata Module: Edge Cases & Dead State Coverage', () => {
  it('detects dead states in an automaton with trap states', () => {
    const dfaWithDead = {
      states: ['START', 'RUN', 'TRAP'],
      alphabet: ['next', 'fail'],
      initialState: 'START',
      acceptingStates: ['RUN'],
      transitions: {
        START: { next: 'RUN', fail: 'TRAP' },
        RUN: { next: 'RUN', fail: 'TRAP' },
        TRAP: { next: 'TRAP', fail: 'TRAP' } // Trap state cannot reach RUN
      }
    };

    const deadCheck = AutomataValidator.checkDeadStates(dfaWithDead);
    expect(deadCheck.hasDeadStates).toBe(true);
    expect(deadCheck.deadStates).toContain('TRAP');
  });

  it('runs an entire symbol sequence via run()', () => {
    const dfa = {
      states: ['A', 'B'],
      alphabet: ['0', '1'],
      initialState: 'A',
      acceptingStates: ['B'],
      transitions: {
        A: { '0': 'A', '1': 'B' },
        B: { '0': 'A', '1': 'B' }
      },
      outputs: {
        A: { '1': 'rep_increment' }
      }
    };
    const auto = new RepetitionAutomaton(dfa);
    auto.visitedBottomInCurrentRep = true; // allow increment
    const res = auto.run(['0', '1']);
    expect(res.finalState).toBe('B');
    expect(res.reps).toBe(1);
    expect(res.history.length).toBe(2);

    auto.reset();
    expect(auto.currentState).toBe('A');
    expect(auto.repsCounted).toBe(0);
  });

  it('throws error when lowThreshold >= highThreshold', () => {
    expect(() => new SchmittTriggerQuantizer({ lowThreshold: 100, highThreshold: 80 })).toThrow(
      'lowThreshold (100) must be strictly less than highThreshold (80)'
    );
  });
});
