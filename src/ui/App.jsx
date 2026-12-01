import React, { useState } from 'react';
import Header from './components/Header.jsx';
import Sidebar, { NAVIGATION_ITEMS } from './components/Sidebar.jsx';
import CoachView from './views/Coach/CoachView.jsx';
import PlannerView from './views/Planner/PlannerView.jsx';
import PostureView from './views/Posture/PostureView.jsx';
import CardioView from './views/Cardio/CardioView.jsx';
import NutritionView from './views/Nutrition/NutritionView.jsx';
import HistoryView from './views/History/HistoryView.jsx';
import SettingsView from './views/Settings/SettingsView.jsx';

export default function App() {
  const [activeView, setActiveView] = useState('coach');

  const currentNav = NAVIGATION_ITEMS.find((item) => item.id === activeView) || NAVIGATION_ITEMS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Header activeViewTitle={currentNav.label} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar activeView={activeView} onViewChange={setActiveView} />

        <main
          style={{
            flex: 1,
            backgroundColor: 'var(--bg-base)',
            overflowY: 'auto',
            padding: 'var(--space-4) var(--space-6)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)'
          }}
        >
          {activeView === 'coach' ? (
            <CoachView />
          ) : activeView === 'planner' ? (
            <PlannerView />
          ) : activeView === 'posture' ? (
            <PostureView />
          ) : activeView === 'cardio' ? (
            <CardioView />
          ) : activeView === 'nutrition' ? (
            <NutritionView />
          ) : activeView === 'history' ? (
            <HistoryView />
          ) : activeView === 'settings' ? (
            <SettingsView />
          ) : null}
        </main>
      </div>
    </div>
  );
}
