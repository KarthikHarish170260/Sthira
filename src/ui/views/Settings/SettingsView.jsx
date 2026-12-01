import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Sliders, 
  Camera, 
  Volume2, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  RotateCcw,
  Sparkles
} from 'lucide-react';
import CalibrationWizard from './CalibrationWizard.jsx';

export default function SettingsView() {
  const [showWizard, setShowWizard] = useState(false);
  const [hudEnabled, setHudEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [calibrations, setCalibrations] = useState({
    squat: { lowThreshold: 90, highThreshold: 160, hysteresisBand: 5 },
    bicep_curl: { lowThreshold: 50, highThreshold: 145, hysteresisBand: 5 },
    shoulder_press: { lowThreshold: 90, highThreshold: 155, hysteresisBand: 5 },
    deadlift: { lowThreshold: 100, highThreshold: 160, hysteresisBand: 5 }
  });
  const [saveStatus, setSaveStatus] = useState('');

  // Load persisted settings
  useEffect(() => {
    async function loadSettings() {
      try {
        if (typeof window !== 'undefined' && window.sthiraApi?.storage) {
          const res = await window.sthiraApi.storage.get('settings');
          if (res) {
            if (res.hudEnabled !== undefined) setHudEnabled(res.hudEnabled);
            if (res.audioEnabled !== undefined) setAudioEnabled(res.audioEnabled);
            if (res.calibration) {
              setCalibrations((prev) => ({ ...prev, ...res.calibration }));
            }
          }
        }
      } catch (err) {
        console.warn('[SettingsView] Failed to load settings from storage:', err);
      }
    }
    loadSettings();
  }, []);

  // Save settings change
  const saveSettings = async (updated) => {
    setSaveStatus('Saving...');
    try {
      if (typeof window !== 'undefined' && window.sthiraApi?.storage) {
        await window.sthiraApi.storage.set('settings', updated);
      }
      setSaveStatus('Saved atomically!');
      setTimeout(() => setSaveStatus(''), 2000);
    } catch (err) {
      console.warn('[SettingsView] Failed to save settings:', err);
      setSaveStatus('Error saving');
    }
  };

  const handleToggleHud = () => {
    const nextVal = !hudEnabled;
    setHudEnabled(nextVal);
    saveSettings({ hudEnabled: nextVal, audioEnabled, calibration: calibrations });
  };

  const handleToggleAudio = () => {
    const nextVal = !audioEnabled;
    setAudioEnabled(nextVal);
    saveSettings({ hudEnabled, audioEnabled: nextVal, calibration: calibrations });
  };

  const handleCalibrationSaved = async (newCalib) => {
    const updated = {
      ...calibrations,
      [newCalib.exerciseId]: {
        lowThreshold: newCalib.lowThreshold,
        highThreshold: newCalib.highThreshold,
        hysteresisBand: newCalib.hysteresisBand
      }
    };
    setCalibrations(updated);
    await saveSettings({ hudEnabled, audioEnabled, calibration: updated });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Banner */}
      <div className="sthira-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="badge badge-health">System Configuration</span>
            <span className="badge badge-math">Biomechanical Personalization</span>
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
            Settings & Calibration
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Manage camera feeds, audio cues, performance telemetry, and personalize joint angle Schmitt triggers.
          </p>
        </div>

        {saveStatus && (
          <span className="badge badge-success" style={{ fontSize: 'var(--text-xs)' }}>
            <CheckCircle2 size={12} style={{ marginRight: '4px' }} /> {saveStatus}
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Left Column: Calibration & Thresholds */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Sliders size={20} color="var(--color-health)" />
              <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Personalized Joint Thresholds</h2>
            </div>
            <button
              onClick={() => setShowWizard(true)}
              className="btn btn-primary"
              style={{ fontSize: 'var(--text-xs)', padding: 'var(--space-2) var(--space-3)' }}
            >
              <Sparkles size={12} style={{ marginRight: '4px' }} /> Run 2-Rep Wizard
            </button>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Thresholds [&theta;_low, &theta;_high] dictate the Schmitt-trigger hysteresis states for rep counting.
          </p>

          <div style={{ border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <table style={{ width: '100%', fontSize: 'var(--text-xs)', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: 'var(--bg-surface)' }}>
                <tr>
                  <th style={{ padding: '8px' }}>Exercise</th>
                  <th style={{ padding: '8px' }}>Inflection &theta;_low</th>
                  <th style={{ padding: '8px' }}>Extension &theta;_high</th>
                  <th style={{ padding: '8px' }}>Hysteresis Band</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(calibrations).map(([exId, cal]) => (
                  <tr key={exId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '8px', fontWeight: 600, textTransform: 'capitalize' }}>
                      {exId.replace('_', ' ')}
                    </td>
                    <td style={{ padding: '8px', color: 'var(--color-health)', fontWeight: 700 }}>
                      {cal.lowThreshold}&deg;
                    </td>
                    <td style={{ padding: '8px', color: 'var(--color-math)', fontWeight: 700 }}>
                      {cal.highThreshold}&deg;
                    </td>
                    <td style={{ padding: '8px', color: 'var(--text-muted)' }}>
                      &plusmn;{cal.hysteresisBand}&deg;
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Audio, HUD & Privacy Settings */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Activity size={20} color="var(--color-math)" />
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Coach Engine Preferences</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {/* HUD Toggle */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div>
                <strong style={{ fontSize: 'var(--text-sm)' }}>Performance HUD</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Display real-time FPS, inference latency (ms), and frame drops.
                </p>
              </div>
              <input
                type="checkbox"
                checked={hudEnabled}
                onChange={handleToggleHud}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

            {/* Audio Feedback Toggle */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div>
                <strong style={{ fontSize: 'var(--text-sm)' }}>Audio & Speech Feedback</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Synthetic Web Audio rep chime and offline speech synthesis coaching cues.
                </p>
              </div>
              <input
                type="checkbox"
                checked={audioEnabled}
                onChange={handleToggleAudio}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

            {/* Privacy Architecture Guarantee Card */}
            <div style={{
              padding: 'var(--space-4)',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-success)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <ShieldCheck size={18} color="var(--color-success)" />
                <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)' }}>
                  100% Offline & Ephemeral Privacy Architecture
                </strong>
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Video frames are strictly processed in volatile GPU memory and immediately dereferenced. No raw video or images are ever persisted or transmitted over any network socket.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Calibration Wizard Modal */}
      {showWizard && (
        <CalibrationWizard
          onClose={() => setShowWizard(false)}
          onSaveCalibration={handleCalibrationSaved}
        />
      )}
    </div>
  );
}