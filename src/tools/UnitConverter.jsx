import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const CATEGORIES = {
  length: { name: '📏 Length', units: { meter: 1, kilometer: 1000, centimeter: 0.01, millimeter: 0.001, mile: 1609.344, yard: 0.9144, foot: 0.3048, inch: 0.0254, nautical_mile: 1852 } },
  weight: { name: '⚖️ Weight', units: { kilogram: 1, gram: 0.001, milligram: 0.000001, ton: 1000, pound: 0.453592, ounce: 0.0283495, stone: 6.35029 } },
  temperature: { name: '🌡️ Temperature', units: { celsius: 'C', fahrenheit: 'F', kelvin: 'K' } },
  area: { name: '📐 Area', units: { sq_meter: 1, sq_kilometer: 1e6, sq_mile: 2.59e6, sq_yard: 0.836127, sq_foot: 0.092903, acre: 4046.86, hectare: 10000 } },
  volume: { name: '🧪 Volume', units: { liter: 1, milliliter: 0.001, gallon_us: 3.78541, quart: 0.946353, pint: 0.473176, cup: 0.236588, fluid_oz: 0.0295735, cubic_meter: 1000 } },
  speed: { name: '🏎️ Speed', units: { 'km/h': 1, 'm/s': 3.6, 'mph': 1.60934, knot: 1.852 } },
  time: { name: '⏱️ Time', units: { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629746, year: 31557000 } },
  data: { name: '💾 Data', units: { byte: 1, kilobyte: 1024, megabyte: 1048576, gigabyte: 1073741824, terabyte: 1099511627776 } },
};

const UnitConverter = () => {
  const [category, setCategory] = useState('length');
  const [fromUnit, setFromUnit] = useState('meter');
  const [toUnit, setToUnit] = useState('kilometer');
  const [value, setValue] = useState('1');
  const [results, setResults] = useState(null);

  const convertTemp = (val, from, to) => {
    let celsius;
    if (from === 'celsius') celsius = val;
    else if (from === 'fahrenheit') celsius = (val - 32) * 5 / 9;
    else celsius = val - 273.15;
    if (to === 'celsius') return celsius;
    if (to === 'fahrenheit') return celsius * 9 / 5 + 32;
    return celsius + 273.15;
  };

  const convert = () => {
    const v = parseFloat(value);
    if (isNaN(v)) return;
    const cat = CATEGORIES[category];
    const units = Object.keys(cat.units);

    let allResults;
    if (category === 'temperature') {
      allResults = units.map(u => ({ unit: u, value: convertTemp(v, fromUnit, u) }));
    } else {
      const baseValue = v * cat.units[fromUnit];
      allResults = units.map(u => ({ unit: u, value: baseValue / cat.units[u] }));
    }

    setResults(allResults);
  };

  const cat = CATEGORIES[category];
  const units = Object.keys(cat.units);
  const fmt = (n) => {
    if (Math.abs(n) >= 1e9) return n.toExponential(4);
    if (Math.abs(n) < 0.0001 && n !== 0) return n.toExponential(4);
    return parseFloat(n.toFixed(8)).toString();
  };

  const swap = () => { const t = fromUnit; setFromUnit(toUnit); setToUnit(t); };

  return (
    <ToolPage title="Unit Converter" description="Convert between 60+ units across length, weight, temperature, area, volume, speed, time, and data." icon="🔄" color="#0d9488">
      <div className="tool-workspace">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '1rem' }}>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <button key={key} className={`pro-seg-btn ${category === key ? 'active' : ''}`} onClick={() => { setCategory(key); setFromUnit(Object.keys(c.units)[0]); setToUnit(Object.keys(c.units)[1]); setResults(null); }}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="calc-field-row" style={{ alignItems: 'flex-end' }}>
          <div className="calc-field">
            <label>Value</label>
            <input type="number" value={value} onChange={e => setValue(e.target.value)} className="calc-num-input" />
          </div>
          <div className="calc-field">
            <label>From</label>
            <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} className="calc-num-input">
              {units.map(u => <option key={u} value={u}>{u.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <button className="btn btn-secondary" onClick={swap} style={{ marginBottom: '0.15rem', fontSize: '1.3rem', padding: '0.5rem' }}>⇄</button>
          <div className="calc-field">
            <label>To</label>
            <select value={toUnit} onChange={e => setToUnit(e.target.value)} className="calc-num-input">
              {units.map(u => <option key={u} value={u}>{u.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={convert}>🔄 Convert</button>

        {results && (
          <div className="calc-results">
            <div className="calc-hero-card" style={{ borderColor: '#0d9488' }}>
              <div className="calc-hero-age">
                <span className="calc-big-num">{fmt(results.find(r => r.unit === toUnit)?.value ?? 0)}</span>
                <span className="calc-big-label">{toUnit.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <h3 style={{ marginTop: '1.5rem' }}>All Conversions</h3>
            <div className="calc-grid">
              {results.map(r => (
                <div key={r.unit} className={`calc-stat ${r.unit === toUnit ? 'active' : ''}`}>
                  <span className="calc-stat-num">{fmt(r.value)}</span>
                  <span>{r.unit.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default UnitConverter;
