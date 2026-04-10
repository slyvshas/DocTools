import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const TermsOfServiceGenerator = () => {
  const [config, setConfig] = useState({
    companyName: 'Acme Corp',
    website: 'https://acme.com',
    email: 'legal@acme.com',
    country: 'United States',
    state: 'California',
    effectiveDate: new Date().toISOString().slice(0, 10),
    appType: 'website',
    hasPaidServices: true,
    hasSubscription: true,
    hasFreeTrial: true,
    freeTrialDays: 14,
    hasRefundPolicy: true,
    refundDays: 30,
    hasUserAccounts: true,
    minAge: 18,
    allowsUserContent: true,
    hasApi: false,
    hasIntellectualProperty: true,
    limitLiability: true,
    hasArbitration: true,
    hasTermination: true,
    hasIndemnification: true,
    hasDisclaimers: true,
    governingLaw: 'State of California, United States',
  });

  const set = (key, val) => setConfig(c => ({ ...c, [key]: val }));

  const tos = useMemo(() => {
    const c = config;
    const sections = [];

    sections.push(`# Terms of Service for ${c.companyName}\n\n**Effective Date:** ${c.effectiveDate}\n\n**Website:** ${c.website}\n**Contact:** ${c.email}\n\n---\n`);

    sections.push(`## 1. Agreement to Terms\n\nBy accessing or using the ${c.appType} operated by ${c.companyName} ("we," "our," or "us"), located at ${c.website}, you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you do not have permission to access the ${c.appType}.\n\nThese Terms apply to all visitors, users, and others who access or use the ${c.appType}.\n`);

    if (c.hasUserAccounts) {
      sections.push(`## 2. User Accounts\n\nWhen you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms.\n\n**Account Responsibilities:**\n- You are responsible for safeguarding the password that you use to access the ${c.appType}\n- You agree not to disclose your password to any third party\n- You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account\n- You must be at least ${c.minAge} years of age to use this ${c.appType}\n\nWe reserve the right to refuse service, terminate accounts, or remove or edit content in our sole discretion.\n`);
    }

    sections.push(`## ${c.hasUserAccounts ? '3' : '2'}. Acceptable Use\n\nYou agree not to use the ${c.appType}:\n\n- In any way that violates any applicable federal, state, local, or international law or regulation\n- To transmit, or procure the sending of, any advertising or promotional material, including "spam"\n- To impersonate or attempt to impersonate ${c.companyName}, an employee, another user, or any other person or entity\n- To engage in any conduct that restricts or inhibits anyone's use or enjoyment of the ${c.appType}\n- To introduce any viruses, trojan horses, worms, logic bombs, or other malicious material\n- To attempt to gain unauthorized access to any portion of the ${c.appType}\n- To use any robot, spider, or other automatic device to monitor or copy any material on the ${c.appType}\n`);

    if (c.allowsUserContent) {
      sections.push(`## User-Generated Content\n\nOur ${c.appType} may allow you to post, link, store, share, and otherwise make available certain information, text, graphics, videos, or other material ("User Content").\n\n**You retain ownership** of any intellectual property rights that you hold in the User Content you submit.\n\nBy posting User Content, you grant us a non-exclusive, worldwide, royalty-free license to use, reproduce, modify, and display such User Content in connection with operating and providing the ${c.appType}.\n\n**You represent and warrant that:**\n- You own or control all rights to the User Content\n- The User Content does not violate the privacy rights, publicity rights, copyrights, or other rights of any person\n- The User Content does not contain any defamatory, obscene, or illegal material\n\nWe have the right to remove any User Content that violates these Terms or that we find objectionable.\n`);
    }

    if (c.hasPaidServices) {
      sections.push(`## Payments and Billing\n\n${c.hasSubscription ? `**Subscriptions:** Some parts of the ${c.appType} are billed on a subscription basis. You will be billed in advance on a recurring and periodic basis. Billing cycles are set on a monthly or annual basis.\n\n` : ''}${c.hasFreeTrial ? `**Free Trial:** ${c.companyName} may offer a free trial period of ${c.freeTrialDays} days. You may be required to enter billing information to sign up for the free trial. If you do not cancel before the trial period ends, you will be automatically charged.\n\n` : ''}**Payment Terms:**\n- All fees are exclusive of all taxes, levies, or duties imposed by taxing authorities\n- A valid payment method is required to process the payment\n- You agree to pay all charges at the prices then in effect for your purchases\n- You authorize us to charge your chosen payment provider\n\n${c.hasRefundPolicy ? `**Refund Policy:** We offer a ${c.refundDays}-day money-back guarantee. If you are not satisfied with our ${c.appType}, you may request a full refund within ${c.refundDays} days of your initial purchase. Refund requests should be sent to ${c.email}.\n` : '**Refund Policy:** All sales are final. No refunds will be issued unless required by applicable law.\n'}`);
    }

    if (c.hasIntellectualProperty) {
      sections.push(`## Intellectual Property\n\nThe ${c.appType} and its original content (excluding User Content), features, and functionality are and will remain the exclusive property of ${c.companyName} and its licensors. The ${c.appType} is protected by copyright, trademark, and other laws of both ${c.country} and foreign countries.\n\nOur trademarks and trade dress may not be used in connection with any product or service without the prior written consent of ${c.companyName}.\n`);
    }

    if (c.hasDisclaimers) {
      sections.push(`## Disclaimers\n\nYour use of the ${c.appType} is at your sole risk. The ${c.appType} is provided on an "AS IS" and "AS AVAILABLE" basis. The ${c.appType} is provided without warranties of any kind, whether express or implied, including, but not limited to, implied warranties of merchantability, fitness for a particular purpose, non-infringement, or course of performance.\n\n${c.companyName}, its subsidiaries, affiliates, and its licensors do not warrant that:\n- The ${c.appType} will function uninterrupted, secure, or available at any particular time or location\n- Any errors or defects will be corrected\n- The ${c.appType} is free of viruses or other harmful components\n- The results of using the ${c.appType} will meet your requirements\n`);
    }

    if (c.limitLiability) {
      sections.push(`## Limitation of Liability\n\nIn no event shall ${c.companyName}, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:\n\n- Your access to or use of or inability to access or use the ${c.appType}\n- Any conduct or content of any third party on the ${c.appType}\n- Any content obtained from the ${c.appType}\n- Unauthorized access, use, or alteration of your transmissions or content\n\nThis limitation applies whether the alleged liability is based on warranty, contract, tort, negligence, strict liability, or any other basis, even if ${c.companyName} has been advised of the possibility of such damage.\n`);
    }

    if (c.hasIndemnification) {
      sections.push(`## Indemnification\n\nYou agree to defend, indemnify, and hold harmless ${c.companyName} and its licensees, licensors, employees, contractors, agents, officers, and directors from and against any and all claims, damages, obligations, losses, liabilities, costs or debt, and expenses (including but not limited to attorney's fees) arising from:\n\n- Your use of and access to the ${c.appType}\n- Your violation of any term of these Terms\n- Your violation of any third-party right, including any copyright, property, or privacy right\n- Any claim that your User Content caused damage to a third party\n`);
    }

    if (c.hasArbitration) {
      sections.push(`## Dispute Resolution\n\nAny disputes arising out of or relating to these Terms or the ${c.appType} shall be resolved through binding arbitration in accordance with the rules of the American Arbitration Association. The arbitration shall be conducted in ${c.state || c.country}.\n\n**Class Action Waiver:** You agree that any arbitration or proceeding shall be limited to the dispute between us and you individually. You agree to waive the right to participate as a plaintiff or class member in any purported class action or representative proceeding.\n`);
    }

    if (c.hasTermination) {
      sections.push(`## Termination\n\nWe may terminate or suspend your account immediately, without prior notice or liability, for any reason, including without limitation if you breach the Terms.\n\nUpon termination, your right to use the ${c.appType} will immediately cease. If you wish to terminate your account, you may simply discontinue using the ${c.appType} or contact us at ${c.email}.\n\nAll provisions of the Terms which by their nature should survive termination shall survive, including ownership provisions, warranty disclaimers, indemnity, and limitations of liability.\n`);
    }

    sections.push(`## Governing Law\n\nThese Terms shall be governed and construed in accordance with the laws of ${c.governingLaw}, without regard to its conflict of law provisions.\n\nOur failure to enforce any right or provision of these Terms will not be considered a waiver of those rights.\n`);

    sections.push(`## Changes to Terms\n\nWe reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days' notice prior to any new terms taking effect.\n\nBy continuing to access or use our ${c.appType} after those revisions become effective, you agree to be bound by the revised terms.\n`);

    sections.push(`## Contact Us\n\nIf you have any questions about these Terms, please contact us:\n\n- **Email:** ${c.email}\n- **Website:** ${c.website}\n- **Company:** ${c.companyName}\n\n---\n\n*These terms of service were generated by DocToolKit Terms of Service Generator. They are provided as a template and should be reviewed by a legal professional before use.*`);

    return sections.join('\n');
  }, [config]);

  const copy = () => navigator.clipboard.writeText(tos);
  const download = () => {
    const blob = new Blob([tos], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'terms-of-service.md';
    a.click();
  };

  const toggle = (key) => (
    <div onClick={() => set(key, !config[key])} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--bg-secondary)', borderRadius: 8, cursor: 'pointer', border: `1px solid ${config[key] ? 'var(--accent-primary)' : 'var(--border-color)'}` }}>
      <span style={{ fontSize: '1.1rem' }}>{config[key] ? '✅' : '⬜'}</span>
      <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).replace('Has ', '').replace('Allows', 'Allow')}</span>
    </div>
  );

  const inputStyle = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.85rem', fontFamily: 'inherit' };
  const labelStyle = { fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <ToolPage title="Terms of Service Generator" description="Generate comprehensive Terms of Service with payment terms, liability clauses, and arbitration provisions." icon="📜" color="#f59e0b">
      <div className="pro-stats-row" style={{ marginBottom: 16 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{tos.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{tos.split(/\s+/).length}</span><span className="pro-stat-key">Words</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{tos.split('## ').length - 1}</span><span className="pro-stat-key">Sections</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">⚖️</span><div><span className="pro-stat-val">{config.hasArbitration ? 'Arb' : 'Court'}</span><span className="pro-stat-key">Disputes</span></div></div>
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
                <div><label style={labelStyle}>State</label><input style={inputStyle} value={config.state} onChange={e => set('state', e.target.value)} /></div>
              </div>
              <div className="responsive-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div><label style={labelStyle}>Effective Date</label><input type="date" style={inputStyle} value={config.effectiveDate} onChange={e => set('effectiveDate', e.target.value)} /></div>
                <div><label style={labelStyle}>App Type</label>
                  <select style={inputStyle} value={config.appType} onChange={e => set('appType', e.target.value)}>
                    <option value="website">Website</option>
                    <option value="mobile application">Mobile App</option>
                    <option value="web application">Web App</option>
                    <option value="SaaS platform">SaaS Platform</option>
                  </select>
                </div>
              </div>
              <div><label style={labelStyle}>Governing Law</label><input style={inputStyle} value={config.governingLaw} onChange={e => set('governingLaw', e.target.value)} /></div>
            </div>
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><span>💳 Services & Features</span></div>
            <div className="responsive-grid-2col" style={{ padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {toggle('hasPaidServices')}
              {toggle('hasSubscription')}
              {toggle('hasFreeTrial')}
              {toggle('hasRefundPolicy')}
              {toggle('hasUserAccounts')}
              {toggle('allowsUserContent')}
              {toggle('hasApi')}
              {toggle('hasIntellectualProperty')}
            </div>
            {config.hasFreeTrial && (
              <div style={{ padding: '0 12px 8px' }}>
                <label style={labelStyle}>Free Trial Days</label>
                <input type="number" style={inputStyle} value={config.freeTrialDays} onChange={e => set('freeTrialDays', Number(e.target.value) || 7)} />
              </div>
            )}
            {config.hasRefundPolicy && (
              <div style={{ padding: '0 12px 8px' }}>
                <label style={labelStyle}>Refund Period (days)</label>
                <input type="number" style={inputStyle} value={config.refundDays} onChange={e => set('refundDays', Number(e.target.value) || 30)} />
              </div>
            )}
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><span>⚖️ Legal Clauses</span></div>
            <div className="responsive-grid-2col" style={{ padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {toggle('limitLiability')}
              {toggle('hasArbitration')}
              {toggle('hasTermination')}
              {toggle('hasIndemnification')}
              {toggle('hasDisclaimers')}
            </div>
            <div style={{ padding: '0 12px 12px' }}>
              <label style={labelStyle}>Minimum Age</label>
              <select style={inputStyle} value={config.minAge} onChange={e => set('minAge', Number(e.target.value))}>
                {[13, 16, 18, 21].map(a => <option key={a} value={a}>{a} years</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="pro-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="pro-panel-header">
            <span>📜 Generated Terms of Service</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" onClick={copy}>📋 Copy</button>
              <button className="btn btn-primary btn-sm" onClick={download}>💾 Download .md</button>
            </div>
          </div>
          <textarea className="code-textarea" value={tos} readOnly style={{ flex: 1, minHeight: 600 }} />
        </div>
      </div>
    </ToolPage>
  );
};

export default TermsOfServiceGenerator;
