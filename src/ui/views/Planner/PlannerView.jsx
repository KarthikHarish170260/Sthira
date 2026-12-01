import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  GitFork, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Sliders, 
  Info,
  Sparkles
} from 'lucide-react';
import { WeeklyPlannerEngine, SPLIT_TEMPLATES } from '../../../core/planner/engine.js';
import ConflictGraphView from './ConflictGraphView.jsx';
import WeeklyCalendarView from './WeeklyCalendarView.jsx';

export default function PlannerView() {
  const [splitType, setSplitType] = useState('UPPER_LOWER');
  const [availableDaysCount, setAvailableDaysCount] = useState(4);
  const [blockedDays, setBlockedDays] = useState([7]); // Default block Sunday (7)
  const [activeTab, setActiveTab] = useState('both'); // 'both', 'calendar', 'graph'
  const [manualSchedule, setManualSchedule] = useState(null);

  // Run Graph Coloring & Combinatorics Planner Engine
  const planResult = useMemo(() => {
    return WeeklyPlannerEngine.generateWeeklyPlan({
      splitType,
      availableDaysCount,
      blockedDays
    });
  }, [splitType, availableDaysCount, blockedDays]);

  // Current active schedule (manual overrides or auto-generated DSATUR coloring)
  const currentSchedule = manualSchedule || planResult.assignedSchedule;

  // Real-time discrete constraint re-validation on manual moves
  const validationResult = useMemo(() => {
    return WeeklyPlannerEngine.validateScheduleAssignment(planResult.graph, currentSchedule);
  }, [planResult.graph, currentSchedule]);

  const handleMoveSession = (sessionId, targetDay) => {
    setManualSchedule((prev) => {
      const base = prev || { ...planResult.assignedSchedule };
      return {
        ...base,
        [sessionId]: targetDay
      };
    });
  };

  const handleResetToAuto = () => {
    setManualSchedule(null);
  };

  const toggleBlockedDay = (dayIndex) => {
    setBlockedDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex]
    );
    setManualSchedule(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Configuration Controls Bar */}
      <div
        className="sthira-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-3) var(--space-4)',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          {/* Split Selector */}
          <div>
            <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
              Training Split Model
            </label>
            <select
              value={splitType}
              onChange={(e) => {
                setSplitType(e.target.value);
                setManualSchedule(null);
              }}
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-sm)',
                fontWeight: 600
              }}
            >
              {Object.values(SPLIT_TEMPLATES).map((tmpl) => (
                <option key={tmpl.id} value={tmpl.id}>
                  {tmpl.name}
                </option>
              ))}
            </select>
          </div>

          {/* Available Days Selector */}
          <div>
            <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
              Available Days per Week: <strong>{availableDaysCount}</strong>
            </label>
            <input
              type="range"
              min="2"
              max="7"
              value={availableDaysCount}
              onChange={(e) => {
                setAvailableDaysCount(Number(e.target.value));
                setManualSchedule(null);
              }}
              style={{ width: '120px', cursor: 'pointer' }}
            />
          </div>

          {/* Blocked Days Toggle */}
          <div>
            <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
              Blocked Rest Days
            </label>
            <div style={{ display: 'flex', gap: '3px' }}>
              {[
                { idx: 1, label: 'M' },
                { idx: 2, label: 'T' },
                { idx: 3, label: 'W' },
                { idx: 4, label: 'T' },
                { idx: 5, label: 'F' },
                { idx: 6, label: 'S' },
                { idx: 7, label: 'S' }
              ].map((d) => {
                const isBlocked = blockedDays.includes(d.idx);
                return (
                  <button
                    key={d.idx}
                    onClick={() => toggleBlockedDay(d.idx)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '10px',
                      fontWeight: 700,
                      backgroundColor: isBlocked ? 'var(--color-warning)' : 'var(--bg-surface)',
                      color: isBlocked ? 'var(--text-inverse)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-card)'
                    }}
                    title={`Toggle ${d.label}`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* View Layout Tabs */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {manualSchedule && (
            <button
              onClick={handleResetToAuto}
              className="badge badge-health"
              style={{ cursor: 'pointer', padding: '6px 10px' }}
            >
              Reset to DSATUR Optimal
            </button>
          )}

          <div style={{ display: 'flex', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: '2px', border: '1px solid var(--border-subtle)' }}>
            <button
              onClick={() => setActiveTab('both')}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: activeTab === 'both' ? 'var(--bg-active)' : 'transparent',
                color: activeTab === 'both' ? 'var(--color-health)' : 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              Split View
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: activeTab === 'calendar' ? 'var(--bg-active)' : 'transparent',
                color: activeTab === 'calendar' ? 'var(--color-health)' : 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              Calendar
            </button>
            <button
              onClick={() => setActiveTab('graph')}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: activeTab === 'graph' ? 'var(--bg-active)' : 'transparent',
                color: activeTab === 'graph' ? 'var(--color-health)' : 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600
              }}
            >
              Conflict Graph
            </button>
          </div>
        </div>
      </div>

      {/* Discrete Mathematics Feasibility & Combinatorics Status HUD */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-3)',
          flexShrink: 0
        }}
      >
        <div className="sthira-card" style={{ padding: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Graph Chromatic Number &chi;(G)</span>
          <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-math)', marginTop: '2px' }}>
            &chi;(G) = {planResult.chromaticNumber}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Min days needed for proper coloring
          </span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Effective Available Days (k)</span>
          <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-health)', marginTop: '2px' }}>
            k = {planResult.effectiveDays}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            {blockedDays.length} day(s) blocked
          </span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Valid Plan Count P(G, k)</span>
          <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: planResult.totalValidPlansCount > 0 ? 'var(--color-success)' : 'var(--color-error)', marginTop: '2px' }}>
            {planResult.totalValidPlansCount}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Deletion-contraction evaluations
          </span>
        </div>

        <div className="sthira-card" style={{ padding: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Pigeonhole Pre-Check</span>
          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: planResult.pigeonholeCheck.passes ? 'var(--color-success)' : 'var(--color-error)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {planResult.pigeonholeCheck.passes ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {planResult.pigeonholeCheck.passes ? 'Capacity Satisfied' : 'Pigeonhole Violation'}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
            {planResult.sessions.length} sessions in {planResult.effectiveDays} slots
          </span>
        </div>
      </div>

      {/* Infeasibility Diagnostic Banner with Minimal Conflicting Subgraph */}
      {!planResult.isFeasible && (
        <div
          style={{
            padding: 'var(--space-4)',
            backgroundColor: 'var(--color-error-bg)',
            border: '1px solid var(--color-error)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-error)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontWeight: 700 }}>
            <AlertCircle size={20} />
            <span>Infeasible Weekly Schedule: Chromatic Number &chi;(G) = {planResult.chromaticNumber} Exceeds Available Days k = {planResult.effectiveDays}</span>
          </div>
          <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
            <strong>Minimal Conflicting Subgraph:</strong> The following sessions form an irreducible conflict clique: {planResult.minimalConflict?.minimalConflictVertices.join(', ')}. No proper graph coloring exists for these sessions with only {planResult.effectiveDays} available day slots.
          </p>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
            <strong>Recommendation:</strong> Increase available days or unblock a rest day to make k &ge; {planResult.chromaticNumber}.
          </div>
        </div>
      )}

      {/* Main Workspace Display */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', flex: 1, minHeight: 0 }}>
        {(activeTab === 'both' || activeTab === 'calendar') && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <WeeklyCalendarView
              sessions={planResult.sessions}
              schedule={currentSchedule}
              validationResult={validationResult}
              onMoveSession={handleMoveSession}
              blockedDays={blockedDays}
            />
          </div>
        )}

        {(activeTab === 'both' || activeTab === 'graph') && (
          <div style={{ width: activeTab === 'both' ? '420px' : '100%', flexShrink: 0 }}>
            <ConflictGraphView
              graph={planResult.graph}
              layout={planResult.layout}
              assignedSchedule={currentSchedule}
              minimalConflict={planResult.minimalConflict}
            />
          </div>
        )}
      </div>
    </div>
  );
}
