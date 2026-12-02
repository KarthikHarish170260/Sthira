import { describe, it, expect } from 'vitest';
import { Recurrences, BanisterImpulseResponse } from '../src/core/discrete/recurrences.js';
import { computeHistoryAnalytics } from '../src/core/discrete/historyAnalytics.js';
import {
  normalizeSession,
  parseSessionTimestamp,
  appendSession,
  clearSessions,
  readStorage,
  buildDemoSessions
} from '../src/core/storage/clientStorage.js';

describe('History Analytics & Banister Model Fixes', () => {
  it('provides Recurrences.banisterModel with fitness, fatigue, performance, and overtrainingRisk', () => {
    const doses = [15, 0, 20, 0, 12, 0, 18, 0, 0, 0, 0, 0, 0, 0];
    const result = Recurrences.banisterModel({
      dailyTrainingDose: doses,
      tauFitness: 42,
      tauFatigue: 7
    });

    expect(Array.isArray(result.days)).toBe(true);
    expect(result.days).toHaveLength(14);
    expect(typeof result.currentFitness).toBe('number');
    expect(typeof result.currentFatigue).toBe('number');
    expect(typeof result.currentPerformance).toBe('number');
    expect(typeof result.overtrainingRisk).toBe('boolean');

    for (const pt of result.days) {
      expect(Number.isFinite(pt.fitness)).toBe(true);
      expect(Number.isFinite(pt.fatigue)).toBe(true);
      expect(Number.isFinite(pt.performance)).toBe(true);
      expect(pt.performance).toBe(pt.preparedness);
    }
  });

  it('BanisterImpulseResponse.computeLoad executes without throwing', () => {
    const res = BanisterImpulseResponse.computeLoad(14, 42, 7);
    expect(Number.isFinite(res.fitness)).toBe(true);
    expect(Number.isFinite(res.fatigue)).toBe(true);
    expect(Number.isFinite(res.performance)).toBe(true);
  });

  it('normalizes legacy Coach ISO-timestamp sessions without NaN or missing date', () => {
    const legacy = {
      id: 'sess-legacy',
      exerciseId: 'deadlift',
      exerciseName: 'Conventional Deadlift',
      timestamp: '2026-12-01T14:25:00.000Z',
      durationSec: 42,
      repsCounted: 8,
      invalidReps: 2,
      formScore: 80
    };

    const parsedTs = parseSessionTimestamp(legacy.timestamp);
    expect(Number.isFinite(parsedTs)).toBe(true);

    const normalized = normalizeSession(legacy);
    expect(typeof normalized.timestamp).toBe('number');
    expect(Number.isFinite(normalized.timestamp)).toBe(true);
    expect(normalized.date).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    expect(Array.isArray(normalized.cuesTriggered)).toBe(true);
  });

  it('aggregates metrics, breakdown, and 14-day projection accurately', () => {
    const now = new Date('2026-12-02T12:00:00').getTime();
    const sessions = [
      {
        id: 's1',
        exerciseId: 'squat',
        exerciseName: 'Barbell Squat',
        timestamp: new Date('2026-12-02T09:00:00').toISOString(),
        repsCounted: 12,
        invalidReps: 2,
        durationSec: 50,
        formScore: 86,
        cuesTriggered: ['knee_valgus']
      },
      {
        id: 's2',
        exerciseId: 'shoulder_press',
        exerciseName: 'Overhead Shoulder Press',
        timestamp: now - 2 * 86400000,
        repsCounted: 10,
        invalidReps: 0,
        durationSec: 40,
        formScore: 100,
        cuesTriggered: []
      }
    ];

    const allAnalytics = computeHistoryAnalytics(sessions, { filterExerciseId: 'all', now });
    expect(allAnalytics.metrics.totalWorkouts).toBe(2);
    expect(allAnalytics.metrics.totalReps).toBe(22);
    expect(allAnalytics.metrics.totalInvalid).toBe(2);
    expect(allAnalytics.metrics.accuracy).toBe(92);
    expect(allAnalytics.metrics.avgScore).toBe(93);
    expect(allAnalytics.exerciseBreakdown).toHaveLength(2);
    expect(allAnalytics.topCues[0]).toEqual({ cue: 'knee_valgus', count: 1 });
    expect(allAnalytics.banister.hasRecentDose).toBe(true);
    expect(allAnalytics.projectionDays[6].dose).toBe(12); // Today's squat volume
    expect(allAnalytics.projectionDays[4].dose).toBe(10); // D-2 shoulder press volume

    const filtered = computeHistoryAnalytics(sessions, { filterExerciseId: 'shoulder_press', now });
    expect(filtered.metrics.totalWorkouts).toBe(1);
    expect(filtered.metrics.totalReps).toBe(10);
  });

  it('handles empty session list cleanly without errors and reports idle verdict', () => {
    const emptyAnalytics = computeHistoryAnalytics([]);
    expect(emptyAnalytics.metrics.totalWorkouts).toBe(0);
    expect(emptyAnalytics.metrics.accuracy).toBe(100);
    expect(emptyAnalytics.banister.hasRecentDose).toBe(false);
    expect(emptyAnalytics.verdict.status).toBe('idle');
    for (const day of emptyAnalytics.projectionDays) {
      expect(day.performance).toBe(0);
    }
  });

  it('persists appended sessions and honors cleared state in clientStorage', async () => {
    await clearSessions();
    let stored = await readStorage('sessions');
    expect(stored.cleared).toBe(true);
    expect(stored.sessions).toHaveLength(0);

    await appendSession({
      exerciseId: 'squat',
      exerciseName: 'Barbell Squat',
      repsCounted: 10,
      invalidReps: 1,
      durationSec: 38,
      formScore: 91
    });

    stored = await readStorage('sessions');
    expect(stored.cleared).toBe(false);
    expect(stored.sessions).toHaveLength(1);
    expect(stored.sessions[0].exerciseId).toBe('squat');
    expect(typeof stored.sessions[0].timestamp).toBe('number');

    const demo = buildDemoSessions();
    expect(demo).toHaveLength(4);
  });
});
