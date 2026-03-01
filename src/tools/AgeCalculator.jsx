import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const AgeCalculator = () => {
  const [birthDate, setBirthDate] = useState('');
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [result, setResult] = useState(null);

  const calculate = () => {
    if (!birthDate) return;
    const birth = new Date(birthDate + 'T00:00:00');
    const target = new Date(targetDate + 'T00:00:00');
    if (birth > target) { setResult({ error: 'Birth date must be before the target date.' }); return; }

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();
    if (days < 0) { months--; const prev = new Date(target.getFullYear(), target.getMonth(), 0); days += prev.getDate(); }
    if (months < 0) { years--; months += 12; }

    const totalMs = target - birth;
    const totalDays = Math.floor(totalMs / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;

    // Next birthday
    let nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday <= target) nextBday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate());
    const daysToNext = Math.ceil((nextBday - target) / 86400000);

    // Day of birth
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const birthDay = dayNames[birth.getDay()];

    // Zodiac
    const zodiac = getZodiac(birth.getMonth() + 1, birth.getDate());
    const chinese = getChineseZodiac(birth.getFullYear());

    // Life milestones
    const milestones = [
      { age: 1000, unit: 'days', date: new Date(birth.getTime() + 1000 * 86400000) },
      { age: 10000, unit: 'days', date: new Date(birth.getTime() + 10000 * 86400000) },
      { age: 500, unit: 'weeks', date: new Date(birth.getTime() + 500 * 7 * 86400000) },
      { age: 1000000, unit: 'hours', date: new Date(birth.getTime() + 1000000 * 3600000) },
      { age: 1000000000, unit: 'seconds', date: new Date(birth.getTime() + 1000000000 * 1000) },
    ].map((m) => ({ ...m, dateStr: m.date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), passed: m.date <= target }));

    setResult({ years, months, days, totalDays, totalWeeks, totalHours, totalMinutes, totalSeconds, daysToNext, birthDay, zodiac, chinese, milestones });
  };

  const getZodiac = (month, day) => {
    const signs = [
      { name: 'Capricorn', icon: '♑', start: [1, 1], end: [1, 19] },
      { name: 'Aquarius', icon: '♒', start: [1, 20], end: [2, 18] },
      { name: 'Pisces', icon: '♓', start: [2, 19], end: [3, 20] },
      { name: 'Aries', icon: '♈', start: [3, 21], end: [4, 19] },
      { name: 'Taurus', icon: '♉', start: [4, 20], end: [5, 20] },
      { name: 'Gemini', icon: '♊', start: [5, 21], end: [6, 20] },
      { name: 'Cancer', icon: '♋', start: [6, 21], end: [7, 22] },
      { name: 'Leo', icon: '♌', start: [7, 23], end: [8, 22] },
      { name: 'Virgo', icon: '♍', start: [8, 23], end: [9, 22] },
      { name: 'Libra', icon: '♎', start: [9, 23], end: [10, 22] },
      { name: 'Scorpio', icon: '♏', start: [10, 23], end: [11, 21] },
      { name: 'Sagittarius', icon: '♐', start: [11, 22], end: [12, 21] },
      { name: 'Capricorn', icon: '♑', start: [12, 22], end: [12, 31] },
    ];
    return signs.find((s) => (month > s.start[0] || (month === s.start[0] && day >= s.start[1])) && (month < s.end[0] || (month === s.end[0] && day <= s.end[1]))) || signs[0];
  };

  const getChineseZodiac = (year) => {
    const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
    const icons = ['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', '🐎', '🐐', '🐒', '🐓', '🐕', '🐖'];
    const idx = (year - 4) % 12;
    return { name: animals[idx], icon: icons[idx] };
  };

  return (
    <ToolPage title="Birthday / Age Calculator" description="Calculate your exact age, zodiac sign, life milestones, and next birthday countdown." icon="🎂" color="#e11d48">
      <div className="tool-workspace">
        <div className="calc-inputs">
          <div className="calc-field">
            <label>🎂 Date of Birth</label>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="calc-date-input" />
          </div>
          <div className="calc-field">
            <label>📅 Calculate Age On</label>
            <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="calc-date-input" />
          </div>
          <button className="btn btn-primary" onClick={calculate}>🎂 Calculate Age</button>
        </div>

        {result?.error && <div className="error-msg">⚠️ {result.error}</div>}

        {result && !result.error && (
          <div className="calc-results">
            {/* Main Age */}
            <div className="calc-hero-card">
              <div className="calc-hero-age">
                <span className="calc-big-num">{result.years}</span>
                <span className="calc-big-label">years</span>
              </div>
              <div className="calc-hero-detail">
                <span>{result.months} months</span>
                <span>{result.days} days</span>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="calc-grid">
              <div className="calc-stat"><span className="calc-stat-num">{result.totalDays.toLocaleString()}</span><span>Total Days</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.totalWeeks.toLocaleString()}</span><span>Total Weeks</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.totalHours.toLocaleString()}</span><span>Total Hours</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.totalMinutes.toLocaleString()}</span><span>Total Minutes</span></div>
            </div>

            {/* Info Cards */}
            <div className="calc-info-row">
              <div className="calc-info-card">
                <span className="calc-info-icon">🎉</span>
                <div><strong>Next Birthday</strong><span>{result.daysToNext} days away</span></div>
              </div>
              <div className="calc-info-card">
                <span className="calc-info-icon">📅</span>
                <div><strong>Born on</strong><span>{result.birthDay}</span></div>
              </div>
              <div className="calc-info-card">
                <span className="calc-info-icon">{result.zodiac.icon}</span>
                <div><strong>Zodiac Sign</strong><span>{result.zodiac.name}</span></div>
              </div>
              <div className="calc-info-card">
                <span className="calc-info-icon">{result.chinese.icon}</span>
                <div><strong>Chinese Zodiac</strong><span>{result.chinese.name}</span></div>
              </div>
            </div>

            {/* Milestones */}
            <div className="calc-milestones">
              <h3>🏆 Life Milestones</h3>
              <div className="calc-milestone-list">
                {result.milestones.map((m, i) => (
                  <div key={i} className={`calc-milestone ${m.passed ? 'passed' : 'upcoming'}`}>
                    <span className="calc-ms-badge">{m.passed ? '✅' : '⏳'}</span>
                    <div>
                      <strong>{m.age.toLocaleString()} {m.unit}</strong>
                      <span>{m.dateStr}</span>
                    </div>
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

export default AgeCalculator;
