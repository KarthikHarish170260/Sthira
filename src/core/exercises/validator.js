/**
 * @file validator.js
 * @description Comprehensive Exercise Configuration Validator.
 * Combines structural schema verification, DFA mathematical validation (reachability, determinism, dead states),
 * and Propositional SAT consistency checking with zero external dependencies.
 */

import { AutomataValidator } from '../discrete/automata.js';
import { ExerciseRuleValidator } from '../discrete/logic.js';

export class ExerciseConfigValidator {
  /**
   * Validates an exercise configuration object.
   * @param {object} config
   * @returns {{
   *   valid: boolean,
   *   errors: string[],
   *   warnings: string[],
   *   dfaValidation: object,
   *   satValidation: object
   * }}
   */
  static validate(config) {
    const errors = [];
    const warnings = [];

    // 1. Structural Schema Validation
    if (!config || typeof config !== 'object') {
      return { valid: false, errors: ['Configuration must be a valid JSON object.'], warnings: [] };
    }

    const requiredFields = [
      'id', 'name', 'category', 'description', 'targetMuscles',
      'quantisation', 'automaton', 'formRules', 'cueMessages'
    ];

    for (const field of requiredFields) {
      if (!config[field]) {
        errors.push(`Missing required field: '${field}'.`);
      }
    }

    if (config.id && !/^[a-z0-9_]+$/.test(config.id)) {
      errors.push(`Invalid exercise id '${config.id}': must contain only lowercase letters, digits, and underscores.`);
    }

    // Check quantisation
    if (config.quantisation) {
      const q = config.quantisation;
      if (typeof q.lowThreshold !== 'number' || typeof q.highThreshold !== 'number') {
        errors.push('Quantisation thresholds must be numbers.');
      } else if (q.lowThreshold >= q.highThreshold) {
        errors.push(`lowThreshold (${q.lowThreshold}) must be strictly less than highThreshold (${q.highThreshold}).`);
      }
    }

    // 2. Automaton Mathematical Validation
    let dfaValidation = null;
    if (config.automaton) {
      const auto = config.automaton;
      if (!Array.isArray(auto.states) || auto.states.length < 2) {
        errors.push('Automaton must define at least 2 states.');
      }
      if (!Array.isArray(auto.alphabet) || auto.alphabet.length < 2) {
        errors.push('Automaton must define at least 2 alphabet symbols.');
      }
      if (!auto.initialState || !auto.states?.includes(auto.initialState)) {
        errors.push(`initialState '${auto.initialState}' must be included in automaton states.`);
      }

      if (errors.length === 0) {
        // Run formal automata checks
        const reach = AutomataValidator.checkReachability(auto);
        if (!reach.allReachable) {
          errors.push(`Unreachable automaton states detected: ${reach.unreachableStates.join(', ')}.`);
        }

        const det = AutomataValidator.checkDeterminism(auto);
        if (!det.isDeterministic) {
          const missingDetails = det.missingTransitions
            .map((t) => `(${t.state}, ${t.symbol})`)
            .slice(0, 3)
            .join(', ');
          warnings.push(`Automaton has undefined transitions: ${missingDetails}. Undefined transitions will default to deadState.`);
        }

        const dead = AutomataValidator.checkDeadStates(auto);
        if (dead.hasDeadStates) {
          // If the only dead state is the declared deadState (e.g. INVALID_REP), that is expected
          const unexpectedDead = dead.deadStates.filter((s) => s !== auto.deadState);
          if (unexpectedDead.length > 0) {
            errors.push(`Unexpected dead states detected: ${unexpectedDead.join(', ')}.`);
          }
        }

        dfaValidation = { reachability: reach, determinism: det, deadStates: dead };
      }
    }

    // 3. Propositional SAT Validation
    let satValidation = null;
    if (Array.isArray(config.formRules) && config.formRules.length > 0) {
      try {
        const satAnalysis = ExerciseRuleValidator.analyzeRules(config.formRules);
        if (!satAnalysis.isConsistent) {
          errors.push(`Form rules contain a logical contradiction: ${satAnalysis.contradictions.join(' ')}`);
        }
        if (satAnalysis.redundancies.length > 0) {
          warnings.push(...satAnalysis.redundancies);
        }
        satValidation = satAnalysis;
      } catch (parseErr) {
        errors.push(`Failed to parse propositional form rules: ${parseErr.message}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      dfaValidation,
      satValidation
    };
  }
}
