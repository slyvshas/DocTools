import { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL BMI & BODY COMPOSITION CALCULATOR
   BMI, BMR, TDEE, Body Fat %, Ideal Weight, Macros, Water Intake
   --------------------------------------------------------------- */

const ACTIVITY_LEVELS = [
  { id: 'sedentary', name: 'Sedentary', desc: 'Little/no exercise, desk job', factor: 1.2, icon: '??' },
  { id: 'light', name: 'Light', desc: '1-3 days/week light exercise', factor: 1.375, icon: '??' },
  { id: 'moderate', name: 'Moderate', desc: '3-5 days/week moderate exercise', factor: 1.55, icon: '??' },
  { id: 'active', name: 'Active', desc: '6-7 days/week hard exercise', factor: 1.725, icon: '??' },
  { id: 'extreme', name: 'Extreme', desc: 'Athlete/2x daily training', factor: 1.9, icon: '???' },
];

const GOALS = [
  { id: 'lose2', name: 'Lose 1kg/week', cals: -1000, icon: '????' },
  { id: 'lose1', name: 'Lose 0.5kg/week', cals: -500, icon: '??' },
  { id: 'maintain', name: 'Maintain', cals: 0, icon: '??' },
  { id: 'gain1', name: 'Gain 0.5kg/week', cals: 500, icon: '??' },
  { id: 'gain2', name: 'Gain 1kg/week', cals: 1000, icon: '????' },
];

const BMI_SCALE = [
  { label: 'Severe Thin', max: 16, color: '#dc2626', advice: 'Severely underweight. Consult a healthcare professional.' },
  { label: 'Mod. Thin', max: 17, color: '#ea580c', advice: 'Underweight. Increase caloric intake with nutrient-rich foods.' },
  { label: 'Mild Thin', max: 18.5, color: '#f59e0b', advice: 'Slightly underweight. A balanced diet with healthy fats may help.' },
  { label: 'Normal', max: 25, color: '#16a34a', advice: 'Healthy weight! Maintain your balanced lifestyle.' },
  { label: 'Overweight', max: 30, color: '#f59e0b', advice: 'Overweight. Regular exercise and balanced diet recommended.' },
  { label: 'Obese I', max: 35, color: '#ea580c', advice: 'Obese. Consider consulting a healthcare professional.' },
  { label: 'Obese II', max: 40, color: '#dc2626', advice: 'Severely obese. Medical guidance strongly recommended.' },
  { label: 'Obese III', max: 50, color: '#991b1b', advice: 'Extreme obesity. Seek medical attention.' },
];

const IDEAL_FORMULAS = [
  { id: 'devine', name: 'Devine', calc: (h, g) => g === 'male' ? 50 + 2.3 * ((h / 2.54) - 60) : 45.5 + 2.3 * ((h / 2.54) - 60) },
  { id: 'robinson', name: 'Robinson', calc: (h, g) => g === 'male' ? 52 + 1.9 * ((h / 2.54) - 60) : 49 + 1.7 * ((h / 2.54) - 60) },
  { id: 'miller', name: 'Miller', calc: (h, g) => g === 'male' ? 56.2 + 1.41 * ((h / 2.54) - 60) : 53.1 + 1.36 * ((h / 2.54) - 60) },
  { id: 'hamwi', name: 'Hamwi', calc: (h, g) => g === 'male' ? 48 + 2.7 * ((h / 2.54) - 60) : 45.5 + 2.2 * ((h / 2.54) - 60) },
];

const BmiCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [activity, setActivity] = useState('moderate');
  const [goal, setGoal] = useState('maintain');
  const [waist, setWaist] = useState('');
  const [neck, setNeck] = useState('');
  const [hip, setHip] = useState('');
  const [tab, setTab] = useState('bmi');
  const [result, setResult] = useState(null);

  const calculate = () => {
    let w, h;
    if (unit === 'metric') {
      w = parseFloat(weight);
      h = parseFloat(height);
    } else {
      w = parseFloat(weight) * 0.453592;
      h = (parseFloat(heightFt || 0) * 12 + parseFloat(heightIn || 0)) * 2.54;
    }
    if (!w || !h || w <= 0 || h <= 0) return;

    const hM = h / 100;
    const bmi = w / (hM * hM);
    const bmiRound = Math.round(bmi * 10) / 10;
    const a = parseInt(age) || 25;

    // BMI Category
    const cat = BMI_SCALE.find(s => bmi < s.max) || BMI_SCALE[BMI_SCALE.length - 1];

    // Ideal weight range (BMI-based)
    const idealMin = Math.round(18.5 * hM * hM * 10) / 10;
    const idealMax = Math.round(24.9 * hM * hM * 10) / 10;

    // Ideal weight formulas
    const idealWeights = IDEAL_FORMULAS.map(f => ({
      name: f.name,
      weight: Math.round(f.calc(h, gender) * 10) / 10,
    }));

    // BMR (Mifflin-St Jeor)
    const bmr = gender === 'male'
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161;

    // TDEE
    const actLevel = ACTIVITY_LEVELS.find(l => l.id === activity) || ACTIVITY_LEVELS[2];
    const tdee = bmr * actLevel.factor;

    // Goal calories
    const goalInfo = GOALS.find(g => g.id === goal) || GOALS[2];
    const goalCals = Math.round(tdee + goalInfo.cals);

    // Macros (40/30/30 split for balanced)
    const macros = {
      protein: Math.round((goalCals * 0.30) / 4),
      carbs: Math.round((goalCals * 0.40) / 4),
      fat: Math.round((goalCals * 0.30) / 9),
    };

    // Body Fat % (Navy Method)
    let bodyFat = null;
    const wCm = parseFloat(waist) || 0;
    const nCm = parseFloat(neck) || 0;
    const hpCm = parseFloat(hip) || 0;
    if (wCm > 0 && nCm > 0) {
      if (gender === 'male') {
        bodyFat = 495 / (1.0324 - 0.19077 * Math.log10(wCm - nCm) + 0.15456 * Math.log10(h)) - 450;
      } else if (hpCm > 0) {
        bodyFat = 495 / (1.29579 - 0.35004 * Math.log10(wCm + hpCm - nCm) + 0.22100 * Math.log10(h)) - 450;
      }
      if (bodyFat !== null) bodyFat = Math.round(bodyFat * 10) / 10;
    }

    // Lean body mass / fat mass
    const fatMass = bodyFat ? Math.round(w * (bodyFat / 100) * 10) / 10 : null;
    const leanMass = bodyFat ? Math.round((w - fatMass) * 10) / 10 : null;

    // Water intake (ml)
    const waterIntake = Math.round(w * 35);

    // Ponderal Index
    const ponderalIndex = Math.round((w / (hM * hM * hM)) * 10) / 10;

    // Weight to lose/gain for normal BMI
    const weightToNormal = bmi >= 25 ? Math.round((w - idealMax) * 10) / 10 : bmi < 18.5 ? Math.round((idealMin - w) * 10) / 10 : 0;

    // Waist-to-height ratio
    const whr = wCm > 0 ? Math.round((wCm / h) * 100) / 100 : null;

    setResult({
      bmi: bmiRound, category: cat.label, color: cat.color, advice: cat.advice,
      idealMin, idealMax, idealWeights, bmr: Math.round(bmr), tdee: Math.round(tdee),
      goalCals, macros, bodyFat, fatMass, leanMass, waterIntake, ponderalIndex,
      weightToNormal, whr, weightKg: Math.round(w * 10) / 10, heightCm: Math.round(h),
    });
  };

  const cardStyle = { padding: '14px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', textAlign: 'center' };
  const valStyle = { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 };
  const labelStyle = { fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 };
  const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 120 };
  const inputStyle = { height: 44, padding: '8px 12px', fontSize: '1rem', borderRadius: 'var(--radius)', border: '1.5px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', width: '100%' };

  const tabs = [
    { id: 'bmi', label: 'BMI & Weight', icon: '??' },
    { id: 'calories', label: 'Calories', icon: '??' },
    { id: 'body', label: 'Body Comp', icon: '???' },
    { id: 'macros', label: 'Macros', icon: '??' },
    { id: 'ideal', label: 'Ideal Weight', icon: '??' },
  ];

  return (
    <ToolPage title="BMI & Body Calculator" description="Professional BMI, BMR, TDEE, body fat %, macros, ideal weight, and water intake calculator." icon="??" color="#16a34a">
      <div className="tool-workspace">
        {/* Input Form */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${unit === 'metric' ? 'active' : ''}`} onClick={() => setUnit('metric')}>Metric (kg/cm)</button>
            <button className={`pro-seg-btn ${unit === 'imperial' ? 'active' : ''}`} onClick={() => setUnit('imperial')}>Imperial (lb/ft)</button>
          </div>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${gender === 'male' ? 'active' : ''}`} onClick={() => setGender('male')}>?? Male</button>
            <button className={`pro-seg-btn ${gender === 'female' ? 'active' : ''}`} onClick={() => setGender('female')}>?? Female</button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
          <div style={fieldStyle}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder={unit === 'metric' ? '70' : '154'} style={inputStyle} />
          </div>
          {unit === 'metric' ? (
            <div style={fieldStyle}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" style={inputStyle} />
            </div>
          ) : (<>
            <div style={fieldStyle}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Feet</label>
              <input type="number" value={heightFt} onChange={e => setHeightFt(e.target.value)} placeholder="5" style={inputStyle} />
            </div>
            <div style={fieldStyle}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Inches</label>
              <input type="number" value={heightIn} onChange={e => setHeightIn(e.target.value)} placeholder="9" style={inputStyle} />
            </div>
          </>)}
          <div style={fieldStyle}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Age</label>
            <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25" style={inputStyle} />
          </div>
        </div>

        {/* Activity Level */}
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>?? Activity Level</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ACTIVITY_LEVELS.map(a => (
              <button key={a.id} className={`pro-seg-btn ${activity === a.id ? 'active' : ''}`} onClick={() => setActivity(a.id)} style={{ fontSize: '0.78rem', padding: '6px 10px' }} title={a.desc}>{a.icon} {a.name}</button>
            ))}
          </div>
        </div>

        {/* Body measurements (optional) */}
        <details style={{ marginBottom: 12 }}>
          <summary style={{ cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>?? Body Measurements (optional — for body fat %)</summary>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 8 }}>
            <div style={fieldStyle}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Waist (cm)</label>
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="80" style={{ ...inputStyle, height: 38, fontSize: '0.9rem' }} />
            </div>
            <div style={fieldStyle}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Neck (cm)</label>
              <input type="number" value={neck} onChange={e => setNeck(e.target.value)} placeholder="38" style={{ ...inputStyle, height: 38, fontSize: '0.9rem' }} />
            </div>
            {gender === 'female' && (
              <div style={fieldStyle}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Hip (cm)</label>
                <input type="number" value={hip} onChange={e => setHip(e.target.value)} placeholder="95" style={{ ...inputStyle, height: 38, fontSize: '0.9rem' }} />
              </div>
            )}
          </div>
        </details>

        {/* Goal */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>?? Goal</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {GOALS.map(g => (
              <button key={g.id} className={`pro-seg-btn ${goal === g.id ? 'active' : ''}`} onClick={() => setGoal(g.id)} style={{ fontSize: '0.78rem', padding: '6px 10px' }}>{g.icon} {g.name}</button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary" onClick={calculate} style={{ width: '100%', height: 48, fontSize: '1rem' }}>?? Calculate Everything</button>

        {result && (<>
          {/* Hero BMI */}
          <div style={{ marginTop: 20, textAlign: 'center', padding: '24px', background: `linear-gradient(135deg, ${result.color}10, ${result.color}05)`, borderRadius: 'var(--radius-xl)', border: `2px solid ${result.color}30` }}>
            <div style={{ fontSize: '3.5rem', fontWeight: 900, color: result.color, lineHeight: 1 }}>{result.bmi}</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: result.color, marginTop: 4 }}>{result.category}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 8 }}>{result.advice}</div>
            {result.weightToNormal > 0 && (
              <div style={{ marginTop: 8, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                {result.bmi >= 25 ? `Lose ${result.weightToNormal} kg to reach normal range` : `Gain ${result.weightToNormal} kg to reach normal range`}
              </div>
            )}
          </div>

          {/* BMI Scale */}
          <div style={{ marginTop: 16, display: 'flex', borderRadius: 'var(--radius)', overflow: 'hidden', position: 'relative', height: 36 }}>
            {BMI_SCALE.map((s, i) => (
              <div key={i} style={{ flex: 1, background: s.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600, color: s.color, borderRight: '1px solid var(--surface)' }}>{s.label}</div>
            ))}
            <div style={{ position: 'absolute', left: `${Math.min(Math.max((result.bmi / 50) * 100, 2), 98)}%`, top: -6, transform: 'translateX(-50%)', fontSize: '0.75rem', fontWeight: 800, color: result.color, textShadow: '0 0 4px var(--surface)', zIndex: 2 }}>? {result.bmi}</div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 16, marginBottom: 12 }}>
            {tabs.map(t => (
              <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>
            ))}
          </div>

          {/* BMI & Weight Tab */}
          {tab === 'bmi' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
              <div style={cardStyle}><div style={valStyle}>{result.bmi}</div><div style={labelStyle}>BMI</div></div>
              <div style={cardStyle}><div style={valStyle}>{result.idealMin}-{result.idealMax}</div><div style={labelStyle}>Ideal Range (kg)</div></div>
              <div style={cardStyle}><div style={valStyle}>{result.ponderalIndex}</div><div style={labelStyle}>Ponderal Index</div></div>
              <div style={cardStyle}><div style={valStyle}>{result.weightKg} kg</div><div style={labelStyle}>Your Weight</div></div>
              <div style={cardStyle}><div style={valStyle}>{result.heightCm} cm</div><div style={labelStyle}>Your Height</div></div>
              {result.whr && <div style={cardStyle}><div style={{ ...valStyle, color: result.whr < 0.5 ? '#16a34a' : result.whr < 0.6 ? '#f59e0b' : '#dc2626' }}>{result.whr}</div><div style={labelStyle}>Waist-Height Ratio</div></div>}
            </div>
          )}

          {/* Calories Tab */}
          {tab === 'calories' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10, marginBottom: 16 }}>
                <div style={cardStyle}><div style={valStyle}>{result.bmr}</div><div style={labelStyle}>BMR (kcal/day)</div></div>
                <div style={cardStyle}><div style={valStyle}>{result.tdee}</div><div style={labelStyle}>TDEE (kcal/day)</div></div>
                <div style={cardStyle}><div style={{ ...valStyle, color: '#16a34a' }}>{result.goalCals}</div><div style={labelStyle}>Goal Calories</div></div>
                <div style={cardStyle}><div style={valStyle}>{result.waterIntake} ml</div><div style={labelStyle}>Water Intake</div></div>
              </div>
              <div style={{ padding: 14, background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', fontSize: '0.82rem' }}>
                <p><strong>BMR</strong> = Basal Metabolic Rate (calories burned at rest)</p>
                <p><strong>TDEE</strong> = Total Daily Energy Expenditure (BMR × activity factor)</p>
                <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>Formula: Mifflin-St Jeor (most accurate for modern populations)</p>
              </div>
            </div>
          )}

          {/* Body Composition Tab */}
          {tab === 'body' && (
            <div>
              {result.bodyFat !== null ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                  <div style={cardStyle}>
                    <div style={{ ...valStyle, color: result.bodyFat < 15 ? '#16a34a' : result.bodyFat < 25 ? '#f59e0b' : '#dc2626' }}>{result.bodyFat}%</div>
                    <div style={labelStyle}>Body Fat %</div>
                  </div>
                  <div style={cardStyle}><div style={valStyle}>{result.fatMass} kg</div><div style={labelStyle}>Fat Mass</div></div>
                  <div style={cardStyle}><div style={valStyle}>{result.leanMass} kg</div><div style={labelStyle}>Lean Mass</div></div>
                  <div style={cardStyle}>
                    <div style={{ width: '100%', height: 12, borderRadius: 6, background: 'var(--surface)', overflow: 'hidden', marginBottom: 4 }}>
                      <div style={{ width: `${Math.min(result.bodyFat, 50)}%`, height: '100%', borderRadius: 6, background: result.bodyFat < 15 ? '#16a34a' : result.bodyFat < 25 ? '#f59e0b' : '#dc2626' }} />
                    </div>
                    <div style={labelStyle}>Fat/Lean Ratio</div>
                  </div>
                </div>
              ) : (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>??</div>
                  <p>Enter waist{gender === 'female' ? ', hip,' : ''} and neck measurements above to calculate body fat %</p>
                  <p style={{ fontSize: '0.78rem', marginTop: 4 }}>Uses the US Navy body fat formula</p>
                </div>
              )}
            </div>
          )}

          {/* Macros Tab */}
          {tab === 'macros' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                {[
                  { name: 'Protein', val: result.macros.protein, unit: 'g', color: '#ef4444', pct: 30, cal: result.macros.protein * 4, icon: '??' },
                  { name: 'Carbs', val: result.macros.carbs, unit: 'g', color: '#f59e0b', pct: 40, cal: result.macros.carbs * 4, icon: '??' },
                  { name: 'Fat', val: result.macros.fat, unit: 'g', color: '#3b82f6', pct: 30, cal: result.macros.fat * 9, icon: '??' },
                ].map((m, i) => (
                  <div key={i} style={{ ...cardStyle, borderTop: `3px solid ${m.color}` }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{m.icon}</div>
                    <div style={valStyle}>{m.val}{m.unit}</div>
                    <div style={labelStyle}>{m.name} ({m.pct}%)</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{m.cal} kcal</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: 12, background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Based on {result.goalCals} kcal/day target with balanced 40/30/30 (carb/protein/fat) split.
              </div>
            </div>
          )}

          {/* Ideal Weight Tab */}
          {tab === 'ideal' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                {result.idealWeights.map((iw, i) => {
                  const diff = Math.round((result.weightKg - iw.weight) * 10) / 10;
                  return (
                    <div key={i} style={{ ...cardStyle, borderLeft: `3px solid ${Math.abs(diff) < 3 ? '#16a34a' : '#f59e0b'}` }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>{iw.name} Formula</div>
                      <div style={valStyle}>{iw.weight} kg</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: diff > 0 ? '#ef4444' : diff < 0 ? '#3b82f6' : '#16a34a', marginTop: 4 }}>
                        {diff > 0 ? `${diff} kg over` : diff < 0 ? `${Math.abs(diff)} kg under` : 'At ideal!'}
                      </div>
                    </div>
                  );
                })}
                <div style={cardStyle}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>BMI-Based Range</div>
                  <div style={valStyle}>{result.idealMin}-{result.idealMax}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>kg (BMI 18.5-24.9)</div>
                </div>
              </div>
            </div>
          )}
        </>)}
      </div>
    </ToolPage>
  );
};

export default BmiCalculator;
