import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const InvoiceGenerator = () => {
  const [company, setCompany] = useState({ name: 'Acme Corp', address: '123 Main St, New York, NY 10001', email: 'billing@acme.com', phone: '(555) 123-4567' });
  const [client, setClient] = useState({ name: 'Client Company', address: '456 Oak Ave, San Francisco, CA 94102', email: 'accounts@client.com' });
  const [invoiceNo, setInvoiceNo] = useState('INV-' + String(Date.now()).slice(-6));
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [items, setItems] = useState([
    { id: 1, desc: 'Web Development Services', qty: 40, rate: 150 },
    { id: 2, desc: 'UI/UX Design', qty: 20, rate: 120 },
    { id: 3, desc: 'Server Setup & Configuration', qty: 8, rate: 200 },
  ]);
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Payment is due within 30 days. Thank you for your business!');
  const [currency, setCurrency] = useState('USD');
  const [nextId, setNextId] = useState(4);

  const currencies = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'C$', AUD: 'A$' };
  const sym = currencies[currency] || '$';

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const discountAmt = subtotal * (discount / 100);
  const taxable = subtotal - discountAmt;
  const tax = taxable * (taxRate / 100);
  const total = taxable + tax;

  const addItem = () => { setItems([...items, { id: nextId, desc: '', qty: 1, rate: 0 }]); setNextId(n => n + 1); };
  const removeItem = id => setItems(items.filter(i => i.id !== id));
  const updateItem = (id, field, val) => setItems(items.map(i => i.id === id ? { ...i, [field]: field === 'desc' ? val : Number(val) || 0 } : i));

  const fmt = n => sym + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const printInvoice = () => {
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${invoiceNo}</title>
    <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Inter',system-ui,sans-serif;padding:40px;color:#1a1a2e;max-width:800px;margin:0 auto}
    .header{display:flex;justify-content:space-between;margin-bottom:40px}.brand h1{font-size:28px;color:#6366f1}.brand p{color:#64748b;font-size:13px;margin-top:2px}
    .inv-meta{text-align:right}.inv-meta h2{font-size:36px;color:#6366f1;font-weight:800}.inv-meta p{font-size:13px;color:#64748b}
    .parties{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:32px}.party-label{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6366f1;font-weight:700;margin-bottom:6px}
    .party h3{font-size:16px;font-weight:700;margin-bottom:2px}.party p{font-size:13px;color:#64748b;line-height:1.5}
    table{width:100%;border-collapse:collapse;margin-bottom:24px}th{background:#f1f5f9;padding:10px 12px;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:#64748b;font-weight:700}
    td{padding:12px;border-bottom:1px solid #e2e8f0;font-size:14px}.text-right{text-align:right}
    .totals{margin-left:auto;width:280px}.totals .row{display:flex;justify-content:space-between;padding:6px 0;font-size:14px;color:#64748b}
    .totals .total-row{border-top:2px solid #6366f1;padding-top:10px;margin-top:6px;font-size:20px;font-weight:800;color:#1a1a2e}
    .notes{margin-top:40px;padding:16px;background:#f8fafc;border-radius:8px;font-size:13px;color:#64748b;line-height:1.6}
    .notes strong{color:#1a1a2e}
    @media print{body{padding:20px}}
    </style></head><body>
    <div class="header"><div class="brand"><h1>${company.name}</h1><p>${company.address}</p><p>${company.email} · ${company.phone}</p></div>
    <div class="inv-meta"><h2>INVOICE</h2><p><strong>${invoiceNo}</strong></p><p>Date: ${invoiceDate}</p><p>Due: ${dueDate}</p></div></div>
    <div class="parties"><div class="party"><div class="party-label">Bill To</div><h3>${client.name}</h3><p>${client.address}</p><p>${client.email}</p></div>
    <div class="party"><div class="party-label">Payment Info</div><p>Currency: ${currency}</p><p>Tax Rate: ${taxRate}%</p>${discount > 0 ? `<p>Discount: ${discount}%</p>` : ''}</div></div>
    <table><thead><tr><th>#</th><th>Description</th><th class="text-right">Qty</th><th class="text-right">Rate</th><th class="text-right">Amount</th></tr></thead>
    <tbody>${items.map((it, i) => `<tr><td>${i + 1}</td><td>${it.desc}</td><td class="text-right">${it.qty}</td><td class="text-right">${fmt(it.rate)}</td><td class="text-right">${fmt(it.qty * it.rate)}</td></tr>`).join('')}</tbody></table>
    <div class="totals"><div class="row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
    ${discount > 0 ? `<div class="row"><span>Discount (${discount}%)</span><span>-${fmt(discountAmt)}</span></div>` : ''}
    <div class="row"><span>Tax (${taxRate}%)</span><span>${fmt(tax)}</span></div>
    <div class="row total-row"><span>Total</span><span>${fmt(total)}</span></div></div>
    ${notes ? `<div class="notes"><strong>Notes:</strong><br/>${notes}</div>` : ''}
    </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 300);
  };

  const inputStyle = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.85rem', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <ToolPage title="Invoice Generator" description="Create professional invoices with line items, tax, discounts, and print/PDF export." icon="🧾" color="#6366f1">
      <div className="pro-stats-row" style={{ marginBottom: 16 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{items.length}</span><span className="pro-stat-key">Items</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">💰</span><div><span className="pro-stat-val">{fmt(subtotal)}</span><span className="pro-stat-key">Subtotal</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🏷️</span><div><span className="pro-stat-val">{fmt(tax)}</span><span className="pro-stat-key">Tax</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">✨</span><div><span className="pro-stat-val">{fmt(total)}</span><span className="pro-stat-key">Total</span></div></div>
      </div>

      <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>🏢 Your Company</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div><label style={labelStyle}>Company Name</label><input style={inputStyle} value={company.name} onChange={e => setCompany({ ...company, name: e.target.value })} /></div>
            <div><label style={labelStyle}>Address</label><input style={inputStyle} value={company.address} onChange={e => setCompany({ ...company, address: e.target.value })} /></div>
            <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div><label style={labelStyle}>Email</label><input style={inputStyle} value={company.email} onChange={e => setCompany({ ...company, email: e.target.value })} /></div>
              <div><label style={labelStyle}>Phone</label><input style={inputStyle} value={company.phone} onChange={e => setCompany({ ...company, phone: e.target.value })} /></div>
            </div>
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>👤 Bill To</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div><label style={labelStyle}>Client Name</label><input style={inputStyle} value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} /></div>
            <div><label style={labelStyle}>Address</label><input style={inputStyle} value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} /></div>
            <div><label style={labelStyle}>Email</label><input style={inputStyle} value={client.email} onChange={e => setClient({ ...client, email: e.target.value })} /></div>
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>⚙️ Invoice Details</span></div>
        <div className="responsive-grid-5col" style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
          <div><label style={labelStyle}>Invoice #</label><input style={inputStyle} value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} /></div>
          <div><label style={labelStyle}>Date</label><input type="date" style={inputStyle} value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} /></div>
          <div><label style={labelStyle}>Due Date</label><input type="date" style={inputStyle} value={dueDate} onChange={e => setDueDate(e.target.value)} /></div>
          <div><label style={labelStyle}>Currency</label>
            <select style={inputStyle} value={currency} onChange={e => setCurrency(e.target.value)}>
              {Object.entries(currencies).map(([k, v]) => <option key={k} value={k}>{k} ({v})</option>)}
            </select>
          </div>
          <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><label style={labelStyle}>Tax %</label><input type="number" style={inputStyle} value={taxRate} onChange={e => setTaxRate(Number(e.target.value) || 0)} /></div>
            <div><label style={labelStyle}>Disc %</label><input type="number" style={inputStyle} value={discount} onChange={e => setDiscount(Number(e.target.value) || 0)} /></div>
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📝 Line Items</span>
          <button className="btn btn-primary btn-sm" onClick={addItem}>➕ Add Item</button>
        </div>
        <div className="invoice-table-wrap" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-tertiary)' }}>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>#</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>Description</th>
                <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', width: 80 }}>Qty</th>
                <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', width: 100 }}>Rate</th>
                <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', width: 110 }}>Amount</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '8px 12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{i + 1}</td>
                  <td style={{ padding: '8px 12px' }}><input style={{ ...inputStyle, border: 'none', background: 'transparent', padding: '4px 0' }} value={item.desc} onChange={e => updateItem(item.id, 'desc', e.target.value)} placeholder="Item description" /></td>
                  <td style={{ padding: '8px 12px' }}><input type="number" style={{ ...inputStyle, textAlign: 'right', width: 70, border: 'none', background: 'transparent' }} value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)} /></td>
                  <td style={{ padding: '8px 12px' }}><input type="number" style={{ ...inputStyle, textAlign: 'right', width: 90, border: 'none', background: 'transparent' }} value={item.rate} onChange={e => updateItem(item.id, 'rate', e.target.value)} /></td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>{fmt(item.qty * item.rate)}</td>
                  <td style={{ padding: '8px 4px' }}><button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="responsive-totals" style={{ width: 260, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}><span>Subtotal</span><span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{fmt(subtotal)}</span></div>
            {discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#ef4444' }}><span>Discount ({discount}%)</span><span style={{ fontFamily: "'JetBrains Mono', monospace" }}>-{fmt(discountAmt)}</span></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}><span>Tax ({taxRate}%)</span><span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{fmt(tax)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 800, borderTop: '2px solid var(--accent-primary)', paddingTop: 8, marginTop: 4 }}><span>Total</span><span style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent-primary)' }}>{fmt(total)}</span></div>
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📎 Notes</span></div>
        <div style={{ padding: 16 }}><textarea className="code-textarea" style={{ minHeight: 60 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes..." /></div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button className="btn btn-primary btn-lg" onClick={printInvoice}>🖨️ Print / Save PDF</button>
      </div>
    </ToolPage>
  );
};

export default InvoiceGenerator;
