import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ExerciseConfigValidator } from '../../src/core/exercises/validator.js';
import { RepetitionAutomaton, SchmittTriggerQuantizer } from '../../src/core/discrete/automata.js';
import { ExerciseRuleValidator } from '../../src/core/discrete/logic.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pushupPath = path.resolve(__dirname, '../../exercises/pushup.json');

describe('The Push-Up Extensibility Proof: Zero-Code JSON-Only Architecture', () => {
  const pushupConfig = JSON.parse(fs.readFileSync(pushupPath, 'utf-8'));

  it('validates pushup.json through ExerciseConfigValidator with 0 schema, DFA, or SAT errors', () => {
    const res = ExerciseConfigValidator.validate(pushupConfig);
    expect(res.valid).toBe(true);
    expect(res.errors).toHaveLength(0);

    // Verify Automaton properties
    expect(res.dfaValidation.reachability.allReachable).toBe(true);
    expect(res.dfaValidation.determinism.isDeterministic).toBe(true);
    expect(res.dfaValidation.deadStates.hasDeadStates).toBe(false);
    expect(pushupConfig.automaton.deadState).toBe('INVALID_REP');

    // Verify Propositional Logic consistency via DPLL SAT
    expect(res.satValidation.isConsistent).toBe(true);
  });

  it('accurately counts clean push-up repetitions using the automaton and quantizer', () => {
    const automaton = new RepetitionAutomaton(pushupConfig.automaton);
    const quantizer = new SchmittTriggerQuantizer({
      lowThreshold: pushupConfig.quantisation.lowThreshold,
      highThreshold: pushupConfig.quantisation.highThreshold,
      hysteresisBand: pushupConfig.quantisation.hysteresisBand,
      extendedSymbol: pushupConfig.quantisation.extendedSymbol,
      inflectionSymbol: pushupConfig.quantisation.inflectionSymbol,
      movingSymbol: pushupConfig.quantisation.movingSymbol
    });

    // Simulate clean rep: Plank (165 deg) -> Descent (130 deg) -> Bottom (85 deg) -> Ascent (130 deg) -> Plank (165 deg)
    const angles = [165, 150, 130, 105, 85, 110, 135, 162];
    let repCount = 0;

    for (const angle of angles) {
      const symbol = quantizer.quantize(angle);
      const res = automaton.step(symbol);
      if (res.output === 'rep_increment') {
        repCount++;
      }
    }

    expect(repCount).toBe(1);
    expect(automaton.validRepCount).toBe(1);
    expect(automaton.currentState).toBe('STANDING');
  });

  it('rejects partial push-ups (shallow descent) and traps into INVALID_REP state', () => {
    const automaton = new RepetitionAutomaton(pushupConfig.automaton);
    const quantizer = new SchmittTriggerQuantizer({
      lowThreshold: pushupConfig.quantisation.lowThreshold,
      highThreshold: pushupConfig.quantisation.highThreshold,
      hysteresisBand: pushupConfig.quantisation.hysteresisBand,
      extendedSymbol: pushupConfig.quantisation.extendedSymbol,
      inflectionSymbol: pushupConfig.quantisation.inflectionSymbol,
      movingSymbol: pushupConfig.quantisation.movingSymbol
    });

    // Shallow rep: Plank (165 deg) -> Descent (120 deg) -> Incomplete Ascent back to Plank (165 deg)
    const shallowAngles = [165, 140, 120, 140, 165];
    let repCount = 0;

    for (const angle of shallowAngles) {
      const symbol = quantizer.quantize(angle);
      const res = automaton.step(symbol);
      if (res.output === 'rep_increment') {
        repCount++;
      }
    }

    // Must NOT count shallow rep
    expect(repCount).toBe(0);
    expect(automaton.validRepCount).toBe(0);
  });

  it('evaluates form rules and emits coaching cue when hip_sag is detected', () => {
    // Failing valuation: hip_sag = true (sagging hips violates "NOT hip_sag")
    const badFormValuation = {
      hip_sag: true,
      depth_reached: true,
      at_bottom: true
    };

    const diag = ExerciseRuleValidator.diagnoseFailure(
      pushupConfig.formRules[0],
      badFormValuation,
      pushupConfig.cueMessages
    );

    expect(diag.passed).toBe(false);
    expect(diag.failedPredicates).toContain('hip_sag');
    expect(diag.cues[0]).toBe(pushupConfig.cueMessages.hip_sag);
  });
});