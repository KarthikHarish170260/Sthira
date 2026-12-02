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

class ViewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.viewKey !== this.props.viewKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="sthira-card" style={{ padding: 'var(--space-6)', borderColor: 'var(--color-error)' }}>
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--color-error)' }}>
            View Recovery Mode
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
            {this.state.error.message || 'An unexpected error occurred rendering this view.'}
          </p>
          <button
            className="btn btn-secondary"
            style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-xs)' }}
            onClick={() => this.setState({ error: null })}
          >
            Retry View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
          <ViewErrorBoundary viewKey={activeView}>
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
          </ViewErrorBoundary>
        </main>
      </div>
    </div>
  );
}
