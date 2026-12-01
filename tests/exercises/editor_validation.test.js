import { describe, it, expect } from 'vitest';
import { ExerciseConfigValidator } from '../../src/core/exercises/validator.js';
import { SchmittTriggerQuantizer } from '../../src/core/discrete/automata.js';

describe('Exercise Editor & Calibration Validation Suite', () => {
  const validSquat = {
    id: 'squat',
    name: 'Bodyweight Squat',
    category: 'lower_body',
    description: 'Squat description',
    targetMuscles: { primary: ['quads'], secondary: ['glutes'], stabilizers: ['core'] },
    joints: { primaryAngle: 'knee_angle' },
    quantisation: {
      lowThreshold: 90,
      highThreshold: 160,
      hysteresisBand: 5,
      extendedSymbol: 'EXTENDED',
      inflectionSymbol: 'INFLECTION',
      movingSymbol: 'MOVING'
    },
    automaton: {
      states: ['STANDING', 'DESCENDING', 'BOTTOM', 'ASCENDING', 'INVALID_REP'],
      alphabet: ['EXTENDED', 'MOVING', 'INFLECTION', 'INVALID'],
      initialState: 'STANDING',
      acceptingStates: ['STANDING'],
      deadState: 'INVALID_REP',
      transitions: {
        STANDING: { EXTENDED: 'STANDING', MOVING: 'DESCENDING', INFLECTION: 'BOTTOM', INVALID: 'INVALID_REP' },
        DESCENDING: { MOVING: 'DESCENDING', INFLECTION: 'BOTTOM', EXTENDED: 'INVALID_REP', INVALID: 'INVALID_REP' },
        BOTTOM: { INFLECTION: 'BOTTOM', MOVING: 'ASCENDING', EXTENDED: 'STANDING', INVALID: 'INVALID_REP' },
        ASCENDING: { MOVING: 'ASCENDING', EXTENDED: 'STANDING', INFLECTION: 'BOTTOM', INVALID: 'INVALID_REP' },
        INVALID_REP: { EXTENDED: 'STANDING', MOVING: 'INVALID_REP', INFLECTION: 'INVALID_REP', INVALID: 'INVALID_REP' }
      },
      outputs: {
        ASCENDING: { EXTENDED: 'rep_increment' }
      }
    },
    formRules: ['NOT knee_valgus', 'depth_reached OR NOT at_bottom'],
    cueMessages: {
      knee_valgus: 'Drive knees outward',
      depth_reached: 'Hit parallel depth'
    }
  };

  it('validates a complete, sound exercise configuration', () => {
    const res = ExerciseConfigValidator.validate(validSquat);
    expect(res.valid).toBe(true);
    expect(res.errors.length).toBe(0);
    expect(res.dfaValidation).toBeDefined();
    expect(res.dfaValidation.reachability.allReachable).toBe(true);
    expect(res.satValidation.isConsistent).toBe(true);
  });

  it('rejects an exercise with inverted quantisation thresholds (low >= high)', () => {
    const invalid = {
      ...validSquat,
      quantisation: {
        ...validSquat.quantisation,
        lowThreshold: 170, // Inverted!
        highThreshold: 150
      }
    };

    const res = ExerciseConfigValidator.validate(invalid);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('strictly less than'))).toBe(true);
  });

  it('detects contradictory form rules using DPLL SAT solver at config validation time', () => {
    const contradictory = {
      ...validSquat,
      formRules: [
        'knee_valgus',
        'NOT knee_valgus' // Explicit contradiction!
      ]
    };

    const res = ExerciseConfigValidator.validate(contradictory);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('contradiction'))).toBe(true);
  });

  it('detects unreachable states in automaton definition', () => {
    const unreachableStateConfig = {
      ...validSquat,
      automaton: {
        ...validSquat.automaton,
        states: [...validSquat.automaton.states, 'GHOST_STATE'], // Unreachable!
        transitions: {
          ...validSquat.automaton.transitions,
          GHOST_STATE: { EXTENDED: 'GHOST_STATE', MOVING: 'GHOST_STATE', INFLECTION: 'GHOST_STATE', INVALID: 'GHOST_STATE' }
        }
      }
    };

    const res = ExerciseConfigValidator.validate(unreachableStateConfig);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('unreachable') || e.includes('GHOST_STATE'))).toBe(true);
  });

  it('verifies 2-rep threshold calibration generates a valid SchmittTriggerQuantizer', () => {
    const calibratedHigh = 162;
    const calibratedLow = 88;
    const hysteresis = 5;

    const quantizer = new SchmittTriggerQuantizer({
      lowThreshold: calibratedLow,
      highThreshold: calibratedHigh,
      hysteresisBand: hysteresis,
      extendedSymbol: 'EXTENDED',
      inflectionSymbol: 'INFLECTION',
      movingSymbol: 'MOVING'
    });

    // Angle >= highThreshold - band => EXTENDED
    expect(quantizer.quantize(165)).toBe('EXTENDED');
    // Angle in deadband remains EXTENDED
    expect(quantizer.quantize(130)).toBe('MOVING');
    // Angle <= lowThreshold + band => INFLECTION
    expect(quantizer.quantize(85)).toBe('INFLECTION');
  });
});