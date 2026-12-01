import React from 'react';
import { 
  PlayCircle, 
  Calendar, 
  Scan, 
  HeartPulse, 
  Flame, 
  History, 
  Settings 
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  { id: 'coach', label: 'Coach', icon: PlayCircle, subtitle: 'Automata Rep Counter' },
  { id: 'planner', label: 'Planner', icon: Calendar, subtitle: 'Weekly Split Schedule' },
  { id: 'posture', label: 'Posture Screen', icon: Scan, subtitle: 'ROM & Ergonomics' },
  { id: 'cardio', label: 'Cardio Zones', icon: HeartPulse, subtitle: 'Karvonen & VO2 Max' },
  { id: 'nutrition', label: 'Fuel & Nutrition', icon: Flame, subtitle: 'TDEE, Macros & Water' },
  { id: 'history', label: 'History & Analytics', icon: History, subtitle: 'Training Volume & Fatigue' },
  { id: 'settings', label: 'Settings', icon: Settings, subtitle: 'Calibration & Camera' }
];

export default function Sidebar({ activeView, onViewChange }) {
  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-card)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'var(--space-4) var(--space-3)',
        flexShrink: 0
      }}
      aria-label="Main Navigation"
    >
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              style={{
                width: '100%',
                padding: 'var(--space-3) var(--space-3)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isActive ? 'var(--bg-active)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                borderLeft: isActive ? '3px solid var(--color-health)' : '3px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                textAlign: 'left',
                justifyContent: 'flex-start',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                size={20}
                color={isActive ? 'var(--color-health)' : 'var(--text-muted)'}
                style={{ flexShrink: 0 }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: isActive ? 600 : 500, lineHeight: 1.2 }}>
                  {item.label}
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                  {item.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Sthira Wellness Core Info */}
      <div
        style={{
          padding: 'var(--space-3)',
          backgroundColor: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-secondary)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', marginBottom: 'var(--space-1)', fontWeight: 600, color: 'var(--color-health)' }}>
          <span>Preventive Conditioning</span>
        </div>
        <p style={{ lineHeight: 1.4, color: 'var(--text-muted)' }}>
          Movement Verification &bull; Posture &bull; Recovery &bull; Nutrition &bull; 100% Offline
        </p>
      </div>
    </aside>
  );
}
