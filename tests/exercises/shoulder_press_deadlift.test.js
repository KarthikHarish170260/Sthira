import { describe, it, expect } from 'vitest';
import shoulderPressConfig from '../../exercises/shoulder_press.json';
import deadliftConfig from '../../exercises/deadlift.json';
import { ExerciseConfigValidator } from '../../src/core/exercises/validator.js';
import { registry } from '../../src/core/exercises/registry.js';
import { SyntheticPoseSimulator, SimulationMode } from '../../src/core/pose/simulator.js';
import { PoseReplayHarness } from '../../src/core/pose/replay.js';
import { extractExerciseMetrics } from '../../src/core/pose/geometry.js';

describe('Shoulder Press & Deadlift Exercises: Validation, Geometry & Full Pipeline', () => {
  it('validates shoulder_press.json and deadlift.json with zero errors', () => {
    const spRes = ExerciseConfigValidator.validate(shoulderPressConfig);
    expect(spRes.valid).toBe(true);
    expect(spRes.errors).toEqual([]);
    expect(spRes.dfaValidation.reachability.allReachable).toBe(true);
    expect(spRes.satValidation.isConsistent).toBe(true);

    const dlRes = ExerciseConfigValidator.validate(deadliftConfig);
    expect(dlRes.valid).toBe(true);
    expect(dlRes.errors).toEqual([]);
    expect(dlRes.dfaValidation.reachability.allReachable).toBe(true);
    expect(dlRes.satValidation.isConsistent).toBe(true);
  });

  it('registers shoulder_press and deadlift in the central ExerciseRegistry', () => {
    expect(registry.hasExercise('shoulder_press')).toBe(true);
    expect(registry.hasExercise('deadlift')).toBe(true);
    expect(registry.getExercise('shoulder_press').name).toBe('Overhead Shoulder Press');
    expect(registry.getExercise('deadlift').name).toBe('Deadlift (Hip Hinge)');
  });

  it('counts exactly 3 clean Overhead Shoulder Press reps from synthetic simulator', () => {
    const simulator = new SyntheticPoseSimulator({
      exercise: 'shoulder_press',
      mode: SimulationMode.CLEAN_PERFECT_REP,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(10.5);

    const harness = new PoseReplayHarness({
      exerciseType: 'shoulder_press',
      automatonDefinition: shoulderPressConfig.automaton,
      quantizerConfig: shoulderPressConfig.quantisation,
      formRuleFormula: shoulderPressConfig.formRules[0],
      cueMap: shoulderPressConfig.cueMessages
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(3);
    expect(result.invalidReps).toBe(0);
  });

  it('rejects partial Overhead Shoulder Press reps without counting', () => {
    const simulator = new SyntheticPoseSimulator({
      exercise: 'shoulder_press',
      mode: SimulationMode.PARTIAL_DEPTH_FAIL,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(7.0);

    const harness = new PoseReplayHarness({
      exerciseType: 'shoulder_press',
      automatonDefinition: shoulderPressConfig.automaton,
      quantizerConfig: shoulderPressConfig.quantisation,
      formRuleFormula: shoulderPressConfig.formRules[0],
      cueMap: shoulderPressConfig.cueMessages
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(0);
    expect(result.invalidReps).toBeGreaterThanOrEqual(1);
  });

  it('does not count arms hanging at sides as overhead lockout in Shoulder Press', () => {
    const simulator = new SyntheticPoseSimulator({ exercise: 'squat' });
    const standingPose = simulator.createBaseSkeleton();
    const metrics = extractExerciseMetrics(standingPose, 'shoulder_press');
    expect(metrics.primaryAngle).toBeLessThan(35);
    expect(metrics.predicates.full_lockout).toBe(false);
  });

  it('counts exactly 3 clean Deadlift reps from synthetic simulator', () => {
    const simulator = new SyntheticPoseSimulator({
      exercise: 'deadlift',
      mode: SimulationMode.CLEAN_PERFECT_REP,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(10.5);

    const harness = new PoseReplayHarness({
      exerciseType: 'deadlift',
      automatonDefinition: deadliftConfig.automaton,
      quantizerConfig: deadliftConfig.quantisation,
      formRuleFormula: deadliftConfig.formRules[0],
      cueMap: deadliftConfig.cueMessages
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(3);
    expect(result.invalidReps).toBe(0);
  });

  it('rejects shallow Deadlift reps and triggers knees_aligned cue on valgus fault', () => {
    const shallowSim = new SyntheticPoseSimulator({
      exercise: 'deadlift',
      mode: SimulationMode.PARTIAL_DEPTH_FAIL,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const harness = new PoseReplayHarness({
      exerciseType: 'deadlift',
      automatonDefinition: deadliftConfig.automaton,
      quantizerConfig: deadliftConfig.quantisation,
      formRuleFormula: deadliftConfig.formRules[0],
      cueMap: deadliftConfig.cueMessages
    });

    const shallowRes = harness.replaySession(shallowSim.generateSession(7.0));
    expect(shallowRes.totalReps).toBe(0);
    expect(shallowRes.invalidReps).toBeGreaterThanOrEqual(1);

    const valgusSim = new SyntheticPoseSimulator({
      exercise: 'deadlift',
      mode: SimulationMode.KNEE_VALGUS_FAIL,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });
    const frames = valgusSim.generateSession(3.5);
    const anyValgusDetected = frames.some((f) => {
      const m = extractExerciseMetrics(f.landmarks, 'deadlift');
      return m.predicates.knees_aligned === false;
    });
    expect(anyValgusDetected).toBe(true);
  });
});
