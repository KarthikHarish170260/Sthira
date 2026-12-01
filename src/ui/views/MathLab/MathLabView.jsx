import React, { useState } from 'react';
import AutomataExplorer from './AutomataExplorer.jsx';
import LogicExplorer from './LogicExplorer.jsx';
import RelationsExplorer from './RelationsExplorer.jsx';
import GraphExplorer from './GraphExplorer.jsx';
import RecurrenceExplorer from './RecurrenceExplorer.jsx';
import ModularExplorer from './ModularExplorer.jsx';
import { 
  Binary, 
  GitBranch, 
  Cpu, 
  Share2, 
  TrendingUp, 
  Calendar 
} from 'lucide-react';

const LAB_MODULES = [
  { id: 'automata', label: '1. Finite Automata', icon: GitBranch, description: 'DFA Rep Counting & State Minimization' },
  { id: 'logic', label: '2. Logic & SAT', icon: Cpu, description: 'Truth Tables, CNF & DPLL Backtracking' },
  { id: 'relations', label: '3. Relations & Posets', icon: Binary, description: 'Boolean Matrices, Warshall & Hasse Posets' },
  { id: 'graphs', label: '4 & 5. Graph Coloring', icon: Share2, description: 'DSATUR Coloring & Chromatic Polynomial' },
  { id: 'recurrences', label: '6. Recurrences', icon: TrendingUp, description: 'Characteristic Equation & Banister Model' },
  { id: 'modular', label: '7. Modular Cycles', icon: Calendar, description: 'Mesocycles, Bézout & Cayley Tables' }
];

export default function MathLabView() {
  const [activeModule, setActiveModule] = useState('automata');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          borderLeft: '4px solid var(--color-math)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
            Discrete Mathematics Interactive Laboratory
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Interactive mathematical explorers demonstrating the core discrete foundations powering Sthira's offline engine.
          </p>
        </div>
      </div>

      {/* Module Selector Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-2)',
          backgroundColor: 'var(--bg-surface)',
          padding: 'var(--space-2)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-card)',
          overflowX: 'auto'
        }}
      >
        {LAB_MODULES.map((mod) => {
          const Icon = mod.icon;
          const isActive = activeModule === mod.id;

          return (
            <button
              key={mod.id}
              onClick={() => setActiveModule(mod.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-4)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: isActive ? 'var(--bg-active)' : 'transparent',
                color: isActive ? 'var(--color-math)' : 'var(--text-secondary)',
                border: isActive ? '1px solid var(--color-math)' : '1px solid transparent',
                fontWeight: isActive ? 600 : 500,
                fontSize: 'var(--text-xs)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={14} />
              <span>{mod.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Module Explorer Panel */}
      <div>
        {activeModule === 'automata' && <AutomataExplorer />}
        {activeModule === 'logic' && <LogicExplorer />}
        {activeModule === 'relations' && <RelationsExplorer />}
        {activeModule === 'graphs' && <GraphExplorer />}
        {activeModule === 'recurrences' && <RecurrenceExplorer />}
        {activeModule === 'modular' && <ModularExplorer />}
      </div>
    </div>
  );
}