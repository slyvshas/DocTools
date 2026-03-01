import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const BmiCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [result, setResult] = useState(null);

  const calculate = () => {
    let w, h;
    if (unit === 'metric') {
      w = parseFloat(weight);
      h = parseFloat(height) / 100;
    } else {
      w = parseFloat(weight) * 0.453592;
      h = (parseFloat(heightFt || 0) * 12 + parseFloat(heightIn || 0)) * 0.0254;
    }
    if (!w || !h || w <= 0 || h <= 0) return;

    const bmi = w / (h * h);
    const bmiRound = Math.round(bmi * 10) / 10;

    let category, color, advice;
    if (bmi < 16) { category = 'Severe Thinness'; color = '#dc2626'; advice = 'You are severely underweight. Please consult a healthcare professional.'; }
    else if (bmi < 17) { category = 'Moderate Thinness'; color = '#ea580c'; advice = 'You are underweight. Consider increasing caloric intake with nutrient-rich foods.'; }
    else if (bmi < 18.5) { category = 'Mild Thinness'; color = '#f59e0b'; advice = 'You are slightly underweight. A balanced diet with healthy fats may help.'; }
    else if (bmi < 25) { category = 'Normal Weight'; color = '#16a34a'; advice = 'Great! You are at a healthy weight. Maintain your balanced lifestyle.'; }
    else if (bmi < 30) { category = 'Overweight'; color = '#f59e0b'; advice = 'You are overweight. Regular exercise and a balanced diet are recommended.'; }
    else if (bmi < 35) { category = 'Obese Class I'; color = '#ea580c'; advice = 'You are in the obese range. Consider consulting a healthcare professional.'; }
    else if (bmi < 40) { category = 'Obese Class II'; color = '#dc2626'; advice = 'You are severely obese. Medical guidance is strongly recommended.'; }
    else { category = 'Obese Class III'; color = '#991b1b'; advice = 'Extreme obesity. Please seek medical attention for a personalized plan.'; }

    const idealMin = 18.5 * h * h;
    const idealMax = 24.9 * h * h;
    const ponderalIndex = Math.round((w / (h * h * h)) * 10) / 10;

    setResult({ bmi: bmiRound, category, color, advice, idealMin: Math.round(idealMin * 10) / 10, idealMax: Math.round(idealMax * 10) / 10, ponderalIndex, weightKg: Math.round(w * 10) / 10, heightM: Math.round(h * 100) / 100 });
  };

  const bmiScale = [
    { label: 'Severe Thin', max: 16, color: '#dc2626' },
    { label: 'Mod. Thin', max: 17, color: '#ea580c' },
    { label: 'Mild Thin', max: 18.5, color: '#f59e0b' },
    { label: 'Normal', max: 25, color: '#16a34a' },
    { label: 'Overweight', max: 30, color: '#f59e0b' },
    { label: 'Obese I', max: 35, color: '#ea580c' },
    { label: 'Obese II', max: 40, color: '#dc2626' },
    { label: 'Obese III', max: 50, color: '#991b1b' },
  ];

  return (
    <ToolPage title="BMI Calculator" description="Calculate your Body Mass Index, ideal weight range, and get personalized health advice." icon="⚖️" color="#16a34a">
      <div className="tool-workspace">
        <div className="calc-inputs">
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${unit === 'metric' ? 'active' : ''}`} onClick={() => setUnit('metric')}>Metric (kg/cm)</button>
            <button className={`pro-seg-btn ${unit === 'imperial' ? 'active' : ''}`} onClick={() => setUnit('imperial')}>Imperial (lb/ft)</button>
          </div>

          <div className="calc-field-row">
            <div className="calc-field">
              <label>⚖️ Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
              <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={unit === 'metric' ? '70' : '154'} className="calc-num-input" />
            </div>
            {unit === 'metric' ? (
              <div className="calc-field">
                <label>📏 Height (cm)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="175" className="calc-num-input" />
              </div>
            ) : (
              <>
                <div className="calc-field">
                  <label>📏 Feet</label>
                  <input type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} placeholder="5" className="calc-num-input" />
                </div>
                <div className="calc-field">
                  <label>📏 Inches</label>
                  <input type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} placeholder="9" className="calc-num-input" />
                </div>
              </>
            )}
          </div>

          <div className="calc-field-row">
            <div className="calc-field">
              <label>🎂 Age (optional)</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="25" className="calc-num-input" />
            </div>
            <div className="calc-field">
              <label>👤 Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="calc-select">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <button className="btn btn-primary" onClick={calculate}>⚖️ Calculate BMI</button>
        </div>

        {result && (
          <div className="calc-results">
            <div className="bmi-hero" style={{ borderColor: result.color }}>
              <div className="bmi-score" style={{ color: result.color }}>{result.bmi}</div>
              <div className="bmi-category" style={{ color: result.color }}>{result.category}</div>
              <p className="bmi-advice">{result.advice}</p>
            </div>

            <div className="bmi-scale">
              {bmiScale.map((s, i) => (
                <div key={i} className="bmi-scale-segment" style={{ background: s.color + '20', borderBottom: `3px solid ${s.color}` }}>
                  <span className="bmi-scale-label">{s.label}</span>
                  <span className="bmi-scale-num">&lt;{s.max}</span>
                </div>
              ))}
              {result && (
                <div className="bmi-scale-marker" style={{ left: `${Math.min(Math.max((result.bmi / 50) * 100, 2), 98)}%` }}>
                  <span>▼</span>
                  <span>{result.bmi}</span>
                </div>
              )}
            </div>

            <div className="calc-grid">
              <div className="calc-stat"><span className="calc-stat-num">{result.idealMin} - {result.idealMax}</span><span>Ideal Weight (kg)</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.ponderalIndex}</span><span>Ponderal Index</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.weightKg} kg</span><span>Your Weight</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.heightM} m</span><span>Your Height</span></div>
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default BmiCalculator;
