import React, { useState, useMemo } from 'react';
import { 
  Heart, 
  Activity, 
  Flame, 
  Zap, 
  Gauge, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';

export default function CardioView() {
  // Cardiovascular inputs
  const [age, setAge] = useState(25);
  const [restingHr, setRestingHr] = useState(62);
  const [peakHr, setPeakHr] = useState(165);
  const [recovery1MinHr, setRecovery1MinHr] = useState(132);
  const [currentBpm, setCurrentBpm] = useState(138);

  // Compute Karvonen Matrix & Cardiac Metrics
  const metrics = useMemo(() => {
    // Gellish formula: HRmax = 207 - 0.7 * age
    const maxHr = Math.round(207 - 0.7 * age);
    // Heart Rate Reserve: HRR = HRmax - HRrest
    const hrr = Math.max(30, maxHr - restingHr);

    // 5 Karvonen Intensity Zones
    const zones = [
      {
        zone: 1,
        name: 'Active Recovery',
        minBpm: Math.round(restingHr + hrr * 0.5),
        maxBpm: Math.round(restingHr + hrr * 0.6),
        primaryFuel: '90% Lipids (Fat)',
        benefit: 'Capillary proliferation, lactate removal, autonomic restoration',
        color: '#10b981'
      },
      {
        zone: 2,
        name: 'Mitochondrial Base (Zone 2)',
        minBpm: Math.round(restingHr + hrr * 0.6),
        maxBpm: Math.round(restingHr + hrr * 0.7),
        primaryFuel: '70% Lipids, 30% Glycogen',
        benefit: 'Peak fat oxidation, mitochondrial biogenesis, metabolic efficiency',
        color: '#06b6d4'
      },
      {
        zone: 3,
        name: 'Aerobic Tempo',
        minBpm: Math.round(restingHr + hrr * 0.7),
        maxBpm: Math.round(restingHr + hrr * 0.8),
        primaryFuel: '50% Lipids, 50% Glycogen',
        benefit: 'Cardiac output expansion, glycogen utilization efficiency',
        color: '#3b82f6'
      },
      {
        zone: 4,
        name: 'Lactate Threshold',
        minBpm: Math.round(restingHr + hrr * 0.8),
        maxBpm: Math.round(restingHr + hrr * 0.9),
        primaryFuel: '80% Glycogen (Carbs)',
        benefit: 'Raises blood lactate clearance ceiling, sustained high power',
        color: '#f59e0b'
      },
      {
        zone: 5,
        name: 'VO2 Max & Neuromuscular',
        minBpm: Math.round(restingHr + hrr * 0.9),
        maxBpm: maxHr,
        primaryFuel: '95% Anaerobic Glycogen',
        benefit: 'Peak pulmonary stroke volume and high-velocity recruitment',
        color: '#ef4444'
      }
    ];

    // Estimated VO2 Max via Uth-Sørensen Formula: 15.3 * (HRmax / HRrest)
    const vo2Max = Number((15.3 * (maxHr / restingHr)).toFixed(1));

    // 1-Minute Heart Rate Recovery (HRR) drop
    const hrrDrop = peakHr - recovery1MinHr;
    let hrrQuality = 'Fair';
    let hrrColor = 'var(--color-warning)';
    if (hrrDrop >= 30) {
      hrrQuality = 'Elite Parasympathetic Reactivation';
      hrrColor = 'var(--color-success)';
    } else if (hrrDrop >= 20) {
      hrrQuality = 'Strong Vagal Tone';
      hrrColor = 'var(--color-health)';
    } else if (hrrDrop < 12) {
      hrrQuality = 'Blunted Recovery (Fatigue/Overtraining)';
      hrrColor = 'var(--color-danger)';
    }

    // Determine current zone based on currentBpm slider
    let activeZone = zones[0];
    for (const z of zones) {
      if (currentBpm >= z.minBpm && currentBpm <= z.maxBpm) {
        activeZone = z;
        break;
      }
      if (currentBpm > zones[zones.length - 1].maxBpm) {
        activeZone = zones[zones.length - 1];
      }
    }

    return {
      maxHr,
      hrr,
      zones,
      vo2Max,
      hrrDrop,
      hrrQuality,
      hrrColor,
      activeZone
    };
  }, [age, restingHr, peakHr, recovery1MinHr, currentBpm]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          borderLeft: '4px solid var(--color-danger)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-3) var(--space-4)'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Heart size={20} color="var(--color-danger)" />
            Cardiovascular Health & 5-Zone Heart Rate Reserve Matrix
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginTop: '2px' }}>
            Individualized Karvonen cardiac zones, 1-minute vagal heart rate recovery (HRR), and estimated VO2 Max.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated VO2 Max</span>
            <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--color-health)' }}>
              {metrics.vo2Max} <span style={{ fontSize: '11px', fontWeight: 500 }}>mL/kg/min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Layout: Inputs & Summary (Left) + 5-Zone Matrix (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 'var(--space-4)', flex: 1, minHeight: 0 }}>
        {/* Left Column: Biometric Inputs & Vagal Recovery Test */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', overflowY: 'auto' }}>
          {/* Baseline Biometrics Card */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Resting & Cardiac Baselines
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Age (Years)
                </label>
                <input
                  type="number"
                  min="14"
                  max="95"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 700
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Resting HR (BPM)
                </label>
                <input
                  type="number"
                  min="38"
                  max="110"
                  value={restingHr}
                  onChange={(e) => setRestingHr(Number(e.target.value))}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 700
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-xs)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated Max HR: <strong>{metrics.maxHr} BPM</strong></span>
              <span style={{ color: 'var(--text-muted)' }}>Heart Rate Reserve: <strong>{metrics.hrr} BPM</strong></span>
            </div>
          </div>

          {/* 1-Minute Heart Rate Recovery (HRR) Clinical Test */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              1-Minute Post-Exercise HR Recovery
            </h2>

            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Drop in heart rate 60 seconds immediately following vigorous exertion reflects autonomic vagal reactivation and cardiovascular resilience.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Peak Session BPM
                </label>
                <input
                  type="number"
                  min="100"
                  max="220"
                  value={peakHr}
                  onChange={(e) => setPeakHr(Number(e.target.value))}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 700
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  1-Min Post-Set BPM
                </label>
                <input
                  type="number"
                  min="60"
                  max="200"
                  value={recovery1MinHr}
                  onChange={(e) => setRecovery1MinHr(Number(e.target.value))}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 700
                  }}
                />
              </div>
            </div>

            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Cardiac Vagal Drop</div>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: metrics.hrrColor }}>
                  &minus;{metrics.hrrDrop} BPM
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: metrics.hrrColor, fontSize: '11px' }}>
                  {metrics.hrrQuality}
                </span>
              </div>
            </div>
          </div>

          {/* Real-Time Live BPM Substrate Simulator */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-primary)' }}>
                Live Workout Heart Rate Simulator
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 'var(--text-base)', color: metrics.activeZone.color }}>
                {currentBpm} BPM
              </span>
            </div>

            <input
              type="range"
              min={restingHr}
              max={metrics.maxHr}
              value={currentBpm}
              onChange={(e) => setCurrentBpm(Number(e.target.value))}
              style={{ width: '100%', accentColor: metrics.activeZone.color }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span>Rest ({restingHr})</span>
              <span style={{ color: metrics.activeZone.color, fontWeight: 700 }}>
                Zone {metrics.activeZone.zone}: {metrics.activeZone.name}
              </span>
              <span>Max ({metrics.maxHr})</span>
            </div>
          </div>
        </div>

        {/* Right Column: 5 Karvonen Intensity Zones Card */}
        <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', overflowY: 'auto' }}>
          <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
            5-Zone Karvonen Metabolic Matrix
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {metrics.zones.map((z) => {
              const isCurrent = metrics.activeZone.zone === z.zone;
              return (
                <div
                  key={z.zone}
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isCurrent ? 'var(--bg-active)' : 'var(--bg-surface)',
                    borderLeft: `4px solid ${z.color}`,
                    borderTop: isCurrent ? `1px solid ${z.color}` : '1px solid var(--border-card)',
                    borderRight: isCurrent ? `1px solid ${z.color}` : '1px solid var(--border-card)',
                    borderBottom: isCurrent ? `1px solid ${z.color}` : '1px solid var(--border-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 800, color: z.color }}>
                        Zone {z.zone}
                      </span>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {z.name}
                      </span>
                    </div>

                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'var(--text-xs)', color: z.color }}>
                      {z.minBpm} &ndash; {z.maxBpm} BPM
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    <span>Fuel: <strong style={{ color: 'var(--text-secondary)' }}>{z.primaryFuel}</strong></span>
                  </div>

                  <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px', lineHeight: 1.3 }}>
                    {z.benefit}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
