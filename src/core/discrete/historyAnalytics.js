/**
 * @file historyAnalytics.js
 * @description Pure analytics & Banister impulse-response projection helpers for History & Analytics view.
 */

import { Recurrences } from './recurrences.js';
import { normalizeSession } from '../storage/clientStorage.js';

function getLocalMidnightMs(epochMs) {
  const d = new Date(epochMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * Computes filtered metrics, exercise breakdowns, and the 14-day Banister fitness-fatigue projection.
 *
 * @param {Array<object>} rawSessions
 * @param {object} [options]
 * @param {string} [options.filterExerciseId='all']
 * @param {number} [options.now=Date.now()]
 * @param {number} [options.tauFitness=42]
 * @param {number} [options.tauFatigue=7]
 */
export function computeHistoryAnalytics(
  rawSessions = [],
  { filterExerciseId = 'all', now = Date.now(), tauFitness = 42, tauFatigue = 7 } = {}
) {
  const normalized = (Array.isArray(rawSessions) ? rawSessions : [])
    .map((s, idx) => normalizeSession(s, idx))
    .sort((a, b) => b.timestamp - a.timestamp);

  const filteredSessions =
    filterExerciseId === 'all'
      ? normalized
      : normalized.filter((s) => s.exerciseId === filterExerciseId);

  const totalWorkouts = filteredSessions.length;
  const totalReps = filteredSessions.reduce((acc, s) => acc + s.repsCounted, 0);
  const totalInvalid = filteredSessions.reduce((acc, s) => acc + s.invalidReps, 0);
  const totalDurationSec = filteredSessions.reduce((acc, s) => acc + s.durationSec, 0);
  const totalAttempts = totalReps + totalInvalid;
  const accuracy = totalAttempts > 0 ? Math.round((totalReps / totalAttempts) * 100) : 100;
  const avgScore =
    totalWorkouts > 0
      ? Math.round(filteredSessions.reduce((acc, s) => acc + s.formScore, 0) / totalWorkouts)
      : 0;

  // Per-exercise volume breakdown
  const breakdownMap = new Map();
  for (const s of normalized) {
    const prev = breakdownMap.get(s.exerciseId) || {
      exerciseId: s.exerciseId,
      exerciseName: s.exerciseName,
      sessions: 0,
      reps: 0,
      avgScoreSum: 0
    };
    prev.sessions += 1;
    prev.reps += s.repsCounted;
    prev.avgScoreSum += s.formScore;
    breakdownMap.set(s.exerciseId, prev);
  }
  const exerciseBreakdown = Array.from(breakdownMap.values())
    .map((item) => ({
      exerciseId: item.exerciseId,
      exerciseName: item.exerciseName,
      sessions: item.sessions,
      reps: item.reps,
      avgScore: Math.round(item.avgScoreSum / item.sessions)
    }))
    .sort((a, b) => b.reps - a.reps);

  // Cue frequency across filtered sessions
  const cueCounts = new Map();
  for (const s of filteredSessions) {
    for (const cue of s.cuesTriggered) {
      cueCounts.set(cue, (cueCounts.get(cue) || 0) + 1);
    }
  }
  const topCues = Array.from(cueCounts.entries())
    .map(([cue, count]) => ({ cue, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Map sessions from the active filter (or all if selected) onto the past 7 calendar days [D-6 .. Today]
  // Index 6 = Today, Indices 7..13 = projected rest/recovery days [D+1 .. D+7]
  const todayMidnight = getLocalMidnightMs(now);
  const dailyVolume = Array.from({ length: 14 }, () => 0);

  for (const s of filteredSessions) {
    const sessMidnight = getLocalMidnightMs(s.timestamp);
    const daysAgo = Math.round((todayMidnight - sessMidnight) / 86400000);
    if (daysAgo >= 0 && daysAgo < 7) {
      const idx = 6 - daysAgo;
      const dose = Math.max(s.repsCounted, s.durationSec > 0 ? 5 : 0);
      dailyVolume[idx] += dose;
    }
  }

  const hasRecentDose = dailyVolume.slice(0, 7).some((v) => v > 0);
  const banister = Recurrences.banisterModel({
    dailyTrainingDose: dailyVolume,
    tauFitness,
    tauFatigue
  });

  const maxAbsPerf = Math.max(
    10,
    ...banister.days.map((d) => Math.abs(d.performance))
  );

  const projectionDays = banister.days.map((pt, idx) => {
    const offset = idx - 6;
    const label = offset === 0 ? 'Today' : offset < 0 ? `D${offset}` : `D+${offset}`;
    return {
      ...pt,
      index: idx,
      label,
      isToday: idx === 6,
      isFuture: idx > 6,
      normalizedMagnitude: Math.round((Math.abs(pt.performance) / maxAbsPerf) * 100)
    };
  });

  const day14 = projectionDays[projectionDays.length - 1] || { performance: 0 };
  let verdict;
  if (!hasRecentDose) {
    verdict = {
      status: 'idle',
      title: 'No Training Dose in Past 7 Days',
      message:
        'Complete and save a set in the Coach view to populate your 14-day fitness-fatigue supercompensation projection.'
    };
  } else if (banister.overtrainingRisk) {
    verdict = {
      status: 'warning',
      title: 'Acute Fatigue Exceeds Threshold (fₜ ≥ 2.5 × Fₜ)',
      message: `Current fatigue (${banister.currentFatigue.toFixed(1)}) is elevated relative to chronic fitness (${banister.currentFitness.toFixed(1)}). Readiness rebounds positive by day ${banister.peakPerformanceDay} (+${banister.maxPerformance.toFixed(1)}).`
    };
  } else if (banister.currentPerformance >= 0) {
    verdict = {
      status: 'optimal',
      title: 'Supercompensation & High Readiness Window',
      message: `Chronic fitness (${banister.currentFitness.toFixed(1)}) outweighs acute fatigue (${banister.currentFatigue.toFixed(1)}), yielding net preparedness +${banister.currentPerformance.toFixed(1)} today.`
    };
  } else {
    const reboundDay = projectionDays.find((d) => d.index > 6 && d.performance >= 0);
    verdict = {
      status: 'recovering',
      title: 'Productive Overload Adaptation',
      message: reboundDay
        ? `Fatigue ratio remains safe (fₜ < 2.5 × Fₜ). Preparedness crosses positive on ${reboundDay.label} and reaches +${day14.performance.toFixed(1)} by Day 14.`
        : `Training load preserves an upward fitness trajectory (${banister.currentFitness.toFixed(1)}) without crossing the overtraining threshold.`
    };
  }

  return {
    sessions: normalized,
    filteredSessions,
    metrics: {
      totalWorkouts,
      totalReps,
      totalInvalid,
      totalDurationSec,
      accuracy,
      avgScore
    },
    exerciseBreakdown,
    topCues,
    projectionDays,
    banister: {
      currentFitness: banister.currentFitness,
      currentFatigue: banister.currentFatigue,
      currentPerformance: banister.currentPerformance,
      peakPerformanceDay: banister.peakPerformanceDay,
      maxPerformance: banister.maxPerformance,
      overtrainingRisk: banister.overtrainingRisk,
      maxAbsPerf,
      hasRecentDose
    },
    verdict
  };
}
