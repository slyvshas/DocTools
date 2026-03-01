import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const LoanCalculator = () => {
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('7');
  const [years, setYears] = useState('15');
  const [type, setType] = useState('home');
  const [result, setResult] = useState(null);

  const calculate = () => {
    const P = parseFloat(amount);
    const annualRate = parseFloat(rate);
    const n = parseFloat(years);
    if (!P || !annualRate || !n) return;

    const r = annualRate / 100 / 12;
    const totalMonths = n * 12;
    const emi = r > 0 ? P * r * Math.pow(1 + r, totalMonths) / (Math.pow(1 + r, totalMonths) - 1) : P / totalMonths;
    const totalPayment = emi * totalMonths;
    const totalInterest = totalPayment - P;

    // Amortization schedule (yearly summary)
    const schedule = [];
    let balance = P;
    for (let year = 1; year <= n; year++) {
      let yearInterest = 0, yearPrincipal = 0;
      for (let m = 0; m < 12; m++) {
        const interestPart = balance * r;
        const principalPart = emi - interestPart;
        yearInterest += interestPart;
        yearPrincipal += principalPart;
        balance -= principalPart;
      }
      schedule.push({ year, principal: yearPrincipal, interest: yearInterest, balance: Math.max(balance, 0) });
    }

    setResult({ emi: Math.round(emi), totalPayment: Math.round(totalPayment), totalInterest: Math.round(totalInterest), principal: P, interestPercent: ((totalInterest / totalPayment) * 100).toFixed(1), schedule });
  };

  const presets = [
    { type: 'home', label: '🏠 Home Loan', amount: '300000', rate: '7', years: '20' },
    { type: 'car', label: '🚗 Car Loan', amount: '25000', rate: '5.5', years: '5' },
    { type: 'personal', label: '💳 Personal', amount: '10000', rate: '12', years: '3' },
    { type: 'education', label: '🎓 Education', amount: '50000', rate: '6', years: '10' },
  ];

  const fmt = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <ToolPage title="Loan / EMI Calculator" description="Calculate monthly EMI, total interest, and view a year-by-year amortization schedule." icon="🏦" color="#0891b2">
      <div className="tool-workspace">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '1rem' }}>
          {presets.map((p) => (
            <button key={p.type} className={`pro-seg-btn ${type === p.type ? 'active' : ''}`} onClick={() => { setType(p.type); setAmount(p.amount); setRate(p.rate); setYears(p.years); }}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="calc-inputs">
          <div className="calc-field-row">
            <div className="calc-field">
              <label>💰 Loan Amount ($)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="calc-num-input" />
            </div>
            <div className="calc-field">
              <label>📈 Interest Rate (% / year)</label>
              <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className="calc-num-input" />
            </div>
            <div className="calc-field">
              <label>📅 Loan Term (years)</label>
              <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className="calc-num-input" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={calculate}>🏦 Calculate EMI</button>
        </div>

        {result && (
          <div className="calc-results">
            <div className="calc-hero-card" style={{ borderColor: '#0891b2' }}>
              <div className="calc-hero-age">
                <span className="calc-big-num">{fmt(result.emi)}</span>
                <span className="calc-big-label">Monthly EMI</span>
              </div>
            </div>

            <div className="calc-grid">
              <div className="calc-stat"><span className="calc-stat-num">{fmt(result.principal)}</span><span>Principal Amount</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{fmt(result.totalInterest)}</span><span>Total Interest</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{fmt(result.totalPayment)}</span><span>Total Payment</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.interestPercent}%</span><span>Interest %</span></div>
            </div>

            {/* Visual Breakdown Bar */}
            <div className="loan-breakdown">
              <h3>Payment Breakdown</h3>
              <div className="loan-bar">
                <div className="loan-bar-principal" style={{ width: `${(result.principal / result.totalPayment) * 100}%` }}>
                  Principal {((result.principal / result.totalPayment) * 100).toFixed(0)}%
                </div>
                <div className="loan-bar-interest" style={{ width: `${(result.totalInterest / result.totalPayment) * 100}%` }}>
                  Interest {result.interestPercent}%
                </div>
              </div>
            </div>

            {/* Amortization Table */}
            <div className="loan-schedule">
              <h3>📊 Year-by-Year Amortization</h3>
              <div className="loan-table">
                <div className="loan-table-header">
                  <span>Year</span><span>Principal</span><span>Interest</span><span>Balance</span>
                </div>
                {result.schedule.map((row) => (
                  <div key={row.year} className="loan-table-row">
                    <span>{row.year}</span>
                    <span>{fmt(Math.round(row.principal))}</span>
                    <span>{fmt(Math.round(row.interest))}</span>
                    <span>{fmt(Math.round(row.balance))}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default LoanCalculator;
