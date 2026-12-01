import { describe, it, expect } from 'vitest';
import { SyntheticPoseSimulator, SimulationMode } from '../../src/core/pose/simulator.js';
import { PoseReplayHarness } from '../../src/core/pose/replay.js';

describe('Pose Pipeline End-to-End: Simulator -> Angles -> Quantizer -> DFA -> Logic', () => {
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

  const squatQuantizerConfig = {
    lowThreshold: 95,
    highThreshold: 155,
    hysteresisBand: 4
  };

  it('counts exactly 3 clean squats from synthetic simulator', () => {
    // 3 reps * (2.5s rep + 1.0s rest) = 10.5 seconds
    const simulator = new SyntheticPoseSimulator({
      exercise: 'squat',
      mode: SimulationMode.CLEAN_PERFECT_REP,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(10.5);

    const harness = new PoseReplayHarness({
      exerciseType: 'squat',
      automatonDefinition: squatDFA,
      quantizerConfig: squatQuantizerConfig,
      formRuleFormula: 'depth_reached AND NOT knee_valgus',
      cueMap: {
        knee_valgus: 'Push knees out!',
        depth_reached: 'Squat deeper!'
      }
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(3);
    expect(result.invalidReps).toBe(0);
  });

  it('rejects partial depth squats and flags them as invalid without counting', () => {
    const simulator = new SyntheticPoseSimulator({
      exercise: 'squat',
      mode: SimulationMode.PARTIAL_DEPTH_FAIL,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(10.5);

    const harness = new PoseReplayHarness({
      exerciseType: 'squat',
      automatonDefinition: squatDFA,
      quantizerConfig: squatQuantizerConfig
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(0);
    expect(result.invalidReps).toBeGreaterThanOrEqual(1);
  });

  it('detects knee valgus fault and triggers propositional cue feedback', () => {
    const simulator = new SyntheticPoseSimulator({
      exercise: 'squat',
      mode: SimulationMode.KNEE_VALGUS_FAIL,
      repDurationSec: 2.5,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(4.0); // 1 rep

    const harness = new PoseReplayHarness({
      exerciseType: 'squat',
      automatonDefinition: squatDFA,
      quantizerConfig: squatQuantizerConfig,
      formRuleFormula: 'NOT knee_valgus',
      cueMap: {
        knee_valgus: 'Knees collapsing inward! Push knees outward over your toes.'
      }
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.formViolationCount).toBeGreaterThan(0);
    const valgusFrame = result.trace.find((t) => t.predicates.knee_valgus === true);
    expect(valgusFrame).toBeDefined();
    expect(valgusFrame.formCheck.cues).toContain('Knees collapsing inward! Push knees outward over your toes.');
  });

  it('accurately counts clean bicep curls from synthetic simulator', () => {
    const curlDFA = {
      states: ['EXTENDED', 'FLEXING', 'TOP', 'EXTENDING', 'INVALID_REP'],
      alphabet: ['EXTENDED', 'MOVING', 'INFLECTION', 'INVALID'],
      initialState: 'EXTENDED',
      acceptingStates: ['EXTENDED'],
      transitions: {
        EXTENDED: { MOVING: 'FLEXING', EXTENDED: 'EXTENDED', INFLECTION: 'TOP', INVALID: 'INVALID_REP' },
        FLEXING: { INFLECTION: 'TOP', MOVING: 'FLEXING', EXTENDED: 'INVALID_REP', INVALID: 'INVALID_REP' },
        TOP: { MOVING: 'EXTENDING', INFLECTION: 'TOP', EXTENDED: 'EXTENDED', INVALID: 'INVALID_REP' },
        EXTENDING: { EXTENDED: 'EXTENDED', MOVING: 'EXTENDING', INFLECTION: 'TOP', INVALID: 'INVALID_REP' },
        INVALID_REP: { EXTENDED: 'EXTENDED', MOVING: 'INVALID_REP', INFLECTION: 'INVALID_REP', INVALID: 'INVALID_REP' }
      },
      outputs: {
        EXTENDING: { EXTENDED: 'rep_increment' }
      },
      deadState: 'INVALID_REP'
    };

    const curlQuantizerConfig = {
      lowThreshold: 55, // Flexed top
      highThreshold: 145, // Extended bottom
      hysteresisBand: 5
    };

    const simulator = new SyntheticPoseSimulator({
      exercise: 'bicep_curl',
      mode: SimulationMode.CLEAN_PERFECT_REP,
      repDurationSec: 2.0,
      restDurationSec: 1.0,
      fps: 30
    });

    const sessionFrames = simulator.generateSession(9.0); // 3 reps

    const harness = new PoseReplayHarness({
      exerciseType: 'bicep_curl',
      automatonDefinition: curlDFA,
      quantizerConfig: curlQuantizerConfig
    });

    const result = harness.replaySession(sessionFrames);
    expect(result.totalReps).toBe(3);
    expect(result.invalidReps).toBe(0);
  });
});
