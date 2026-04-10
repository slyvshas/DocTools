import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const StatisticsCalculator = () => {
  const [input, setInput] = useState('85, 92, 78, 95, 88, 76, 90, 82, 91, 87, 73, 96, 84, 79, 93');
  const [precision, setPrecision] = useState(4);

  const stats = useMemo(() => {
    const nums = input.split(/[\s,;\n]+/).map(Number).filter(n => !isNaN(n) && isFinite(n));
    if (nums.length === 0) return null;
    const sorted = [...nums].sort((a, b) => a - b);
    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];

    const freq = {};
    nums.forEach(v => freq[v] = (freq[v] || 0) + 1);
    const maxFreq = Math.max(...Object.values(freq));
    const modes = Object.entries(freq).filter(([, f]) => f === maxFreq && f > 1).map(([v]) => Number(v));

    const variance = nums.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
    const sampleVariance = n > 1 ? nums.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1) : 0;
    const stdDev = Math.sqrt(variance);
    const sampleStdDev = Math.sqrt(sampleVariance);
    const range = sorted[n - 1] - sorted[0];
    const q1 = sorted[Math.floor(n * 0.25)];
    const q3 = sorted[Math.floor(n * 0.75)];
    const iqr = q3 - q1;
    const skewness = n > 2 ? (nums.reduce((s, v) => s + ((v - mean) / stdDev) ** 3, 0) * n) / ((n - 1) * (n - 2)) : 0;
    const kurtosis = n > 3 ? ((nums.reduce((s, v) => s + ((v - mean) / stdDev) ** 4, 0) * n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) - (3 * (n - 1) ** 2) / ((n - 2) * (n - 3)) : 0;
    const sem = stdDev / Math.sqrt(n);
    const cv = mean !== 0 ? (stdDev / Math.abs(mean)) * 100 : 0;
    const geoMean = nums.every(v => v > 0) ? Math.exp(nums.reduce((s, v) => s + Math.log(v), 0) / n) : null;
    const harmMean = nums.every(v => v !== 0) ? n / nums.reduce((s, v) => s + 1 / v, 0) : null;

    // Histogram bins
    const binCount = Math.min(Math.max(Math.ceil(Math.sqrt(n)), 3), 15);
    const binWidth = range / binCount || 1;
    const bins = Array.from({ length: binCount }, (_, i) => ({ min: sorted[0] + i * binWidth, max: sorted[0] + (i + 1) * binWidth, count: 0 }));
    sorted.forEach(v => { const idx = Math.min(Math.floor((v - sorted[0]) / binWidth), binCount - 1); bins[idx].count++; });
    const maxBin = Math.max(...bins.map(b => b.count));

    return { nums, sorted, n, sum, mean, median, modes, variance, sampleVariance, stdDev, sampleStdDev, range, q1, q3, iqr, skewness, kurtosis, sem, cv, geoMean, harmMean, min: sorted[0], max: sorted[n - 1], bins, maxBin };
  }, [input]);

  const f = (v) => v !== null && v !== undefined ? Number(v).toFixed(precision) : 'N/A';

  const presets = [
    { name: 'Test Scores', data: '85, 92, 78, 95, 88, 76, 90, 82, 91, 87, 73, 96, 84, 79, 93' },
    { name: 'Stock Prices', data: '142.5, 145.2, 138.9, 151.3, 149.8, 147.1, 153.6, 144.2, 139.7, 156.1' },
    { name: 'Heights (cm)', data: '165, 170, 158, 175, 182, 168, 171, 163, 177, 180, 172, 169, 174, 166, 178' },
    { name: 'Small Set', data: '2, 4, 4, 4, 5, 5, 7, 9' },
    { name: 'Normal Dist', data: '49.2, 50.8, 48.5, 51.3, 49.7, 50.1, 48.9, 51.5, 50.3, 49.1, 50.6, 49.4, 51.0, 48.7, 50.9' },
  ];

  const statRow = (icon, label, value, bg = 'var(--bg-secondary)') => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: bg, borderRadius: 8, fontSize: '0.85rem' }}>
      <span style={{ color: 'var(--text-secondary)' }}>{icon} {label}</span>
      <span style={{ fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{value}</span>
    </div>
  );

  return (
    <ToolPage title="Statistics Calculator" description="Compute mean, median, mode, standard deviation, quartiles, and more with visualizations." icon="📊" color="#8b5cf6">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            {presets.map(p => (
              <button key={p.name} className="pro-seg-btn" onClick={() => setInput(p.data)}>{p.name}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Precision:</span>
          <select value={precision} onChange={e => setPrecision(Number(e.target.value))} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
            {[2, 3, 4, 6, 8].map(p => <option key={p} value={p}>{p} digits</option>)}
          </select>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📥 Data Input</span><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Comma, space, or newline separated</span></div>
        <div style={{ padding: 16 }}>
          <textarea className="code-textarea" style={{ minHeight: 80 }} value={input} onChange={e => setInput(e.target.value)} placeholder="Enter numbers separated by commas, spaces, or newlines..." />
        </div>
      </div>

      {stats && (
        <>
          <div className="pro-stats-row" style={{ marginBottom: 16 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📏</span><div><span className="pro-stat-val">{stats.n}</span><span className="pro-stat-key">Count</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📐</span><div><span className="pro-stat-val">{f(stats.mean)}</span><span className="pro-stat-key">Mean</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">🎯</span><div><span className="pro-stat-val">{f(stats.median)}</span><span className="pro-stat-key">Median</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{f(stats.stdDev)}</span><span className="pro-stat-key">Std Dev</span></div></div>
          </div>

          <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="pro-panel">
              <div className="pro-panel-header"><span>📈 Central Tendency</span></div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {statRow('➕', 'Sum', f(stats.sum))}
                {statRow('📐', 'Mean (Average)', f(stats.mean))}
                {statRow('🎯', 'Median', f(stats.median))}
                {statRow('🏆', 'Mode', stats.modes.length > 0 ? stats.modes.join(', ') : 'No mode')}
                {statRow('🌐', 'Geometric Mean', stats.geoMean !== null ? f(stats.geoMean) : 'N/A (neg values)')}
                {statRow('⚖️', 'Harmonic Mean', stats.harmMean !== null ? f(stats.harmMean) : 'N/A (zeros)')}
              </div>
            </div>

            <div className="pro-panel">
              <div className="pro-panel-header"><span>📉 Dispersion</span></div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {statRow('📏', 'Range', f(stats.range))}
                {statRow('📊', 'Variance (Pop)', f(stats.variance))}
                {statRow('📊', 'Variance (Sample)', f(stats.sampleVariance))}
                {statRow('📐', 'Std Dev (Pop)', f(stats.stdDev))}
                {statRow('📐', 'Std Dev (Sample)', f(stats.sampleStdDev))}
                {statRow('📏', 'Coeff. of Variation', f(stats.cv) + '%')}
                {statRow('🔍', 'Std Error (SEM)', f(stats.sem))}
              </div>
            </div>
          </div>

          <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="pro-panel">
              <div className="pro-panel-header"><span>📊 Quartiles & Percentiles</span></div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {statRow('⬇️', 'Minimum', f(stats.min))}
                {statRow('📊', 'Q1 (25th)', f(stats.q1))}
                {statRow('🎯', 'Q2 (Median)', f(stats.median))}
                {statRow('📊', 'Q3 (75th)', f(stats.q3))}
                {statRow('⬆️', 'Maximum', f(stats.max))}
                {statRow('📏', 'IQR', f(stats.iqr))}
              </div>
            </div>

            <div className="pro-panel">
              <div className="pro-panel-header"><span>📐 Shape</span></div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {statRow('↔️', 'Skewness', f(stats.skewness))}
                {statRow('📊', 'Kurtosis (Excess)', f(stats.kurtosis))}
                {statRow('📋', 'Distribution', stats.skewness > 0.5 ? 'Right-skewed' : stats.skewness < -0.5 ? 'Left-skewed' : 'Approx. Symmetric')}
                {statRow('📊', 'Tail Weight', stats.kurtosis > 0 ? 'Heavy-tailed (Leptokurtic)' : stats.kurtosis < 0 ? 'Light-tailed (Platykurtic)' : 'Normal (Mesokurtic)')}
              </div>
            </div>
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><span>📊 Distribution Histogram</span></div>
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 140 }}>
                {stats.bins.map((bin, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, marginBottom: 4, color: 'var(--text-secondary)' }}>{bin.count}</span>
                    <div style={{ width: '100%', height: `${stats.maxBin > 0 ? (bin.count / stats.maxBin) * 100 : 0}%`, background: 'linear-gradient(180deg, #8b5cf6, #6366f1)', borderRadius: '4px 4px 0 0', minHeight: bin.count > 0 ? 4 : 0, transition: 'height 0.3s' }} />
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginTop: 4, whiteSpace: 'nowrap' }}>{bin.min.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><span>📋 Sorted Data</span></div>
            <div style={{ padding: 12, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, wordBreak: 'break-all' }}>
              {stats.sorted.join(', ')}
            </div>
          </div>
        </>
      )}
    </ToolPage>
  );
};

export default StatisticsCalculator;
