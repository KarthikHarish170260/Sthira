import { describe, it, expect } from 'vitest';
import { WeeklyPlannerEngine, SPLIT_TEMPLATES } from '../../src/core/planner/engine.js';

describe('Planner Engine: Graph Coloring & Weekly Schedule Generation', () => {
  it('builds conflict graph based on shared primary muscle groups', () => {
    const sessions = [
      { id: 'S1', name: 'Legs A', primaryMuscles: ['quadriceps', 'gluteus_maximus'] },
      { id: 'S2', name: 'Upper A', primaryMuscles: ['chest', 'back'] },
      { id: 'S3', name: 'Legs B', primaryMuscles: ['quadriceps', 'hamstrings'] }
    ];

    const graph = WeeklyPlannerEngine.buildConflictGraph(sessions);
    // S1 and S3 share quadriceps -> must have conflict edge
    expect(graph.hasEdge('S1', 'S3')).toBe(true);
    // S1 and S2 share no muscles -> no conflict edge
    expect(graph.hasEdge('S1', 'S2')).toBe(false);
    expect(graph.hasEdge('S2', 'S3')).toBe(false);
  });

  it('generates feasible schedule for Upper/Lower split across 4 days', () => {
    const plan = WeeklyPlannerEngine.generateWeeklyPlan({
      splitType: 'UPPER_LOWER',
      availableDaysCount: 4,
      blockedDays: [7] // Sunday blocked -> 6 remaining days
    });

    expect(plan.isFeasible).toBe(true);
    expect(plan.chromaticNumber).toBe(2); // Upper/Lower bipartite graph has chi = 2
    expect(plan.totalValidPlansCount).toBeGreaterThan(0);
    expect(Object.keys(plan.assignedSchedule).length).toBe(4);

    // Verify all assigned colors are proper: no two conflicting sessions share a day
    const validation = WeeklyPlannerEngine.validateScheduleAssignment(plan.graph, plan.assignedSchedule);
    expect(validation.valid).toBe(true);
    expect(validation.conflictingPairs).toEqual([]);
  });

  it('detects infeasible schedule and extracts minimal conflicting subgraph', () => {
    // 3 mutually conflicting sessions sharing quadriceps form K3 triangle (chi = 3)
    const customConflicts = [
      ['Upper_1', 'Lower_1'],
      ['Lower_1', 'Upper_2'],
      ['Upper_1', 'Upper_2']
    ]; // Creates K3 triangle between Upper_1, Lower_1, Upper_2

    const plan = WeeklyPlannerEngine.generateWeeklyPlan({
      splitType: 'UPPER_LOWER',
      availableDaysCount: 2,
      blockedDays: [],
      customConflicts
    });

    expect(plan.isFeasible).toBe(false);
    expect(plan.chromaticNumber).toBeGreaterThanOrEqual(3);
    expect(plan.minimalConflict).toBeDefined();
    expect(plan.minimalConflict.isFeasible).toBe(false);
    expect(plan.minimalConflict.minimalConflictVertices.length).toBeGreaterThan(0);
  });

  it('re-validates manual swaps and catches same-day collisions', () => {
    const sessions = SPLIT_TEMPLATES.UPPER_LOWER.sessions;
    const graph = WeeklyPlannerEngine.buildConflictGraph(sessions);

    // Deliberately assign Upper_1 and Upper_2 (which share chest/back) to the SAME day (Day 1)
    const invalidSchedule = {
      Upper_1: 1,
      Upper_2: 1, // Collision!
      Lower_1: 2,
      Lower_2: 4
    };

    const validation = WeeklyPlannerEngine.validateScheduleAssignment(graph, invalidSchedule);
    expect(validation.valid).toBe(false);
    expect(validation.conflictingPairs).toContainEqual(['Upper_1', 'Upper_2']);
    expect(validation.violations.some((v) => v.includes('Same-Day Conflict'))).toBe(true);
  });
});
