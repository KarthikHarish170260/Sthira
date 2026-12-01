import React, { useState, useMemo } from 'react';
import { 
  Flame, 
  Droplets, 
  PieChart, 
  Scale, 
  Zap, 
  Check, 
  RotateCcw, 
  Plus, 
  Minus,
  Sparkles,
  Info
} from 'lucide-react';

export default function NutritionView() {
  // Biometric & Metabolic Inputs
  const [weightKg, setWeightKg] = useState(75);
  const [heightCm, setHeightCm] = useState(178);
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('male');
  const [activityLevel, setActivityLevel] = useState(1.55); // Moderate (3-5x/wk)
  const [fitnessGoal, setFitnessGoal] = useState('hypertrophy'); // 'hypertrophy', 'fat_loss', 'maintenance'
  const [workoutDurationMin, setWorkoutDurationMin] = useState(45);

  // Daily Water Tracker (glasses of 250ml)
  const [waterGlasses, setWaterGlasses] = useState(4);

  // Compute TDEE, Macros, and Electrolyte Needs
  const plan = useMemo(() => {
    // Mifflin-St Jeor Equation for Basal Metabolic Rate (BMR)
    let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
    if (gender === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    const tdee = Math.round(bmr * activityLevel);

    // Goal adjustment
    let targetCalories = tdee;
    if (fitnessGoal === 'hypertrophy') {
      targetCalories += 350; // Lean surplus
    } else if (fitnessGoal === 'fat_loss') {
      targetCalories -= 450; // Moderate sustainable deficit
    }

    // Macronutrient Partitioning
    // Protein: 2.0g per kg of bodyweight
    const proteinGrams = Math.round(weightKg * 2.0);
    const proteinCalories = proteinGrams * 4;

    // Fat: 25% of total caloric intake
    const fatCalories = Math.round(targetCalories * 0.25);
    const fatGrams = Math.round(fatCalories / 9);

    // Carbohydrates: Remainder of calories
    const carbCalories = Math.max(0, targetCalories - (proteinCalories + fatCalories));
    const carbGrams = Math.round(carbCalories / 4);

    // Workout Sweat & Electrolyte Estimation
    // Average sweat rate ~0.75 L/hour of moderate exercise
    const workoutSweatLiters = Number(((workoutDurationMin / 60) * 0.8).toFixed(2));
    const baselineWaterMl = Math.round(weightKg * 35); // 35 ml/kg baseline
    const totalWaterMl = Math.round(baselineWaterMl + workoutSweatLiters * 1000);
    const totalGlassesTarget = Math.round(totalWaterMl / 250);

    // Electrolyte replacement per liter of sweat lost
    const sodiumMg = Math.round(workoutSweatLiters * 800); // 800mg Na per L sweat
    const potassiumMg = Math.round(workoutSweatLiters * 200); // 200mg K per L sweat
    const magnesiumMg = Math.round(workoutSweatLiters * 45); // 45mg Mg per L sweat

    return {
      bmr: Math.round(bmr),
      tdee,
      targetCalories,
      proteinGrams,
      proteinCalories,
      fatGrams,
      fatCalories,
      carbGrams,
      carbCalories,
      workoutSweatLiters,
      totalWaterMl,
      totalGlassesTarget,
      sodiumMg,
      potassiumMg,
      magnesiumMg
    };
  }, [weightKg, heightCm, age, gender, activityLevel, fitnessGoal, workoutDurationMin]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Top Banner */}
      <div
        className="sthira-card"
        style={{
          borderLeft: '4px solid var(--color-warning)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-3) var(--space-4)'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={20} color="var(--color-warning)" />
            Metabolic Fuel, Macro Partitioning & Hydration Engine
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginTop: '2px' }}>
            Evidence-based TDEE calculation, sports-nutrition macronutrient targets, and exercise sweat/electrolyte recovery.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Target Daily Energy</span>
          <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--color-warning)' }}>
            {plan.targetCalories} <span style={{ fontSize: '11px', fontWeight: 500 }}>kcal / day</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Biometric Inputs (Left) + Macros & Hydration (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 'var(--space-4)', flex: 1, minHeight: 0 }}>
        {/* Left Column: Biometrics & Goal Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', overflowY: 'auto' }}>
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Individualized Body Composition
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Body Weight (kg)
                </label>
                <input
                  type="number"
                  min="35"
                  max="200"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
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
                  Stature Height (cm)
                </label>
                <input
                  type="number"
                  min="120"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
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

            {/* Gender and Goal Selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Biological Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600
                  }}
                >
                  <option value="male">Male (Mifflin +5)</option>
                  <option value="female">Female (Mifflin -161)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Primary Fitness Goal
                </label>
                <select
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600
                  }}
                >
                  <option value="hypertrophy">Muscle Gain (+350 kcal)</option>
                  <option value="fat_loss">Fat Shred (-450 kcal)</option>
                  <option value="maintenance">Maintenance (Equilibrium)</option>
                </select>
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Weekly Physical Activity Factor
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(Number(e.target.value))}
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--space-2)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600
                }}
              >
                <option value={1.2}>Sedentary (Desk Job, Little/No Exercise)</option>
                <option value={1.375}>Lightly Active (Training 1-3 days/week)</option>
                <option value={1.55}>Moderately Active (Training 3-5 days/week)</option>
                <option value={1.725}>Very Active (Hard Exercise 6-7 days/week)</option>
                <option value={1.9}>Athletic / Hard Physical Job</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-xs)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Basal BMR: <strong>{plan.bmr} kcal</strong></span>
              <span style={{ color: 'var(--text-muted)' }}>Maintenance TDEE: <strong>{plan.tdee} kcal</strong></span>
            </div>
          </div>

          {/* Workout Sweat Loss & Electrolyte Estimator */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Session Sweat & Electrolyte Loss
            </h2>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Workout Duration</span>
                <span style={{ fontWeight: 700, color: 'var(--color-health)' }}>{workoutDurationMin} minutes</span>
              </div>
              <input
                type="range"
                min="15"
                max="120"
                step="5"
                value={workoutDurationMin}
                onChange={(e) => setWorkoutDurationMin(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-health)' }}
              />
            </div>

            {/* Electrolyte Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
              <div style={{ padding: 'var(--space-2)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Sodium (Na+)</div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: '#38bdf8' }}>{plan.sodiumMg} mg</div>
              </div>
              <div style={{ padding: 'var(--space-2)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Potassium (K+)</div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: '#a78bfa' }}>{plan.potassiumMg} mg</div>
              </div>
              <div style={{ padding: 'var(--space-2)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Magnesium (Mg)</div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: '#34d399' }}>{plan.magnesiumMg} mg</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Macronutrient Breakdown & Live Water Tracker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', overflowY: 'auto' }}>
          {/* Macronutrient Partitioning Cards */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
              Target Macronutrient Partitioning
            </h2>

            {/* Protein */}
            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                borderLeft: '4px solid #ef4444',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                  Protein (Muscle Protein Synthesis)
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>2.0g per kg bodyweight &bull; 4 kcal/g</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: '#ef4444' }}>
                  {plan.proteinGrams}g
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{plan.proteinCalories} kcal</div>
              </div>
            </div>

            {/* Carbohydrates */}
            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                borderLeft: '4px solid #06b6d4',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                  Carbohydrates (Muscular Glycogen Fuel)
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>High-energy complex glycogens &bull; 4 kcal/g</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: '#06b6d4' }}>
                  {plan.carbGrams}g
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{plan.carbCalories} kcal</div>
              </div>
            </div>

            {/* Healthy Lipids */}
            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                borderLeft: '4px solid #f59e0b',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                  Fats & Essential Lipids
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Endocrine hormone balance &bull; 9 kcal/g</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: '#f59e0b' }}>
                  {plan.fatGrams}g
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{plan.fatCalories} kcal</div>
              </div>
            </div>
          </div>

          {/* Daily Hydration Glass Tracker */}
          <div className="sthira-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Daily Hydration Station
                </h2>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Target: <strong>{plan.totalWaterMl} mL</strong> (~{plan.totalGlassesTarget} glasses)
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <button
                  onClick={() => setWaterGlasses((v) => Math.max(0, v - 1))}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                  title="Remove glass"
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-health)' }}>
                  {waterGlasses} / {plan.totalGlassesTarget}
                </span>
                <button
                  onClick={() => setWaterGlasses((v) => v + 1)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-health)',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer'
                  }}
                  title="Drink glass (250ml)"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Interactive Glasses Visual Grid */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {Array.from({ length: Math.max(plan.totalGlassesTarget, waterGlasses) }).map((_, idx) => {
                const isDrunk = idx < waterGlasses;
                return (
                  <button
                    key={idx}
                    onClick={() => setWaterGlasses(idx + 1)}
                    style={{
                      width: '32px',
                      height: '40px',
                      borderRadius: '4px 4px 8px 8px',
                      border: isDrunk ? '1px solid #38bdf8' : '1px dashed var(--border-card)',
                      backgroundColor: isDrunk ? 'rgba(56, 189, 248, 0.25)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                    title={`Glass ${idx + 1} (250ml)`}
                  >
                    <Droplets size={14} color={isDrunk ? '#38bdf8' : 'var(--text-muted)'} />
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Total Logged: <strong>{waterGlasses * 250} mL</strong> ({Math.round(((waterGlasses * 250) / plan.totalWaterMl) * 100)}% of daily target)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
