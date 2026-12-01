import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

export default function WellnessDisclaimer() {
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return localStorage.getItem('sthira_disclaimer_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      localStorage.setItem('sthira_disclaimer_dismissed', 'true');
    } catch {
      // Ignored
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'rgba(245, 158, 11, 0.06)',
        borderBottom: '1px solid rgba(245, 158, 11, 0.18)',
        color: 'var(--text-secondary)',
        fontSize: '11px',
        padding: '4px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 100
      }}
      role="alert"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <AlertCircle size={13} color="var(--color-warning)" style={{ flexShrink: 0 }} />
        <span>
          <strong>Wellness Tool:</strong> Sthira is designed for preventive physical fitness and exercise verification. It is not a medical device.
        </span>
      </div>

      <button
        onClick={handleDismiss}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '2px',
          display: 'flex',
          alignItems: 'center'
        }}
        title="Dismiss notice"
        aria-label="Dismiss disclaimer"
      >
        <X size={13} />
      </button>
    </div>
  );
}