import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const PercentageCalculator = () => {
  const [mode, setMode] = useState('basic');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [result, setResult] = useState(null);

  const modes = [
    { id: 'basic', label: 'X% of Y', desc: 'What is X% of Y?' },
    { id: 'isWhat', label: 'X is what % of Y', desc: 'X is what percent of Y?' },
    { id: 'change', label: '% Change', desc: 'Percent change from X to Y' },
    { id: 'increase', label: '% Increase/Decrease', desc: 'Increase or decrease X by Y%' },
    { id: 'tip', label: '💡 Tip Calculator', desc: 'Calculate tip & split bill' },
    { id: 'margin', label: '📊 Margin vs Markup', desc: 'Profit margin and markup' },
  ];

  const calculate = () => {
    const x = parseFloat(a), y = parseFloat(b);
    if (isNaN(x) || isNaN(y)) return;
    let res = {};
    switch (mode) {
      case 'basic':
        res = { answer: `${x}% of ${y} = ${((x / 100) * y).toFixed(4)}`, value: ((x / 100) * y).toFixed(4) };
        break;
      case 'isWhat':
        res = { answer: `${x} is ${((x / y) * 100).toFixed(4)}% of ${y}`, value: ((x / y) * 100).toFixed(4) + '%' };
        break;
      case 'change':
        const change = ((y - x) / Math.abs(x)) * 100;
        res = { answer: `Change from ${x} to ${y} = ${change.toFixed(4)}%`, value: change.toFixed(4) + '%', direction: change >= 0 ? '📈 Increase' : '📉 Decrease' };
        break;
      case 'increase':
        const incVal = x + (x * y / 100);
        const decVal = x - (x * y / 100);
        res = { answer: `${x} + ${y}% = ${incVal.toFixed(4)}\n${x} - ${y}% = ${decVal.toFixed(4)}`, increased: incVal.toFixed(4), decreased: decVal.toFixed(4) };
        break;
      case 'tip':
        const tip = x * y / 100;
        res = { answer: `Tip: $${tip.toFixed(2)} | Total: $${(x + tip).toFixed(2)}`, bill: x, tip: tip.toFixed(2), total: (x + tip).toFixed(2), perPerson2: ((x + tip) / 2).toFixed(2), perPerson3: ((x + tip) / 3).toFixed(2), perPerson4: ((x + tip) / 4).toFixed(2) };
        break;
      case 'margin':
        const margin = ((y - x) / y) * 100;
        const markup = ((y - x) / x) * 100;
        res = { answer: `Margin: ${margin.toFixed(2)}% | Markup: ${markup.toFixed(2)}%`, cost: x, price: y, profit: (y - x).toFixed(2), margin: margin.toFixed(2), markup: markup.toFixed(2) };
        break;
      default: break;
    }
    setResult(res);
  };

  const labels = {
    basic: ['Percentage (%)', 'Number'], isWhat: ['Value (X)', 'Total (Y)'],
    change: ['From', 'To'], increase: ['Number', 'Percentage (%)'],
    tip: ['Bill Amount ($)', 'Tip Percentage (%)'], margin: ['Cost Price ($)', 'Selling Price ($)']
  };

  return (
    <ToolPage title="Percentage Calculator" description="Solve any percentage problem: basic, change, increase/decrease, tip, and margin calculations." icon="🔢" color="#8b5cf6">
      <div className="tool-workspace">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '1rem' }}>
          {modes.map(m => (
            <button key={m.id} className={`pro-seg-btn ${mode === m.id ? 'active' : ''}`} onClick={() => { setMode(m.id); setResult(null); }}>
              {m.label}
            </button>
          ))}
        </div>

        <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1rem' }}>{modes.find(m => m.id === mode).desc}</p>

        <div className="calc-field-row">
          <div className="calc-field">
            <label>{labels[mode][0]}</label>
            <input type="number" value={a} onChange={e => setA(e.target.value)} className="calc-num-input" placeholder="Enter value" />
          </div>
          <div className="calc-field">
            <label>{labels[mode][1]}</label>
            <input type="number" value={b} onChange={e => setB(e.target.value)} className="calc-num-input" placeholder="Enter value" />
          </div>
        </div>
        <button className="btn btn-primary" onClick={calculate}>🔢 Calculate</button>

        {result && (
          <div className="calc-results">
            <div className="calc-hero-card" style={{ borderColor: '#8b5cf6' }}>
              <div className="calc-hero-age">
                <span className="calc-big-num">{result.value || result.answer.split('\n')[0]}</span>
                {result.direction && <span className="calc-big-label">{result.direction}</span>}
              </div>
            </div>

            {mode === 'increase' && (
              <div className="calc-grid">
                <div className="calc-stat"><span className="calc-stat-num" style={{ color: '#22c55e' }}>📈 {result.increased}</span><span>After Increase</span></div>
                <div className="calc-stat"><span className="calc-stat-num" style={{ color: '#ef4444' }}>📉 {result.decreased}</span><span>After Decrease</span></div>
              </div>
            )}

            {mode === 'tip' && (
              <div className="calc-grid">
                <div className="calc-stat"><span className="calc-stat-num">${result.tip}</span><span>Tip Amount</span></div>
                <div className="calc-stat"><span className="calc-stat-num">${result.total}</span><span>Total</span></div>
                <div className="calc-stat"><span className="calc-stat-num">${result.perPerson2}</span><span>Split 2 ways</span></div>
                <div className="calc-stat"><span className="calc-stat-num">${result.perPerson4}</span><span>Split 4 ways</span></div>
              </div>
            )}

            {mode === 'margin' && (
              <div className="calc-grid">
                <div className="calc-stat"><span className="calc-stat-num">${result.profit}</span><span>Profit</span></div>
                <div className="calc-stat"><span className="calc-stat-num">{result.margin}%</span><span>Profit Margin</span></div>
                <div className="calc-stat"><span className="calc-stat-num">{result.markup}%</span><span>Markup</span></div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default PercentageCalculator;
