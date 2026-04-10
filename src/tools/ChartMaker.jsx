import React, { useState, useRef, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale } from 'chart.js';
import { Bar, Line, Pie, Doughnut, Radar, PolarArea } from 'react-chartjs-2';
import ToolPage from '../components/ToolPage';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale);

const CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#14b8a6'];

const ChartMaker = () => {
  const [chartType, setChartType] = useState('bar');
  const [title, setTitle] = useState('Monthly Revenue');
  const [labels, setLabels] = useState('Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec');
  const [datasets, setDatasets] = useState([
    { name: '2024 Revenue', data: '12400, 15200, 13800, 16500, 18200, 17100, 19800, 21000, 18500, 22300, 20100, 24500', color: '#6366f1' },
    { name: '2023 Revenue', data: '10200, 11800, 12500, 13200, 14800, 15500, 16200, 17800, 15900, 18200, 17100, 19800', color: '#f59e0b' },
  ]);
  const [showLegend, setShowLegend] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [filled, setFilled] = useState(false);
  const [tension, setTension] = useState(0.3);
  const chartRef = useRef(null);

  const types = [
    { id: 'bar', icon: '📊', label: 'Bar' },
    { id: 'line', icon: '📈', label: 'Line' },
    { id: 'pie', icon: '🥧', label: 'Pie' },
    { id: 'doughnut', icon: '🍩', label: 'Doughnut' },
    { id: 'radar', icon: '🕸️', label: 'Radar' },
    { id: 'polarArea', icon: '🎯', label: 'Polar' },
  ];

  const presets = [
    { name: 'Revenue', title: 'Monthly Revenue', labels: 'Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec', datasets: [{ name: '2024', data: '12400, 15200, 13800, 16500, 18200, 17100, 19800, 21000, 18500, 22300, 20100, 24500', color: '#6366f1' }], type: 'bar' },
    { name: 'Traffic', title: 'Website Traffic', labels: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun', datasets: [{ name: 'Visitors', data: '4200, 5100, 4800, 5600, 6200, 3100, 2800', color: '#10b981' }, { name: 'Page Views', data: '12500, 15300, 14200, 16800, 18600, 9300, 8400', color: '#f59e0b' }], type: 'line' },
    { name: 'Market Share', title: 'Browser Market Share', labels: 'Chrome, Safari, Firefox, Edge, Other', datasets: [{ name: 'Share %', data: '65, 18, 8, 5, 4', color: '#6366f1' }], type: 'doughnut' },
    { name: 'Skills', title: 'Developer Skills', labels: 'JavaScript, React, Node.js, Python, CSS, SQL', datasets: [{ name: 'Proficiency', data: '90, 85, 75, 70, 88, 72', color: '#8b5cf6' }], type: 'radar' },
  ];

  const parsedLabels = labels.split(',').map(s => s.trim()).filter(Boolean);
  const parsedDatasets = datasets.map((ds, i) => ({
    label: ds.name,
    data: ds.data.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n)),
    backgroundColor: ['pie', 'doughnut', 'polarArea'].includes(chartType)
      ? CHART_COLORS.slice(0, parsedLabels.length)
      : ds.color + (chartType === 'bar' ? 'cc' : '33'),
    borderColor: ['pie', 'doughnut', 'polarArea'].includes(chartType) ? CHART_COLORS.slice(0, parsedLabels.length) : ds.color,
    borderWidth: 2,
    fill: filled,
    tension,
    pointRadius: chartType === 'line' ? 4 : undefined,
    pointHoverRadius: chartType === 'line' ? 6 : undefined,
  }));

  const chartData = { labels: parsedLabels, datasets: parsedDatasets };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: showLegend, position: 'top', labels: { color: 'var(--text-primary)', font: { family: "'Inter', sans-serif", size: 12 } } },
      title: { display: !!title, text: title, color: 'var(--text-primary)', font: { family: "'Inter', sans-serif", size: 16, weight: 'bold' } },
    },
    scales: ['bar', 'line'].includes(chartType) ? {
      x: { grid: { display: showGrid, color: 'rgba(128,128,128,0.1)' }, ticks: { color: 'var(--text-secondary)' } },
      y: { grid: { display: showGrid, color: 'rgba(128,128,128,0.1)' }, ticks: { color: 'var(--text-secondary)' }, beginAtZero: true },
    } : undefined,
  };

  const ChartComponent = { bar: Bar, line: Line, pie: Pie, doughnut: Doughnut, radar: Radar, polarArea: PolarArea }[chartType] || Bar;

  const addDataset = () => {
    const idx = datasets.length;
    setDatasets([...datasets, { name: `Dataset ${idx + 1}`, data: parsedLabels.map(() => Math.floor(Math.random() * 100)).join(', '), color: CHART_COLORS[idx % CHART_COLORS.length] }]);
  };

  const updateDataset = (i, field, val) => setDatasets(datasets.map((d, j) => j === i ? { ...d, [field]: val } : d));
  const removeDataset = i => setDatasets(datasets.filter((_, j) => j !== i));

  const exportPNG = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.toBase64Image('image/png', 1);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chart-${Date.now()}.png`;
    a.click();
  };

  const applyPreset = p => { setTitle(p.title); setLabels(p.labels); setDatasets(p.datasets); setChartType(p.type); };

  const inputStyle = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.85rem', fontFamily: 'inherit' };

  return (
    <ToolPage title="Chart Maker" description="Create beautiful charts — bar, line, pie, doughnut, radar, and polar area — with live preview and PNG export." icon="📊" color="#6366f1">
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            {types.map(t => (
              <button key={t.id} className={`pro-seg-btn ${chartType === t.id ? 'active' : ''}`} onClick={() => setChartType(t.id)}>{t.icon} {t.label}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={exportPNG}>📥 Export PNG</button>
        </div>
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Presets:</span>
          <div className="pro-btn-group">
            {presets.map(p => (
              <button key={p.name} className="pro-seg-btn" onClick={() => applyPreset(p)}>{p.name}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>⚙️ Settings</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Chart Title</label>
              <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Labels (comma separated)</label>
              <input style={inputStyle} value={labels} onChange={e => setLabels(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={showLegend} onChange={e => setShowLegend(e.target.checked)} /> Legend
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} /> Grid
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={filled} onChange={e => setFilled(e.target.checked)} /> Fill
              </label>
            </div>
            {chartType === 'line' && (
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Tension: {tension}</label>
                <input type="range" min="0" max="1" step="0.1" value={tension} onChange={e => setTension(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
            )}
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>📊 Datasets</span><button className="btn btn-primary btn-sm" onClick={addDataset}>➕ Add</button></div>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 260, overflowY: 'auto' }}>
            {datasets.map((ds, i) => (
              <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
                  <input type="color" value={ds.color} onChange={e => updateDataset(i, 'color', e.target.value)} style={{ width: 28, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer' }} />
                  <input style={{ ...inputStyle, flex: 1 }} value={ds.name} onChange={e => updateDataset(i, 'name', e.target.value)} placeholder="Dataset name" />
                  {datasets.length > 1 && <button onClick={() => removeDataset(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>✕</button>}
                </div>
                <input style={inputStyle} value={ds.data} onChange={e => updateDataset(i, 'data', e.target.value)} placeholder="Data values (comma separated)" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📊 Preview</span></div>
        <div className="responsive-chart-preview" style={{ padding: 16, height: 400 }}>
          <ChartComponent ref={chartRef} data={chartData} options={chartOptions} />
        </div>
      </div>
    </ToolPage>
  );
};

export default ChartMaker;
