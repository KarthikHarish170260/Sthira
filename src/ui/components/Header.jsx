import React from 'react';
import { WifiOff } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Header({ activeViewTitle }) {
  return (
    <header
      style={{
        height: '48px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-4)',
        flexShrink: 0
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Logo size={26} />
          <span style={{ fontSize: 'var(--text-base)', fontWeight: 700, letterSpacing: '-0.01em' }}>
            Sthira
          </span>
        </div>

        <div style={{ height: '18px', width: '1px', backgroundColor: 'var(--border-subtle)', margin: '0 var(--space-1)' }} />

        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {activeViewTitle}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span
          className="badge"
          style={{
            fontSize: '11px',
            padding: '2px 8px',
            backgroundColor: 'transparent',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
          title="Fully air-gapped offline system"
        >
          <WifiOff size={11} />
          Offline
        </span>
      </div>
    </header>
  );
}