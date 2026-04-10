import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const PrivacyPolicyGenerator = () => {
  const [config, setConfig] = useState({
    companyName: 'Acme Corp',
    website: 'https://acme.com',
    email: 'privacy@acme.com',
    country: 'United States',
    effectiveDate: new Date().toISOString().slice(0, 10),
    collectsPersonalInfo: true,
    collectsEmail: true,
    collectsName: true,
    collectsPhone: false,
    collectsAddress: false,
    collectsPayment: true,
    collectsUsageData: true,
    collectsCookies: true,
    usesAnalytics: true,
    analyticsProvider: 'Google Analytics',
    usesThirdPartyServices: true,
    allowsChildrenData: false,
    childrenAge: 13,
    gdprCompliant: true,
    ccpaCompliant: true,
    dataRetentionPeriod: '2 years',
    hasDataDeletion: true,
    hasDataExport: true,
    usesEncryption: true,
    sharesWithThirdParties: false,
    hasNewsletters: true,
    appType: 'website',
  });

  const set = (key, val) => setConfig(c => ({ ...c, [key]: val }));

  const policy = useMemo(() => {
    const c = config;
    const sections = [];

    sections.push(`# Privacy Policy for ${c.companyName}\n\n**Effective Date:** ${c.effectiveDate}\n\n**Website:** ${c.website}\n**Contact:** ${c.email}\n\n---\n`);

    sections.push(`## 1. Introduction\n\nWelcome to ${c.companyName} ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our ${c.appType}${c.website ? ` at ${c.website}` : ''}.\n\nPlease read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the ${c.appType}.\n`);

    if (c.collectsPersonalInfo) {
      let dataTypes = [];
      if (c.collectsName) dataTypes.push('Full name');
      if (c.collectsEmail) dataTypes.push('Email address');
      if (c.collectsPhone) dataTypes.push('Phone number');
      if (c.collectsAddress) dataTypes.push('Mailing address');
      if (c.collectsPayment) dataTypes.push('Payment information (credit card numbers, billing address)');
      if (c.collectsUsageData) dataTypes.push('Usage data (pages visited, time spent, interactions)');
      if (c.collectsCookies) dataTypes.push('Cookies and tracking technologies data');

      sections.push(`## 2. Information We Collect\n\nWe collect information that you voluntarily provide to us when you register on the ${c.appType}, express an interest in obtaining information about us or our products and services, or otherwise contact us.\n\n**Personal Information Collected:**\n${dataTypes.map(d => `- ${d}`).join('\n')}\n\n**Automatically Collected Information:**\nWhen you visit our ${c.appType}, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies installed on your device. Additionally, as you browse, we collect information about the individual web pages you view, what websites or search terms referred you, and information about how you interact with the ${c.appType}.\n`);
    }

    sections.push(`## 3. How We Use Your Information\n\nWe use the information we collect in the following ways:\n\n- To provide, operate, and maintain our ${c.appType}\n- To improve, personalize, and expand our ${c.appType}\n- To understand and analyze how you use our ${c.appType}\n- To develop new products, services, features, and functionality\n${c.collectsEmail ? '- To communicate with you, including for customer service, updates, and marketing\n' : ''}${c.hasNewsletters ? '- To send you emails and newsletters (with your consent)\n' : ''}- To find and prevent fraud\n- To comply with legal obligations\n`);

    if (c.collectsCookies) {
      sections.push(`## 4. Cookies and Tracking Technologies\n\nWe use cookies and similar tracking technologies to track activity on our ${c.appType} and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier.\n\n**Types of Cookies We Use:**\n- **Essential Cookies:** Required for the operation of our ${c.appType}\n- **Analytics Cookies:** Allow us to recognize and count visitors and see how visitors move around our ${c.appType}\n- **Functional Cookies:** Used to recognize you when you return to our ${c.appType}\n${c.usesAnalytics ? `- **Third-Party Analytics:** We use ${c.analyticsProvider} to monitor and analyze the use of our ${c.appType}\n` : ''}\n\nYou can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our ${c.appType}.\n`);
    }

    if (c.sharesWithThirdParties || c.usesThirdPartyServices) {
      sections.push(`## 5. Third-Party Services\n\n${c.sharesWithThirdParties ? `We may share your information with third parties in certain situations, including:\n- Business partners and affiliates\n- Service providers who assist in operating our ${c.appType}\n- Analytics providers\n- Payment processors\n\n` : ''}${c.usesThirdPartyServices ? `We use the following third-party services:\n${c.usesAnalytics ? `- **${c.analyticsProvider}** — Web analytics service\n` : ''}- **Payment Processors** — To process transactions securely\n- **Email Service Providers** — To send communications\n\nThese third parties have their own privacy policies addressing how they use such information.\n` : ''}`);
    }

    sections.push(`## 6. Data Security\n\nWe have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process.${c.usesEncryption ? ' We use encryption (SSL/TLS) to protect data transmitted over the internet.' : ''} However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.\n`);

    sections.push(`## 7. Data Retention\n\nWe will retain your personal information only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use your information to the extent necessary to comply with our legal obligations, resolve disputes, and enforce our policies.\n\n**Retention Period:** ${c.dataRetentionPeriod}\n`);

    if (c.gdprCompliant) {
      sections.push(`## 8. Your Rights Under GDPR\n\nIf you are a resident of the European Economic Area (EEA), you have certain data protection rights:\n\n- **Right of Access** — You have the right to request copies of your personal data\n- **Right to Rectification** — You have the right to request correction of inaccurate data\n- **Right to Erasure** — You have the right to request deletion of your personal data\n- **Right to Restrict Processing** — You have the right to request restriction of processing\n- **Right to Data Portability** — You have the right to request transfer of your data\n- **Right to Object** — You have the right to object to our processing of your personal data\n\nTo exercise any of these rights, please contact us at ${c.email}.\n`);
    }

    if (c.ccpaCompliant) {
      sections.push(`## ${c.gdprCompliant ? '9' : '8'}. Your Rights Under CCPA\n\nIf you are a California resident, you have the following rights under the California Consumer Privacy Act (CCPA):\n\n- **Right to Know** — You can request information about personal data we collect, use, and disclose\n- **Right to Delete** — You can request deletion of your personal data\n- **Right to Opt-Out** — You can opt out of the sale of your personal data\n- **Right to Non-Discrimination** — We will not discriminate against you for exercising your CCPA rights\n\nTo exercise your rights, please contact us at ${c.email}.\n`);
    }

    if (!c.allowsChildrenData) {
      sections.push(`## ${c.gdprCompliant && c.ccpaCompliant ? '10' : c.gdprCompliant || c.ccpaCompliant ? '9' : '8'}. Children's Privacy\n\nOur ${c.appType} is not intended for children under the age of ${c.childrenAge}. We do not knowingly collect personal information from children under ${c.childrenAge}. If we become aware that we have collected personal data from a child under age ${c.childrenAge}, we will take steps to delete that information.\n`);
    }

    if (c.hasDataDeletion || c.hasDataExport) {
      sections.push(`## Your Data Rights\n\n${c.hasDataDeletion ? `**Data Deletion:** You may request deletion of your personal data at any time by contacting us at ${c.email}. We will process your request within 30 days.\n\n` : ''}${c.hasDataExport ? `**Data Export:** You may request a copy of your personal data in a machine-readable format by contacting us at ${c.email}.\n` : ''}`);
    }

    sections.push(`## Changes to This Privacy Policy\n\nWe may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Effective Date" at the top.\n\nWe encourage you to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.\n`);

    sections.push(`## Contact Us\n\nIf you have any questions about this Privacy Policy, please contact us:\n\n- **Email:** ${c.email}\n- **Website:** ${c.website}\n- **Company:** ${c.companyName}${c.country ? `\n- **Country:** ${c.country}` : ''}\n\n---\n\n*This privacy policy was generated by DocToolKit Privacy Policy Generator. It is provided as a template and should be reviewed by a legal professional before use.*`);

    return sections.join('\n');
  }, [config]);

  const copy = () => navigator.clipboard.writeText(policy);
  const download = () => {
    const blob = new Blob([policy], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'privacy-policy.md';
    a.click();
  };

  const toggle = (key) => (
    <div onClick={() => set(key, !config[key])} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--bg-secondary)', borderRadius: 8, cursor: 'pointer', border: `1px solid ${config[key] ? 'var(--accent-primary)' : 'var(--border-color)'}` }}>
      <span style={{ fontSize: '1.1rem' }}>{config[key] ? '✅' : '⬜'}</span>
      <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).replace('Collects', '').replace('Uses', '').replace('Has', '').replace('Allows', '')}</span>
    </div>
  );

  const inputStyle = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.85rem', fontFamily: 'inherit' };
  const labelStyle = { fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <ToolPage title="Privacy Policy Generator" description="Generate a comprehensive, GDPR & CCPA compliant privacy policy for your website or app." icon="🔒" color="#10b981">
      <div className="pro-stats-row" style={{ marginBottom: 16 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{policy.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{policy.split(/\s+/).length}</span><span className="pro-stat-key">Words</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">{config.gdprCompliant ? '✅' : '❌'}</span><div><span className="pro-stat-val">GDPR</span><span className="pro-stat-key">{config.gdprCompliant ? 'Yes' : 'No'}</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">{config.ccpaCompliant ? '✅' : '❌'}</span><div><span className="pro-stat-val">CCPA</span><span className="pro-stat-key">{config.ccpaCompliant ? 'Yes' : 'No'}</span></div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="pro-panel">
            <div className="pro-panel-header"><span>🏢 Company Info</span></div>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div><label style={labelStyle}>Company Name</label><input style={inputStyle} value={config.companyName} onChange={e => set('companyName', e.target.value)} /></div>
              <div><label style={labelStyle}>Website URL</label><input style={inputStyle} value={config.website} onChange={e => set('website', e.target.value)} /></div>
              <div><label style={labelStyle}>Contact Email</label><input style={inputStyle} value={config.email} onChange={e => set('email', e.target.value)} /></div>
              <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div><label style={labelStyle}>Country</label><input style={inputStyle} value={config.country} onChange={e => set('country', e.target.value)} /></div>
                <div><label style={labelStyle}>Effective Date</label><input type="date" style={inputStyle} value={config.effectiveDate} onChange={e => set('effectiveDate', e.target.value)} /></div>
              </div>
              <div><label style={labelStyle}>App Type</label>
                <select style={inputStyle} value={config.appType} onChange={e => set('appType', e.target.value)}>
                  <option value="website">Website</option>
                  <option value="mobile application">Mobile App</option>
                  <option value="web application">Web App</option>
                  <option value="SaaS platform">SaaS Platform</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><span>📊 Data Collection</span></div>
            <div className="responsive-grid-2col" style={{ padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {toggle('collectsEmail')}
              {toggle('collectsName')}
              {toggle('collectsPhone')}
              {toggle('collectsAddress')}
              {toggle('collectsPayment')}
              {toggle('collectsUsageData')}
              {toggle('collectsCookies')}
              {toggle('usesAnalytics')}
            </div>
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><span>⚖️ Compliance</span></div>
            <div className="responsive-grid-2col" style={{ padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {toggle('gdprCompliant')}
              {toggle('ccpaCompliant')}
              {toggle('hasDataDeletion')}
              {toggle('hasDataExport')}
              {toggle('usesEncryption')}
              {toggle('sharesWithThirdParties')}
              {toggle('hasNewsletters')}
              {toggle('allowsChildrenData')}
            </div>
            <div style={{ padding: '0 12px 12px' }}>
              <label style={labelStyle}>Data Retention Period</label>
              <select style={inputStyle} value={config.dataRetentionPeriod} onChange={e => set('dataRetentionPeriod', e.target.value)}>
                {['6 months', '1 year', '2 years', '3 years', '5 years', 'As long as necessary'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="pro-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="pro-panel-header">
            <span>📄 Generated Privacy Policy</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" onClick={copy}>📋 Copy</button>
              <button className="btn btn-primary btn-sm" onClick={download}>💾 Download .md</button>
            </div>
          </div>
          <textarea className="code-textarea" value={policy} readOnly style={{ flex: 1, minHeight: 600 }} />
        </div>
      </div>
    </ToolPage>
  );
};

export default PrivacyPolicyGenerator;
