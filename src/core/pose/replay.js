/**
 * @file replay.js
 * @description Deterministic Replay Harness for Recorded Landmark Sessions.
 * Replays landmark JSON data through the complete pose -> angle -> OneEuro -> quantizer -> DFA -> logic pipeline.
 * Used for automated pipeline regression tests and camera-free coaching verification.
 */

import { extractExerciseMetrics } from './geometry.js';
import { OneEuroFilter } from './OneEuroFilter.js';
import { TypedRingBuffer } from './RingBuffer.js';
import { SchmittTriggerQuantizer, RepetitionAutomaton } from '../discrete/automata.js';
import { ExerciseRuleValidator } from '../discrete/logic.js';

export class PoseReplayHarness {
  /**
   * @param {object} config
   * @param {'squat'|'bicep_curl'|'pushup'} config.exerciseType
   * @param {object} config.automatonDefinition
   * @param {object} config.quantizerConfig
   * @param {string} [config.formRuleFormula]
   * @param {Record<string, string>} [config.cueMap]
   */
  constructor({
    exerciseType,
    automatonDefinition,
    quantizerConfig,
    formRuleFormula = '',
    cueMap = {}
  }) {
    this.exerciseType = exerciseType;
    this.automaton = new RepetitionAutomaton(automatonDefinition);
    this.quantizer = new SchmittTriggerQuantizer(quantizerConfig);
    this.filter = new OneEuroFilter(1.0, 0.007, 1.0);
    this.ringBuffer = new TypedRingBuffer(60);
    this.formRuleFormula = formRuleFormula;
    this.cueMap = cueMap;

    this.trace = [];
  }

  /**
   * Processes a single landmark frame.
   * @param {Array<{ x: number, y: number, z: number }>} landmarks
   * @param {number} timestamp - In seconds
   * @returns {object} Frame execution state
   */
  processFrame(landmarks, timestamp) {
    // 1. 3D Angle & Predicates Extraction
    const rawMetrics = extractExerciseMetrics(landmarks, this.exerciseType);

    // 2. One Euro Filter
    const smoothedAngle = this.filter.filter(rawMetrics.primaryAngle, timestamp);
    this.ringBuffer.push(smoothedAngle, timestamp * 1000);

    // 3. Schmitt Trigger Hysteresis Quantisation
    const symbol = this.quantizer.quantize(smoothedAngle);

    // 4. Finite State Machine Step
    const dfaStep = this.automaton.step(symbol);

    // 5. Propositional Logic Form Rules Checking
    let formCheck = { passed: true, failedPredicates: [], cues: [] };
    if (this.formRuleFormula) {
      formCheck = ExerciseRuleValidator.diagnoseFailure(
        this.formRuleFormula,
        rawMetrics.predicates,
        this.cueMap
      );
    }

    const frameResult = {
      timestamp,
      rawAngle: rawMetrics.primaryAngle,
      smoothedAngle,
      symbol,
      state: dfaStep.nextState,
      output: dfaStep.output,
      repCount: dfaStep.repCount,
      invalidReps: this.automaton.invalidReps,
      formCheck,
      predicates: rawMetrics.predicates
    };

    this.trace.push(frameResult);
    return frameResult;
  }

  /**
   * Replays an entire array of frames.
   * @param {Array<{ landmarks: any[], timestamp: number }>} sessionFrames
   * @returns {{ totalReps: number, invalidReps: number, trace: any[], formViolationCount: number }}
   */
  replaySession(sessionFrames) {
    this.reset();
    let formViolationCount = 0;

    for (const frame of sessionFrames) {
      const res = this.processFrame(frame.landmarks, frame.timestamp);
      if (!res.formCheck.passed) {
        formViolationCount++;
      }
    }

    return {
      totalReps: this.automaton.repsCounted,
      invalidReps: this.automaton.invalidReps,
      trace: [...this.trace],
      formViolationCount
    };
  }

  reset() {
    this.automaton.reset();
    this.quantizer.reset();
    this.filter.reset();
    this.ringBuffer.clear();
    this.trace = [];
  }
}
