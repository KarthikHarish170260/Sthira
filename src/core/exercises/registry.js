/**
 * @file registry.js
 * @description Central Registry for Config-Driven Exercises.
 * Loads shipped exercises, validates them against JSON Schema & Discrete Math checks,
 * and enables dynamic registration of new exercises (such as push-up in Phase 8).
 */

import squatConfig from '../../../exercises/squat.json';
import bicepCurlConfig from '../../../exercises/bicep_curl.json';
import shoulderPressConfig from '../../../exercises/shoulder_press.json';
import deadliftConfig from '../../../exercises/deadlift.json';
import { ExerciseConfigValidator } from './validator.js';

class ExerciseRegistry {
  constructor() {
    this.exercises = new Map();
    // Register shipped exercises
    this.registerExercise(squatConfig);
    this.registerExercise(bicepCurlConfig);
    this.registerExercise(shoulderPressConfig);
    this.registerExercise(deadliftConfig);
  }

  /**
   * Registers and validates an exercise config.
   * Throws an error if validation fails.
   * @param {object} config
   * @returns {object} Validated exercise config
   */
  registerExercise(config) {
    const validation = ExerciseConfigValidator.validate(config);
    if (!validation.valid) {
      throw new Error(`Exercise '${config?.id}' failed validation: ${validation.errors.join('; ')}`);
    }

    if (validation.warnings.length > 0) {
      console.warn(`[ExerciseRegistry] Warnings for '${config.id}':`, validation.warnings);
    }

    this.exercises.set(config.id, {
      ...config,
      _validation: validation
    });

    return this.exercises.get(config.id);
  }

  getExercise(id) {
    return this.exercises.get(id) || null;
  }

  getAllExercises() {
    return Array.from(this.exercises.values());
  }

  hasExercise(id) {
    return this.exercises.has(id);
  }
}

export const registry = new ExerciseRegistry();
