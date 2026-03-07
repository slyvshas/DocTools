import { useState, useMemo, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL AGE CALCULATOR
   Birthday, age, zodiac, biorhythm, life stats, comparisons
   --------------------------------------------------------------- */

const DAY_MS = 86400000;
const FAMOUS_BIRTHDAYS = [
  { name: 'Albert Einstein', date: '1879-03-14', icon: '??' },
  { name: 'Leonardo da Vinci', date: '1452-04-15', icon: '??' },
  { name: 'Marie Curie', date: '1867-11-07', icon: '??' },
  { name: 'Shakespeare', date: '1564-04-23', icon: '??' },
  { name: 'Mozart', date: '1756-01-27', icon: '??' },
  { name: 'Nikola Tesla', date: '1856-07-10', icon: '?' },
  { name: 'Cleopatra', date: '-0069-01-01', icon: '??' },
  { name: 'Steve Jobs', date: '1955-02-24', icon: '??' },
];

const LIFE_FACTS = [
  { threshold: 0, unit: 'heartbeats', perDay: 100000, icon: '??', label: 'Heartbeats' },
  { threshold: 0, unit: 'breaths', perDay: 20000, icon: '??', label: 'Breaths Taken' },
  { threshold: 0, unit: 'blinks', perDay: 28800, icon: '???', label: 'Eye Blinks' },
  { threshold: 0, unit: 'sleep_hours', perDay: 8/24, icon: '??', label: 'Hours Slept' },
  { threshold: 0, unit: 'steps', perDay: 7500, icon: '??', label: 'Steps Walked' },
  { threshold: 0, unit: 'words', perDay: 16000, icon: '??', label: 'Words Spoken' },
  { threshold: 0, unit: 'meals', perDay: 3, icon: '???', label: 'Meals Eaten' },
  { threshold: 0, unit: 'dreams', perDay: 5, icon: '??', label: 'Dreams Had' },
];

const SEASONS = {
  spring: { months: [3, 4, 5], icon: '??', name: 'Spring' },
  summer: { months: [6, 7, 8], icon: '??', name: 'Summer' },
  autumn: { months: [9, 10, 11], icon: '??', name: 'Autumn' },
  winter: { months: [12, 1, 2], icon: '??', name: 'Winter' },
};

const getZodiac = (month, day) => {
  const signs = [
    { name: 'Capricorn', icon: '?', el: 'Earth', start: [1, 1], end: [1, 19], traits: 'Ambitious, disciplined, patient' },
    { name: 'Aquarius', icon: '?', el: 'Air', start: [1, 20], end: [2, 18], traits: 'Independent, innovative, humanitarian' },
    { name: 'Pisces', icon: '?', el: 'Water', start: [2, 19], end: [3, 20], traits: 'Empathetic, artistic, intuitive' },
    { name: 'Aries', icon: '?', el: 'Fire', start: [3, 21], end: [4, 19], traits: 'Courageous, energetic, optimistic' },
    { name: 'Taurus', icon: '?', el: 'Earth', start: [4, 20], end: [5, 20], traits: 'Reliable, patient, practical' },
    { name: 'Gemini', icon: '?', el: 'Air', start: [5, 21], end: [6, 20], traits: 'Adaptable, curious, communicative' },
    { name: 'Cancer', icon: '?', el: 'Water', start: [6, 21], end: [7, 22], traits: 'Nurturing, protective, intuitive' },
    { name: 'Leo', icon: '?', el: 'Fire', start: [7, 23], end: [8, 22], traits: 'Confident, creative, generous' },
    { name: 'Virgo', icon: '?', el: 'Earth', start: [8, 23], end: [9, 22], traits: 'Analytical, kind, hardworking' },
    { name: 'Libra', icon: '?', el: 'Air', start: [9, 23], end: [10, 22], traits: 'Diplomatic, fair, social' },
    { name: 'Scorpio', icon: '?', el: 'Water', start: [10, 23], end: [11, 21], traits: 'Passionate, resourceful, brave' },
    { name: 'Sagittarius', icon: '?', el: 'Fire', start: [11, 22], end: [12, 21], traits: 'Generous, idealistic, adventurous' },
    { name: 'Capricorn', icon: '?', el: 'Earth', start: [12, 22], end: [12, 31], traits: 'Ambitious, disciplined, patient' },
  ];
  return signs.find(s => (month > s.start[0] || (month === s.start[0] && day >= s.start[1])) && (month < s.end[0] || (month === s.end[0] && day <= s.end[1]))) || signs[0];
};

const getChineseZodiac = (year) => {
  const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  const icons = ['??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??', '??'];
  const elements = ['Metal', 'Metal', 'Water', 'Water', 'Wood', 'Wood', 'Fire', 'Fire', 'Earth', 'Earth'];
  const idx = (year - 4) % 12;
  const elIdx = (year - 4) % 10;
  return { name: animals[idx], icon: icons[idx], element: elements[elIdx] };
};

const getBirthstone = (month) => {
  const stones = [null, 'Garnet ??', 'Amethyst ??', 'Aquamarine ??', 'Diamond ??', 'Emerald ??', 'Pearl ??', 'Ruby ??', 'Peridot ??', 'Sapphire ??', 'Opal ??', 'Topaz ??', 'Tanzanite ??'];
  return stones[month] || 'Unknown';
};

const getBirthFlower = (month) => {
  const flowers = [null, 'Carnation ??', 'Violet ??', 'Daffodil ??', 'Daisy ??', 'Lily of the Valley ??', 'Rose ??', 'Larkspur ??', 'Gladiolus ??', 'Aster ??', 'Marigold ??', 'Chrysanthemum ??', 'Poinsettia ??'];
  return flowers[month] || 'Unknown';
};

const getSeason = (month) => {
  for (const [, s] of Object.entries(SEASONS)) {
    if (s.months.includes(month)) return s;
  }
  return SEASONS.winter;
};

const dayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / DAY_MS);
};

const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const getGeneration = (year) => {
  if (year >= 2013) return { name: 'Gen Alpha', icon: '??', range: '2013–present' };
  if (year >= 1997) return { name: 'Gen Z', icon: '??', range: '1997–2012' };
  if (year >= 1981) return { name: 'Millennial', icon: '??', range: '1981–1996' };
  if (year >= 1965) return { name: 'Gen X', icon: '??', range: '1965–1980' };
  if (year >= 1946) return { name: 'Baby Boomer', icon: '??', range: '1946–1964' };
  if (year >= 1928) return { name: 'Silent Generation', icon: '??', range: '1928–1945' };
  return { name: 'Greatest Generation', icon: '???', range: 'Before 1928' };
};

const biorhythm = (totalDays) => ({
  physical: Math.sin(2 * Math.PI * totalDays / 23) * 100,
  emotional: Math.sin(2 * Math.PI * totalDays / 28) * 100,
  intellectual: Math.sin(2 * Math.PI * totalDays / 33) * 100,
});

const AgeCalculator = () => {
  const [birthDate, setBirthDate] = useState('');
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [compareDate, setCompareDate] = useState('');
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState('overview');
  const [liveAge, setLiveAge] = useState(null);

  // Live age counter
  useEffect(() => {
    if (!birthDate) return;
    const birth = new Date(birthDate + 'T00:00:00');
    const timer = setInterval(() => {
      const now = new Date();
      const diff = now - birth;
      const y = Math.floor(diff / (365.25 * DAY_MS));
      const d = Math.floor((diff % (365.25 * DAY_MS)) / DAY_MS);
      const h = Math.floor((diff % DAY_MS) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setLiveAge({ y, d, h, m, s, total: diff });
    }, 1000);
    return () => clearInterval(timer);
  }, [birthDate]);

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
    const totalDays = Math.floor(totalMs / DAY_MS);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;

    let nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday <= target) nextBday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate());
    const daysToNext = Math.ceil((nextBday - target) / DAY_MS);
    const nextBdayDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][nextBday.getDay()];

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const birthDay = dayNames[birth.getDay()];
    const zodiac = getZodiac(birth.getMonth() + 1, birth.getDate());
    const chinese = getChineseZodiac(birth.getFullYear());
    const gen = getGeneration(birth.getFullYear());
    const season = getSeason(birth.getMonth() + 1);
    const birthstone = getBirthstone(birth.getMonth() + 1);
    const birthFlower = getBirthFlower(birth.getMonth() + 1);
    const doy = dayOfYear(birth);
    const leap = isLeapYear(birth.getFullYear());
    const bio = biorhythm(totalDays);

    const lifeFacts = LIFE_FACTS.map(f => ({
      ...f,
      value: Math.round(totalDays * f.perDay),
    }));

    const milestones = [
      { age: 100, unit: 'days', date: new Date(birth.getTime() + 100 * DAY_MS) },
      { age: 1000, unit: 'days', date: new Date(birth.getTime() + 1000 * DAY_MS) },
      { age: 5000, unit: 'days', date: new Date(birth.getTime() + 5000 * DAY_MS) },
      { age: 10000, unit: 'days', date: new Date(birth.getTime() + 10000 * DAY_MS) },
      { age: 20000, unit: 'days', date: new Date(birth.getTime() + 20000 * DAY_MS) },
      { age: 500, unit: 'weeks', date: new Date(birth.getTime() + 500 * 7 * DAY_MS) },
      { age: 1000, unit: 'weeks', date: new Date(birth.getTime() + 1000 * 7 * DAY_MS) },
      { age: 1000000, unit: 'hours', date: new Date(birth.getTime() + 1000000 * 3600000) },
      { age: 1000000000, unit: 'seconds', date: new Date(birth.getTime() + 1000000000 * 1000) },
      { age: 2000000000, unit: 'seconds', date: new Date(birth.getTime() + 2000000000 * 1000) },
    ].map(m => ({ ...m, dateStr: m.date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), dayName: dayNames[m.date.getDay()], passed: m.date <= target }));

    // Age percentage of year completed
    const yearStart = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (yearStart > target) yearStart.setFullYear(yearStart.getFullYear() - 1);
    const yearEnd = new Date(yearStart.getFullYear() + 1, birth.getMonth(), birth.getDate());
    const yearPct = ((target - yearStart) / (yearEnd - yearStart) * 100).toFixed(1);

    // Planetary ages
    const earthYears = totalDays / 365.25;
    const planetaryAges = [
      { name: 'Mercury', years: earthYears / 0.241, icon: '??' },
      { name: 'Venus', years: earthYears / 0.615, icon: '??' },
      { name: 'Mars', years: earthYears / 1.881, icon: '??' },
      { name: 'Jupiter', years: earthYears / 11.86, icon: '?' },
      { name: 'Saturn', years: earthYears / 29.46, icon: '?' },
      { name: 'Moon', years: totalDays / 29.53, icon: '??' },
    ];

    setResult({ years, months, days, totalDays, totalWeeks, totalMonths, totalHours, totalMinutes, totalSeconds, daysToNext, nextBdayDay, nextBday, birthDay, zodiac, chinese, gen, season, birthstone, birthFlower, doy, leap, bio, lifeFacts, milestones, yearPct, planetaryAges, birth, target });
  };

  const comparePeople = useMemo(() => {
    if (!birthDate || !compareDate) return null;
    const b1 = new Date(birthDate + 'T00:00:00');
    const b2 = new Date(compareDate + 'T00:00:00');
    const diffMs = Math.abs(b2 - b1);
    const diffDays = Math.floor(diffMs / DAY_MS);
    const older = b1 < b2 ? 'Person 1' : 'Person 2';
    const diffYears = Math.floor(diffDays / 365.25);
    const diffMonths = Math.floor((diffDays % 365.25) / 30.44);
    return { diffDays, diffYears, diffMonths, older, remainDays: diffDays - Math.floor(diffYears * 365.25 + diffMonths * 30.44) };
  }, [birthDate, compareDate]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '??' },
    { id: 'life', label: 'Life Stats', icon: '??' },
    { id: 'astro', label: 'Astrology', icon: '?' },
    { id: 'milestones', label: 'Milestones', icon: '??' },
    { id: 'bio', label: 'Biorhythm', icon: '??' },
    { id: 'compare', label: 'Compare', icon: '??' },
    { id: 'planet', label: 'Planets', icon: '??' },
  ];

  const cardStyle = { padding: '14px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', textAlign: 'center' };
  const labelStyle = { fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 };
  const valStyle = { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 };

  return (
    <ToolPage title="Age Calculator" description="Calculate exact age, zodiac, biorhythm, life statistics, planetary ages, and more." icon="??" color="#e11d48">
      <div className="tool-workspace">
        {/* Input Section */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>?? Date of Birth</label>
            <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} className="calc-date-input" style={{ width: '100%' }} />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>?? Calculate Age On</label>
            <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} className="calc-date-input" style={{ width: '100%' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" onClick={calculate} style={{ height: 44 }}>?? Calculate</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn-outline" onClick={() => setTargetDate(new Date().toISOString().split('T')[0])} style={{ height: 44, fontSize: '0.82rem' }}>?? Today</button>
          </div>
        </div>

        {/* Live Age Counter */}
        {liveAge && (
          <div style={{ padding: '12px 16px', background: 'linear-gradient(135deg, rgba(236,72,153,0.08), rgba(139,92,246,0.08))', borderRadius: 'var(--radius-lg)', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap', border: '1px solid rgba(236,72,153,0.15)' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>?? Live Age:</span>
            {[
              { v: liveAge.y, l: 'years' }, { v: liveAge.d, l: 'days' }, { v: liveAge.h, l: 'hrs' }, { v: liveAge.m, l: 'min' }, { v: liveAge.s, l: 'sec' },
            ].map((x, i) => (
              <span key={i} style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem' }}>
                {x.v.toLocaleString()} <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>{x.l}</span>
              </span>
            ))}
          </div>
        )}

        {result?.error && <div className="error-msg">?? {result.error}</div>}

        {result && !result.error && (<>
          {/* Hero */}
          <div className="calc-hero-card" style={{ marginBottom: 16 }}>
            <div className="calc-hero-age">
              <span className="calc-big-num">{result.years}</span>
              <span className="calc-big-label">years</span>
            </div>
            <div className="calc-hero-detail">
              <span>{result.months} months</span>
              <span>{result.days} days</span>
            </div>
            <div style={{ marginTop: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {result.yearPct}% through current year | Born on {result.birthDay}
            </div>
          </div>

          {/* Tab Bar */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
            {tabs.map(t => (
              <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
              {[
                { v: result.totalDays.toLocaleString(), l: 'Total Days', icon: '??' },
                { v: result.totalWeeks.toLocaleString(), l: 'Total Weeks', icon: '??' },
                { v: result.totalMonths.toLocaleString(), l: 'Total Months', icon: '???' },
                { v: result.totalHours.toLocaleString(), l: 'Total Hours', icon: '?' },
                { v: result.totalMinutes.toLocaleString(), l: 'Total Minutes', icon: '??' },
                { v: result.totalSeconds.toLocaleString(), l: 'Total Seconds', icon: '??' },
                { v: `${result.daysToNext}`, l: `Next B-Day (${result.nextBdayDay})`, icon: '??' },
                { v: result.gen.name, l: `Generation (${result.gen.range})`, icon: result.gen.icon },
                { v: `Day ${result.doy}`, l: `of ${result.leap ? '366 (Leap!)' : '365'}`, icon: '??' },
                { v: result.season.name, l: 'Birth Season', icon: result.season.icon },
              ].map((s, i) => (
                <div key={i} style={cardStyle}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{s.icon}</div>
                  <div style={valStyle}>{s.v}</div>
                  <div style={labelStyle}>{s.l}</div>
                </div>
              ))}
            </div>
          )}

          {/* Life Stats */}
          {tab === 'life' && (
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Estimated life statistics based on averages (calculated from {result.totalDays.toLocaleString()} days lived):</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                {result.lifeFacts.map((f, i) => (
                  <div key={i} style={cardStyle}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{f.icon}</div>
                    <div style={valStyle}>{f.value >= 1e9 ? (f.value / 1e9).toFixed(1) + 'B' : f.value >= 1e6 ? (f.value / 1e6).toFixed(1) + 'M' : f.value.toLocaleString()}</div>
                    <div style={labelStyle}>{f.label}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-light)', marginTop: 2 }}>~{f.perDay.toLocaleString()}/day</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Astrology */}
          {tab === 'astro' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              <div style={{ ...cardStyle, textAlign: 'left' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 6 }}>{result.zodiac.icon}</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{result.zodiac.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Element: {result.zodiac.el}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{result.zodiac.traits}</div>
              </div>
              <div style={{ ...cardStyle, textAlign: 'left' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 6 }}>{result.chinese.icon}</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{result.chinese.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Element: {result.chinese.element}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Chinese Zodiac</div>
              </div>
              <div style={{ ...cardStyle, textAlign: 'left' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>??</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>Birthstone</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 4 }}>{result.birthstone}</div>
              </div>
              <div style={{ ...cardStyle, textAlign: 'left' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>??</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>Birth Flower</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 4 }}>{result.birthFlower}</div>
              </div>
            </div>
          )}

          {/* Milestones */}
          {tab === 'milestones' && (
            <div className="calc-milestone-list">
              {result.milestones.map((m, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: m.passed ? 'rgba(34,197,94,0.06)' : 'var(--surface-alt)', borderRadius: 'var(--radius)', marginBottom: 6, border: m.passed ? '1px solid rgba(34,197,94,0.15)' : '1px solid var(--border)' }}>
                  <span style={{ fontSize: '1.2rem' }}>{m.passed ? '?' : '?'}</span>
                  <div style={{ flex: 1 }}>
                    <strong>{m.age.toLocaleString()} {m.unit}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{m.dateStr} ({m.dayName})</div>
                  </div>
                  <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 4, background: m.passed ? 'rgba(34,197,94,0.1)' : 'rgba(234,179,8,0.1)', color: m.passed ? '#22c55e' : '#eab308', fontWeight: 600 }}>
                    {m.passed ? 'Passed' : 'Upcoming'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Biorhythm */}
          {tab === 'bio' && (
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Biorhythm cycles based on your total days alive ({result.totalDays.toLocaleString()} days). Values range from -100% to +100%.</p>
              {[
                { name: 'Physical', value: result.bio.physical, color: '#ef4444', cycle: '23 days', icon: '??' },
                { name: 'Emotional', value: result.bio.emotional, color: '#3b82f6', cycle: '28 days', icon: '??' },
                { name: 'Intellectual', value: result.bio.intellectual, color: '#22c55e', cycle: '33 days', icon: '??' },
              ].map((b, i) => (
                <div key={i} style={{ marginBottom: 16, padding: 14, background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>{b.icon} {b.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: b.color }}>{b.value.toFixed(1)}%</span>
                  </div>
                  <div style={{ height: 12, background: 'var(--surface)', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, background: 'var(--border)', zIndex: 1 }} />
                    <div style={{ position: 'absolute', left: `${50 + b.value / 2}%`, top: 0, bottom: 0, width: 8, background: b.color, borderRadius: 4, transform: 'translateX(-50%)', transition: 'left 0.3s', zIndex: 2 }} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>Cycle: {b.cycle} | {b.value > 0 ? 'Above average' : b.value < 0 ? 'Below average' : 'At baseline'}</div>
                </div>
              ))}
            </div>
          )}

          {/* Compare */}
          {tab === 'compare' && (
            <div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>?? Compare with another birthday</label>
                <input type="date" value={compareDate} onChange={e => setCompareDate(e.target.value)} className="calc-date-input" style={{ width: '100%', maxWidth: 300 }} />
              </div>
              {comparePeople && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                  <div style={cardStyle}><div style={valStyle}>{comparePeople.diffYears}</div><div style={labelStyle}>Years Apart</div></div>
                  <div style={cardStyle}><div style={valStyle}>{comparePeople.diffMonths}</div><div style={labelStyle}>+ Months</div></div>
                  <div style={cardStyle}><div style={valStyle}>{comparePeople.diffDays.toLocaleString()}</div><div style={labelStyle}>Total Days</div></div>
                  <div style={cardStyle}><div style={valStyle}>{comparePeople.older}</div><div style={labelStyle}>is Older</div></div>
                </div>
              )}
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>?? Famous Birthdays to Compare</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {FAMOUS_BIRTHDAYS.map((f, i) => (
                    <button key={i} className="pro-seg-btn" onClick={() => setCompareDate(f.date)} style={{ fontSize: '0.78rem', padding: '4px 10px' }}>{f.icon} {f.name}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Planetary Ages */}
          {tab === 'planet' && (
            <div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Your age on other planets, based on their orbital periods:</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                {result.planetaryAges.map((p, i) => (
                  <div key={i} style={cardStyle}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{p.icon}</div>
                    <div style={valStyle}>{p.years.toFixed(1)}</div>
                    <div style={labelStyle}>{p.name} Years</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>)}
      </div>
    </ToolPage>
  );
};

export default AgeCalculator;
