/**
 * @file engine.js
 * @description Constraint-Based Weekly Workout Planner Engine.
 * Formulates weekly planning as an exact Graph Vertex Coloring problem.
 * Vertices = training sessions; Edges = muscle recovery (48h separation) and user-blocked conflicts.
 * Colors = weekly day slots. Employs DSATUR, exact backtracking, chromatic polynomial plan counting,
 * and minimal conflicting subgraph extraction for infeasibility diagnosis.
 */

import { Graph, GraphColoring, computeForceLayout } from '../discrete/graphs.js';
import { Combinatorics } from '../discrete/combinatorics.js';
import { ModularArithmetic } from '../discrete/modular.js';

export const SPLIT_TEMPLATES = {
  FULL_BODY: {
    id: 'FULL_BODY',
    name: 'Full Body Compound (SDG 3 Health Foundation)',
    sessions: [
      { id: 'FB_A', name: 'Full Body A', primaryMuscles: ['quadriceps', 'chest', 'back'], exercises: ['squat', 'pushup', 'shoulder_press'] },
      { id: 'FB_B', name: 'Full Body B', primaryMuscles: ['hamstrings', 'shoulders', 'biceps_brachii'], exercises: ['deadlift', 'bicep_curl', 'shoulder_press'] },
      { id: 'FB_C', name: 'Full Body C', primaryMuscles: ['quadriceps', 'chest', 'back'], exercises: ['squat', 'deadlift', 'pushup'] }
    ]
  },
  UPPER_LOWER: {
    id: 'UPPER_LOWER',
    name: 'Upper / Lower Overload Split',
    sessions: [
      { id: 'Upper_1', name: 'Upper Body A', primaryMuscles: ['chest', 'back', 'biceps_brachii'], exercises: ['shoulder_press', 'pushup', 'bicep_curl'] },
      { id: 'Lower_1', name: 'Lower Body A', primaryMuscles: ['quadriceps', 'gluteus_maximus'], exercises: ['squat', 'deadlift'] },
      { id: 'Upper_2', name: 'Upper Body B', primaryMuscles: ['chest', 'back', 'biceps_brachii'], exercises: ['shoulder_press', 'pushup', 'bicep_curl'] },
      { id: 'Lower_2', name: 'Lower Body B', primaryMuscles: ['quadriceps', 'gluteus_maximus'], exercises: ['deadlift', 'squat'] }
    ]
  },
  PUSH_PULL_LEGS: {
    id: 'PUSH_PULL_LEGS',
    name: 'Push / Pull / Legs Hypertrophy Split',
    sessions: [
      { id: 'Push_A', name: 'Push A (Chest/Shoulders)', primaryMuscles: ['chest', 'triceps', 'shoulders'], exercises: ['shoulder_press', 'pushup'] },
      { id: 'Pull_A', name: 'Pull A (Back/Biceps)', primaryMuscles: ['back', 'biceps_brachii'], exercises: ['deadlift', 'bicep_curl'] },
      { id: 'Legs_A', name: 'Legs A (Quads/Glutes)', primaryMuscles: ['quadriceps', 'gluteus_maximus'], exercises: ['squat', 'deadlift'] },
      { id: 'Push_B', name: 'Push B (Chest/Shoulders)', primaryMuscles: ['chest', 'triceps', 'shoulders'], exercises: ['shoulder_press', 'pushup'] },
      { id: 'Pull_B', name: 'Pull B (Back/Biceps)', primaryMuscles: ['back', 'biceps_brachii'], exercises: ['deadlift', 'bicep_curl'] },
      { id: 'Legs_B', name: 'Legs B (Quads/Glutes)', primaryMuscles: ['quadriceps', 'gluteus_maximus'], exercises: ['squat', 'deadlift'] }
    ]
  }
};

export class WeeklyPlannerEngine {
  /**
   * Builds the conflict graph for a set of workout sessions.
   * Two sessions have a conflict edge if:
   * 1. They share a primary muscle group (requires 48h recovery separation).
   * 2. Direct pairing conflict specified by the user or program rules.
   *
   * @param {Array<{ id: string, name: string, primaryMuscles: string[] }>} sessions
   * @param {Array<[string, string]>} [additionalConflicts=[]]
   * @returns {Graph} Conflict Graph G = (V, E)
   */
  static buildConflictGraph(sessions, additionalConflicts = []) {
    const vertices = sessions.map((s) => s.id);
    const graph = new Graph(vertices);

    // 1. Muscle Recovery Conflicts (sessions sharing same primary muscle group cannot be on same day)
    for (let i = 0; i < sessions.length; i++) {
      for (let j = i + 1; j < sessions.length; j++) {
        const sA = sessions[i];
        const sB = sessions[j];

        const sharedMuscle = sA.primaryMuscles.some((m) => sB.primaryMuscles.includes(m));
        if (sharedMuscle) {
          graph.addEdge(sA.id, sB.id);
        }
      }
    }

    // 2. Additional user / program conflicts
    for (const [u, v] of additionalConflicts) {
      if (graph.vertices.includes(u) && graph.vertices.includes(v)) {
        graph.addEdge(u, v);
      }
    }

    return graph;
  }

  /**
   * Solves weekly schedule planning using graph coloring.
   *
   * @param {object} params
   * @param {string} [params.splitType='UPPER_LOWER']
   * @param {number} [params.availableDaysCount=4] - Total available training days in week (k <= 7)
   * @param {number[]} [params.blockedDays=[]] - 0 = Sunday, 1 = Monday, ..., 6 = Saturday
   * @param {Array<[string, string]>} [params.customConflicts=[]]
   * @returns {{
   *   isFeasible: boolean,
   *   chromaticNumber: number,
   *   totalValidPlansCount: number,
   *   assignedSchedule: Record<string, number>,
   *   graph: Graph,
   *   layout: Record<string, { x: number, y: number }>,
   *   minimalConflict: object | null,
   *   pigeonholeCheck: object
   * }}
   */
  static generateWeeklyPlan({
    splitType = 'UPPER_LOWER',
    availableDaysCount = 4,
    blockedDays = [],
    customConflicts = []
  }) {
    const template = SPLIT_TEMPLATES[splitType] || SPLIT_TEMPLATES.UPPER_LOWER;
    const sessions = template.sessions;

    // Effective available training days: limited by total days in week minus blocked days
    const unblockedDaysInWeek = Math.max(1, 7 - blockedDays.length);
    const effectiveDays = Math.min(availableDaysCount, unblockedDaysInWeek);
    const pigeonholeCheck = Combinatorics.pigeonholePreCheck(sessions.length, effectiveDays, 1);

    // Build Conflict Graph
    const graph = this.buildConflictGraph(sessions, customConflicts);

    // Compute Chromatic Number chi(G)
    const exact = GraphColoring.exactChromaticNumber(graph);
    const chromaticNumber = exact.chromaticNumber;

    // Count exact valid plans using Chromatic Polynomial P(G, k)
    const totalValidPlansCount = Combinatorics.countValidColorings(graph, effectiveDays);

    // Schedule feasibility requires BOTH:
    // 1. Graph chromatic number <= effective available days (no recovery edge conflicts)
    // 2. Pigeonhole principle satisfied (sessions.length <= effectiveDays * maxPerDay)
    const isFeasible = chromaticNumber <= effectiveDays && pigeonholeCheck.passes;

    let minimalConflict = null;
    let assignedSchedule = {};

    if (isFeasible) {
      assignedSchedule = exact.optimalColoring;
    } else {
      minimalConflict = GraphColoring.findMinimalConflictingSubgraph(graph, effectiveDays);
      if (!pigeonholeCheck.passes && minimalConflict.minimalConflictVertices.length === 0) {
        minimalConflict = {
          isFeasible: false,
          minimalConflictVertices: sessions.map((s) => s.id),
          minimalConflictEdges: graph.getEdges(),
          reason: pigeonholeCheck.reason
        };
      }
    }

    // 2D Force-Directed Layout for visualization
    const layout = computeForceLayout(graph, 500, 320, 50);

    return {
      isFeasible,
      chromaticNumber,
      effectiveDays,
      totalValidPlansCount,
      assignedSchedule,
      graph,
      layout,
      minimalConflict,
      pigeonholeCheck,
      sessions
    };
  }

  /**
   * Re-validates a user's manual schedule assignment.
   * Checks whether any two conflicting sessions share the same day slot or violate 48h separation.
   *
   * @param {Graph} graph
   * @param {Record<string, number>} schedule - Mapping session ID -> day slot (1 to 7)
   * @returns {{ valid: boolean, conflictingPairs: Array<[string, string]>, violations: string[] }}
   */
  static validateScheduleAssignment(graph, schedule) {
    const conflictingPairs = [];
    const violations = [];

    for (const [u, v] of graph.getEdges()) {
      const dayU = schedule[u];
      const dayV = schedule[v];

      if (dayU !== undefined && dayV !== undefined) {
        // Condition 1: Same day collision (Proper coloring violation)
        if (dayU === dayV) {
          conflictingPairs.push([u, v]);
          violations.push(`Same-Day Conflict: "${u}" and "${v}" cannot be trained on Day ${dayU} (shares primary muscle groups).`);
        }

        // Condition 2: Adjacent day collision (48h recovery violation for same muscle group)
        const dayDiff = Math.abs(dayU - dayV);
        if (dayDiff === 1 || dayDiff === 6) { // adjacent or Sunday-Monday wrap
          violations.push(`48h Recovery Warning: "${u}" and "${v}" are scheduled on consecutive days (Day ${dayU} and Day ${dayV}). An extra recovery day is recommended.`);
        }
      }
    }

    return {
      valid: conflictingPairs.length === 0,
      conflictingPairs,
      violations
    };
  }
}
