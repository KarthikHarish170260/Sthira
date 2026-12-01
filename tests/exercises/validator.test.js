import { describe, it, expect } from 'vitest';
import squatConfig from '../../exercises/squat.json';
import bicepCurlConfig from '../../exercises/bicep_curl.json';
import { ExerciseConfigValidator } from '../../src/core/exercises/validator.js';
import { registry } from '../../src/core/exercises/registry.js';

describe('Exercise Engine: Config Validation & Registry', () => {
  it('validates shipped squat.json successfully', () => {
    const res = ExerciseConfigValidator.validate(squatConfig);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.dfaValidation.reachability.allReachable).toBe(true);
    expect(res.satValidation.isConsistent).toBe(true);
  });

  it('validates shipped bicep_curl.json successfully', () => {
    const res = ExerciseConfigValidator.validate(bicepCurlConfig);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.dfaValidation.reachability.allReachable).toBe(true);
    expect(res.satValidation.isConsistent).toBe(true);
  });

  it('rejects configurations with inverted angle thresholds', () => {
    const invalidConfig = {
      ...squatConfig,
      quantisation: {
        lowThreshold: 160, // Inverted: low > high!
        highThreshold: 90,
        hysteresisBand: 4
      }
    };

    const res = ExerciseConfigValidator.validate(invalidConfig);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('strictly less than'))).toBe(true);
  });

  it('rejects configurations with unreachable automaton states', () => {
    const invalidConfig = {
      ...squatConfig,
      automaton: {
        ...squatConfig.automaton,
        states: [...squatConfig.automaton.states, 'ORPHAN_STATE'] // Unreachable!
      }
    };

    const res = ExerciseConfigValidator.validate(invalidConfig);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Unreachable automaton states'))).toBe(true);
  });

  it('rejects configurations with contradictory propositional rules', () => {
    const invalidConfig = {
      ...squatConfig,
      formRules: ['depth_reached AND NOT depth_reached'] // Contradiction!
    };

    const res = ExerciseConfigValidator.validate(invalidConfig);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('logical contradiction'))).toBe(true);
  });

  it('registry provides shipped exercises and retrieves by ID', () => {
    expect(registry.hasExercise('squat')).toBe(true);
    expect(registry.hasExercise('bicep_curl')).toBe(true);
    expect(registry.getExercise('squat').name).toBe('Bodyweight Squat');
    expect(registry.getExercise('bicep_curl').name).toBe('Bicep Curl');
    expect(registry.getAllExercises().length).toBeGreaterThanOrEqual(2);
  });
});
