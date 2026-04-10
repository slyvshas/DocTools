import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════════════════
   RESUME BUILDER PRO — Professional CV Creator
   ═══════════════════════════════════════════════════════ */

// ─── 16 Languages ────────────────────────────────────
const LANGUAGES = [
  { id: 'en', name: 'English', flag: '🇺🇸', dir: 'ltr' },
  { id: 'es', name: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { id: 'fr', name: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { id: 'de', name: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { id: 'pt', name: 'Português', flag: '🇧🇷', dir: 'ltr' },
  { id: 'it', name: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
  { id: 'nl', name: 'Nederlands', flag: '🇳🇱', dir: 'ltr' },
  { id: 'pl', name: 'Polski', flag: '🇵🇱', dir: 'ltr' },
  { id: 'ru', name: 'Русский', flag: '🇷🇺', dir: 'ltr' },
  { id: 'zh', name: '中文', flag: '🇨🇳', dir: 'ltr' },
  { id: 'ja', name: '日本語', flag: '🇯🇵', dir: 'ltr' },
  { id: 'ko', name: '한국어', flag: '🇰🇷', dir: 'ltr' },
  { id: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { id: 'hi', name: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
  { id: 'tr', name: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
  { id: 'sv', name: 'Svenska', flag: '🇸🇪', dir: 'ltr' },
];

const LABELS = {
  en: { personal:'Personal Info', summary:'Professional Summary', experience:'Work Experience', education:'Education', skills:'Skills', languages:'Languages', certifications:'Certifications', projects:'Projects', awards:'Awards & Honors', publications:'Publications', volunteering:'Volunteering', interests:'Interests & Hobbies', references:'References', custom:'Custom Section' },
  es: { personal:'Datos Personales', summary:'Perfil Profesional', experience:'Experiencia Laboral', education:'Educación', skills:'Habilidades', languages:'Idiomas', certifications:'Certificaciones', projects:'Proyectos', awards:'Premios', publications:'Publicaciones', volunteering:'Voluntariado', interests:'Intereses', references:'Referencias', custom:'Sección Personalizada' },
  fr: { personal:'Informations Personnelles', summary:'Profil Professionnel', experience:'Expérience Professionnelle', education:'Formation', skills:'Compétences', languages:'Langues', certifications:'Certifications', projects:'Projets', awards:'Distinctions', publications:'Publications', volunteering:'Bénévolat', interests:'Centres d\'intérêt', references:'Références', custom:'Section Libre' },
  de: { personal:'Persönliche Daten', summary:'Profil', experience:'Berufserfahrung', education:'Ausbildung', skills:'Kenntnisse', languages:'Sprachen', certifications:'Zertifikate', projects:'Projekte', awards:'Auszeichnungen', publications:'Veröffentlichungen', volunteering:'Ehrenamt', interests:'Interessen', references:'Referenzen', custom:'Sonstiges' },
  pt: { personal:'Dados Pessoais', summary:'Resumo Profissional', experience:'Experiência', education:'Formação', skills:'Competências', languages:'Idiomas', certifications:'Certificações', projects:'Projetos', awards:'Prêmios', publications:'Publicações', volunteering:'Voluntariado', interests:'Interesses', references:'Referências', custom:'Personalizado' },
  it: { personal:'Dati Personali', summary:'Profilo', experience:'Esperienze', education:'Formazione', skills:'Competenze', languages:'Lingue', certifications:'Certificazioni', projects:'Progetti', awards:'Premi', publications:'Pubblicazioni', volunteering:'Volontariato', interests:'Interessi', references:'Referenze', custom:'Personalizzato' },
  nl: { personal:'Persoonlijk', summary:'Profiel', experience:'Werkervaring', education:'Opleiding', skills:'Vaardigheden', languages:'Talen', certifications:'Certificaten', projects:'Projecten', awards:'Prijzen', publications:'Publicaties', volunteering:'Vrijwilligerswerk', interests:'Interesses', references:'Referenties', custom:'Overig' },
  pl: { personal:'Dane Osobowe', summary:'Profil Zawodowy', experience:'Doświadczenie', education:'Wykształcenie', skills:'Umiejętności', languages:'Języki', certifications:'Certyfikaty', projects:'Projekty', awards:'Nagrody', publications:'Publikacje', volunteering:'Wolontariat', interests:'Zainteresowania', references:'Referencje', custom:'Inne' },
  ru: { personal:'Личные данные', summary:'О себе', experience:'Опыт работы', education:'Образование', skills:'Навыки', languages:'Языки', certifications:'Сертификаты', projects:'Проекты', awards:'Награды', publications:'Публикации', volunteering:'Волонтёрство', interests:'Интересы', references:'Рекомендации', custom:'Прочее' },
  zh: { personal:'个人信息', summary:'职业概述', experience:'工作经历', education:'教育背景', skills:'专业技能', languages:'语言能力', certifications:'证书', projects:'项目经验', awards:'荣誉奖项', publications:'发表作品', volunteering:'志愿服务', interests:'兴趣爱好', references:'推荐人', custom:'其他' },
  ja: { personal:'基本情報', summary:'職務概要', experience:'職務経歴', education:'学歴', skills:'スキル', languages:'語学力', certifications:'資格', projects:'プロジェクト', awards:'受賞歴', publications:'出版物', volunteering:'ボランティア', interests:'趣味', references:'推薦者', custom:'その他' },
  ko: { personal:'인적사항', summary:'자기소개', experience:'경력', education:'학력', skills:'기술', languages:'어학', certifications:'자격증', projects:'프로젝트', awards:'수상', publications:'출판', volunteering:'봉사활동', interests:'관심분야', references:'추천인', custom:'기타' },
  ar: { personal:'البيانات الشخصية', summary:'نبذة مهنية', experience:'الخبرات', education:'التعليم', skills:'المهارات', languages:'اللغات', certifications:'الشهادات', projects:'المشاريع', awards:'الجوائز', publications:'المنشورات', volunteering:'التطوع', interests:'الاهتمامات', references:'المراجع', custom:'أخرى' },
  hi: { personal:'व्यक्तिगत विवरण', summary:'प्रोफ़ाइल', experience:'कार्य अनुभव', education:'शिक्षा', skills:'कौशल', languages:'भाषाएँ', certifications:'प्रमाणपत्र', projects:'परियोजनाएँ', awards:'पुरस्कार', publications:'प्रकाशन', volunteering:'स्वयंसेवा', interests:'रुचियाँ', references:'संदर्भ', custom:'अन्य' },
  tr: { personal:'Kişisel Bilgiler', summary:'Özet', experience:'İş Deneyimi', education:'Eğitim', skills:'Beceriler', languages:'Diller', certifications:'Sertifikalar', projects:'Projeler', awards:'Ödüller', publications:'Yayınlar', volunteering:'Gönüllülük', interests:'İlgi Alanları', references:'Referanslar', custom:'Diğer' },
  sv: { personal:'Personuppgifter', summary:'Profil', experience:'Erfarenhet', education:'Utbildning', skills:'Kompetenser', languages:'Språk', certifications:'Certifikat', projects:'Projekt', awards:'Utmärkelser', publications:'Publikationer', volunteering:'Volontärarbete', interests:'Intressen', references:'Referenser', custom:'Övrigt' },
};

// ─── 14 Sections ─────────────────────────────────────
const ALL_SECTIONS = [
  'personal','summary','experience','education','skills',
  'languages','certifications','projects','awards',
  'publications','volunteering','interests','references','custom',
];
const DEFAULT_SECTIONS = ['personal','summary','experience','education','skills','languages','certifications','projects'];

const SECTION_ICONS = {
  personal:'👤', summary:'📋', experience:'💼', education:'🎓',
  skills:'⚡', languages:'🌐', certifications:'📜', projects:'🚀',
  awards:'🏆', publications:'📚', volunteering:'🤝', interests:'💡',
  references:'📞', custom:'✏️',
};

// ─── 12 Templates ────────────────────────────────────
const TEMPLATES = [
  { id:'classic',      name:'Classic',      accent:'#1e3a5f', family:"'Georgia','Times New Roman',serif",         layout:'single', desc:'Traditional serif layout' },
  { id:'modern',       name:'Modern',       accent:'#2563eb', family:"'Inter','Segoe UI',sans-serif",             layout:'single', desc:'Clean sans-serif design' },
  { id:'minimal',      name:'Minimal',      accent:'#374151', family:"'Helvetica Neue','Arial',sans-serif",       layout:'single', desc:'Ultra-clean whitespace' },
  { id:'creative',     name:'Creative',     accent:'#7c3aed', family:"'Poppins','Segoe UI',sans-serif",           layout:'single', desc:'Colorful header accent' },
  { id:'executive',    name:'Executive',    accent:'#0f172a', family:"'Garamond','Georgia',serif",                layout:'single', desc:'Sophisticated C-suite' },
  { id:'tech',         name:'Tech',         accent:'#06b6d4', family:"'JetBrains Mono','Fira Code',monospace",    layout:'single', desc:'Developer-focused mono' },
  { id:'academic',     name:'Academic',     accent:'#4338ca', family:"'Palatino','Book Antiqua',serif",           layout:'single', desc:'Research & academia' },
  { id:'elegant',      name:'Elegant',      accent:'#b45309', family:"'Playfair Display','Georgia',serif",        layout:'single', desc:'Warm serif elegance' },
  { id:'bold',         name:'Bold',         accent:'#dc2626', family:"'Montserrat','Arial Black',sans-serif",     layout:'single', desc:'High-impact layout' },
  { id:'compact',      name:'Compact',      accent:'#475569', family:"'Roboto Condensed','Arial Narrow',sans-serif", layout:'single', desc:'Dense info packing' },
  { id:'sidebar',      name:'Sidebar',      accent:'#059669', family:"'Inter','Segoe UI',sans-serif",             layout:'sidebar', desc:'Two-column sidebar' },
  { id:'infographic',  name:'Infographic',  accent:'#d946ef', family:"'Outfit','Inter',sans-serif",               layout:'single', desc:'Visual bars & charts' },
];

// ─── Color accent presets ────────────────────────────
const ACCENT_COLORS = ['#2563eb','#7c3aed','#dc2626','#059669','#d946ef','#f59e0b','#06b6d4','#0f172a','#b45309','#ec4899','#4338ca','#475569','#1e3a5f','#16a34a','#ea580c','#8b5cf6'];

// ─── Data Factories ──────────────────────────────────
let _uid = 1;
const uid = () => Date.now() + (_uid++);
const mkPersonal = () => ({ firstName:'', lastName:'', title:'', email:'', phone:'', location:'', website:'', linkedin:'', github:'', photo:null });
const mkSummary = () => ({ text:'' });
const mkExp = () => ({ id:uid(), company:'', role:'', start:'', end:'', current:false, location:'', bullets:[''] });
const mkEdu = () => ({ id:uid(), school:'', degree:'', field:'', start:'', end:'', gpa:'', notes:'' });
const mkSkill = () => ({ id:uid(), name:'', level:3, category:'' });
const mkLang = () => ({ id:uid(), name:'', level:'intermediate' });
const mkCert = () => ({ id:uid(), name:'', issuer:'', date:'', url:'' });
const mkProj = () => ({ id:uid(), name:'', desc:'', url:'', tech:'' });
const mkAward = () => ({ id:uid(), name:'', issuer:'', date:'', desc:'' });
const mkPub = () => ({ id:uid(), title:'', publisher:'', date:'', url:'' });
const mkVol = () => ({ id:uid(), org:'', role:'', start:'', end:'', desc:'' });
const mkInterest = () => ({ id:uid(), name:'' });
const mkRef = () => ({ id:uid(), name:'', title:'', company:'', email:'', phone:'' });
const mkCustom = () => ({ id:uid(), heading:'', body:'' });

const mkBlankResume = () => ({
  personal: mkPersonal(),
  summary: mkSummary(),
  experience: [mkExp()],
  education: [mkEdu()],
  skills: [mkSkill(),mkSkill(),mkSkill()],
  languages: [mkLang()],
  certifications: [],
  projects: [],
  awards: [],
  publications: [],
  volunteering: [],
  interests: [],
  references: [],
  custom: [],
});

// ─── Sample pre-filled resume ────────────────────────
const SAMPLE_RESUME = () => ({
  personal: { firstName:'Alex', lastName:'Johnson', title:'Senior Full-Stack Engineer', email:'alex.johnson@email.com', phone:'+1 (555) 234-5678', location:'San Francisco, CA', website:'alexjohnson.dev', linkedin:'linkedin.com/in/alexjohnson', github:'github.com/alexjdev', photo:null },
  summary: { text:'Results-driven full-stack engineer with 7+ years of experience building scalable web applications. Led cross-functional teams of 8+ engineers, delivering products serving 2M+ users. Passionate about clean architecture, developer experience, and mentoring junior talent.' },
  experience: [
    { id:uid(), company:'TechCorp Inc.', role:'Senior Full-Stack Engineer', start:'Jan 2021', end:'', current:true, location:'San Francisco, CA', bullets:['Led migration of monolithic Rails app to microservices architecture, reducing deploy times by 73%','Architected real-time collaboration features using WebSockets, serving 500K+ daily active users','Mentored 4 junior engineers through structured code review and pair programming sessions','Reduced API response times by 45% through query optimization and Redis caching strategies'] },
    { id:uid(), company:'StartupXYZ', role:'Full-Stack Developer', start:'Mar 2018', end:'Dec 2020', current:false, location:'Austin, TX', bullets:['Built customer-facing dashboard from scratch using React, TypeScript, and GraphQL','Implemented CI/CD pipeline with GitHub Actions, achieving 99.9% deployment success rate','Designed and shipped A/B testing framework that increased conversion rates by 22%'] },
    { id:uid(), company:'Digital Agency Co.', role:'Junior Developer', start:'Jun 2016', end:'Feb 2018', current:false, location:'New York, NY', bullets:['Developed responsive web applications for 15+ clients across healthcare and fintech','Created reusable component library that reduced development time by 35%'] },
  ],
  education: [
    { id:uid(), school:'University of California, Berkeley', degree:'Bachelor of Science', field:'Computer Science', start:'2012', end:'2016', gpa:'3.8 / 4.0', notes:'Dean\'s List, ACM Programming Contest Finalist' },
  ],
  skills: [
    { id:uid(), name:'React / Next.js', level:5, category:'Frontend' },
    { id:uid(), name:'TypeScript', level:5, category:'Frontend' },
    { id:uid(), name:'Node.js', level:4, category:'Backend' },
    { id:uid(), name:'Python', level:4, category:'Backend' },
    { id:uid(), name:'PostgreSQL', level:4, category:'Database' },
    { id:uid(), name:'AWS / GCP', level:4, category:'DevOps' },
    { id:uid(), name:'Docker / K8s', level:3, category:'DevOps' },
    { id:uid(), name:'GraphQL', level:4, category:'Backend' },
  ],
  languages: [
    { id:uid(), name:'English', level:'native' },
    { id:uid(), name:'Spanish', level:'advanced' },
    { id:uid(), name:'Mandarin', level:'beginner' },
  ],
  certifications: [
    { id:uid(), name:'AWS Solutions Architect – Associate', issuer:'Amazon Web Services', date:'2023', url:'' },
    { id:uid(), name:'Google Professional Cloud Developer', issuer:'Google Cloud', date:'2022', url:'' },
  ],
  projects: [
    { id:uid(), name:'OpenSourceCMS', desc:'Open-source headless CMS built with Next.js and Prisma. 2.5K+ GitHub stars.', url:'github.com/alexjdev/oscms', tech:'Next.js, Prisma, PostgreSQL, Tailwind' },
    { id:uid(), name:'DevMetrics Dashboard', desc:'Real-time engineering metrics dashboard tracking DORA metrics across teams.', url:'', tech:'React, D3.js, Node.js, InfluxDB' },
  ],
  awards: [{ id:uid(), name:'Employee of the Year', issuer:'TechCorp Inc.', date:'2023', desc:'Recognized for outstanding technical leadership and mentorship.' }],
  publications: [],
  volunteering: [{ id:uid(), org:'Code for America', role:'Volunteer Developer', start:'2020', end:'Present', desc:'Building civic technology tools for local government transparency.' }],
  interests: [{ id:uid(), name:'Open Source' },{ id:uid(), name:'Rock Climbing' },{ id:uid(), name:'Photography' },{ id:uid(), name:'Machine Learning' }],
  references: [],
  custom: [],
});

const mkProfile = (name, useSample) => ({
  id: uid(),
  name: name || 'My Resume',
  template: 'modern',
  language: 'en',
  accentColor: '#2563eb',
  fontSize: 13,
  lineHeight: 1.55,
  sections: [...DEFAULT_SECTIONS],
  data: useSample ? SAMPLE_RESUME() : mkBlankResume(),
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
});

// ─── Storage ─────────────────────────────────────────
const STORE_KEY = 'rb_profiles_v2';
const load = () => { try { const r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } };
const save = (p) => { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch {} };

// ─── CV Scoring Engine ───────────────────────────────
const scoreCV = (data, sections) => {
  const c = [];
  const p = data.personal;
  const push = (label, pass, tip) => c.push({ label, pass, tip });
  push('Full name provided', !!(p.firstName && p.lastName), 'Add your first and last name');
  push('Professional email', !!p.email, 'Add a professional email address');
  push('Phone number', !!p.phone, 'Include a contact number');
  push('Location specified', !!p.location, 'Add your city / region');
  push('LinkedIn profile', !!p.linkedin, 'Link your LinkedIn — recruiters check it');
  push('Portfolio / Website', !!p.website, 'A portfolio link gives you a big edge');
  const sumLen = (data.summary.text || '').length;
  push('Strong summary (80+ chars)', sumLen >= 80, sumLen < 30 ? 'Write a compelling 2-3 sentence summary' : 'Expand your summary with more detail');
  push('Summary not too long (<400)', sumLen <= 400 || sumLen === 0, 'Keep your summary concise — under 400 characters');
  const filledExp = data.experience.filter(e => e.company && e.role);
  push('2+ work experiences', filledExp.length >= 2, 'Add at least 2 relevant positions');
  const bulleted = data.experience.filter(e => e.bullets && e.bullets.filter(b=>b.trim()).length >= 2);
  push('Bullet points in experience', bulleted.length >= 1, 'Add 2+ bullet points per role for impact');
  push('Action verbs in bullets', data.experience.some(e => e.bullets?.some(b => /^(Led|Built|Designed|Developed|Managed|Created|Implemented|Reduced|Increased|Achieved|Delivered|Optimized|Launched|Drove|Established)/i.test(b.trim()))), 'Start bullets with action verbs: Led, Built, Designed...');
  push('Quantified achievements', data.experience.some(e => e.bullets?.some(b => /\d+%|\d+\+|\$[\d,]+|\d+ (users|clients|engineers|team|projects)/i.test(b))), 'Add numbers: "Increased sales by 25%", "Led team of 8"');
  const filledEdu = data.education.filter(e => e.school && e.degree);
  push('Education listed', filledEdu.length >= 1, 'Add your highest degree');
  const filledSkills = data.skills.filter(s => s.name);
  push('5+ skills listed', filledSkills.length >= 5, 'List at least 5 relevant skills');
  push('Skills have categories', data.skills.filter(s => s.category).length >= 3, 'Categorize skills (Frontend, Backend, etc.)');
  push('6+ sections active', sections.length >= 6, 'Enable more sections for a complete CV');
  push('Certifications added', data.certifications.filter(c=>c.name).length >= 1, 'Industry certifications boost credibility');
  push('No empty sections', sections.every(s => { if(s==='personal'||s==='summary') return true; const d=data[s]; return !Array.isArray(d)||d.some(i=>Object.values(i).some(v=>typeof v==='string'&&v.trim())); }), 'Remove or fill empty sections');
  const passed = c.filter(x => x.pass).length;
  return { checks: c, passed, total: c.length, pct: Math.round((passed / c.length) * 100) };
};

// ─── ATS Keywords ────────────────────────────────────
const ATS_KEYWORDS = {
  tech: ['JavaScript','TypeScript','React','Node.js','Python','AWS','Docker','Kubernetes','CI/CD','GraphQL','REST API','Agile','Scrum','Git','SQL','NoSQL','Microservices','TDD','Performance','Scalable'],
  business: ['Leadership','Strategy','P&L','Revenue','ROI','Stakeholder','KPI','Budget','Analytics','Cross-functional','Negotiation','Client Relations','Market Analysis','Business Development','Project Management'],
  design: ['UI/UX','Figma','User Research','Wireframing','Prototyping','Design Systems','Accessibility','Responsive','Typography','Color Theory','User Testing','Information Architecture','Visual Design','Interaction Design'],
  marketing: ['SEO','SEM','Content Strategy','Social Media','Analytics','Campaign','Conversion','Brand','Growth','A/B Testing','Email Marketing','PPC','CRM','Customer Acquisition','Engagement'],
  general: ['Communication','Problem-solving','Team Leadership','Detail-oriented','Results-driven','Collaboration','Initiative','Adaptable','Strategic Thinking','Time Management'],
};


/* ═════════════════════════════════════════════════════
   RESUME PREVIEW — A4 page rendering
   ═════════════════════════════════════════════════════ */
const ResumePreview = React.forwardRef(({ profile }, ref) => {
  const { template, language, sections, data, accentColor, fontSize, lineHeight } = profile;
  const tpl = TEMPLATES.find(t => t.id === template) || TEMPLATES[1];
  const clr = accentColor || tpl.accent;
  const labels = LABELS[language] || LABELS.en;
  const lang = LANGUAGES.find(l => l.id === language) || LANGUAGES[0];

  const isSidebar = tpl.layout === 'sidebar';
  const isCreative = template === 'creative';
  const isBold = template === 'bold';
  const isInfographic = template === 'infographic';
  const isCompact = template === 'compact';

  const pageStyle = {
    fontFamily: tpl.family,
    fontSize: `${fontSize}px`,
    lineHeight: lineHeight,
    direction: lang.dir,
  };

  const profLabel = (p) => ({ native:'Native/Bilingual', fluent:'Fluent', advanced:'Advanced', intermediate:'Intermediate', beginner:'Beginner' }[p] || p);

  const SkillViz = ({ level }) => {
    if (isInfographic) return (
      <div className="rb-skill-bar"><div className="rb-skill-bar-fill" style={{ width:`${(level/5)*100}%`, background:clr }} /></div>
    );
    return (
      <span className="rb-skill-dots">{[1,2,3,4,5].map(i=><span key={i} className={`rb-dot${i<=level?' rb-on':''}`} style={i<=level?{background:clr}:{}} />)}</span>
    );
  };

  const renderSection = (sec) => {
    const d = data;
    switch(sec) {
      case 'summary':
        if (!d.summary.text) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.summary}</h3><p className="rb-summ">{d.summary.text}</p></div>;

      case 'experience': {
        const items = d.experience.filter(e=>e.company||e.role);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.experience}</h3>
          {items.map((e,i)=><div key={i} className="rb-entry">
            <div className="rb-entry-head"><div><strong className="rb-entry-role">{e.role}</strong><span className="rb-entry-org">{e.company}{e.location?` · ${e.location}`:''}</span></div><span className="rb-entry-date">{e.start}{e.current?' — Present':e.end?` — ${e.end}`:''}</span></div>
            {e.bullets && e.bullets.filter(b=>b.trim()).length > 0 && <ul className="rb-bullets">{e.bullets.filter(b=>b.trim()).map((b,j)=><li key={j}>{b}</li>)}</ul>}
          </div>)}
        </div>;
      }
      case 'education': {
        const items = d.education.filter(e=>e.school||e.degree);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.education}</h3>
          {items.map((e,i)=><div key={i} className="rb-entry">
            <div className="rb-entry-head"><div><strong className="rb-entry-role">{e.degree}{e.field?` in ${e.field}`:''}</strong><span className="rb-entry-org">{e.school}{e.gpa?` · GPA: ${e.gpa}`:''}</span></div><span className="rb-entry-date">{e.start}{e.end?` — ${e.end}`:''}</span></div>
            {e.notes && <p className="rb-entry-note">{e.notes}</p>}
          </div>)}
        </div>;
      }
      case 'skills': {
        const items = d.skills.filter(s=>s.name);
        if(!items.length) return null;
        const cats = [...new Set(items.map(s=>s.category||'General'))];
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.skills}</h3>
          {cats.length > 1 ? cats.map(cat=><div key={cat} className="rb-skill-cat">
            <span className="rb-skill-cat-label" style={{color:clr}}>{cat}</span>
            <div className="rb-skills-grid">{items.filter(s=>(s.category||'General')===cat).map((s,i)=><div key={i} className="rb-skill-item"><span className="rb-skill-name">{s.name}</span><SkillViz level={s.level}/></div>)}</div>
          </div>) : <div className="rb-skills-grid">{items.map((s,i)=><div key={i} className="rb-skill-item"><span className="rb-skill-name">{s.name}</span><SkillViz level={s.level}/></div>)}</div>}
        </div>;
      }
      case 'languages': {
        const items = d.languages.filter(l=>l.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.languages}</h3>
          <div className="rb-chips">{items.map((l,i)=><span key={i} className="rb-chip">{l.name}<span className="rb-chip-sub">{profLabel(l.level)}</span></span>)}</div>
        </div>;
      }
      case 'certifications': {
        const items = d.certifications.filter(c=>c.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.certifications}</h3>
          {items.map((c,i)=><div key={i} className="rb-entry rb-entry--sm"><strong>{c.name}</strong>{c.issuer?` — ${c.issuer}`:''}{c.date?` (${c.date})`:''}</div>)}
        </div>;
      }
      case 'projects': {
        const items = d.projects.filter(p=>p.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.projects}</h3>
          {items.map((p,i)=><div key={i} className="rb-entry">
            <strong className="rb-entry-role">{p.name}</strong>
            {p.tech && <span className="rb-entry-tech">{p.tech}</span>}
            {p.desc && <p className="rb-entry-note">{p.desc}</p>}
          </div>)}
        </div>;
      }
      case 'awards': {
        const items = d.awards.filter(a=>a.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.awards}</h3>
          {items.map((a,i)=><div key={i} className="rb-entry rb-entry--sm"><strong>{a.name}</strong>{a.issuer?` — ${a.issuer}`:''}{a.date?` (${a.date})`:''}{a.desc&&<p className="rb-entry-note">{a.desc}</p>}</div>)}
        </div>;
      }
      case 'publications': {
        const items = d.publications.filter(p=>p.title);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.publications}</h3>
          {items.map((p,i)=><div key={i} className="rb-entry rb-entry--sm"><strong>{p.title}</strong>{p.publisher?` — ${p.publisher}`:''}{p.date?` (${p.date})`:''}</div>)}
        </div>;
      }
      case 'volunteering': {
        const items = d.volunteering.filter(v=>v.org||v.role);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.volunteering}</h3>
          {items.map((v,i)=><div key={i} className="rb-entry"><div className="rb-entry-head"><div><strong className="rb-entry-role">{v.role}</strong><span className="rb-entry-org">{v.org}</span></div><span className="rb-entry-date">{v.start}{v.end?` — ${v.end}`:''}</span></div>{v.desc&&<p className="rb-entry-note">{v.desc}</p>}</div>)}
        </div>;
      }
      case 'interests': {
        const items = d.interests.filter(i=>i.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.interests}</h3>
          <div className="rb-chips">{items.map((it,i)=><span key={i} className="rb-chip">{it.name}</span>)}</div>
        </div>;
      }
      case 'references': {
        const items = d.references.filter(r=>r.name);
        if(!items.length) return null;
        return <div key={sec} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{labels.references}</h3>
          <div className="rb-ref-grid">{items.map((r,i)=><div key={i} className="rb-ref-card"><strong>{r.name}</strong>{r.title&&<span>{r.title}</span>}{r.company&&<span>{r.company}</span>}{r.email&&<span>{r.email}</span>}{r.phone&&<span>{r.phone}</span>}</div>)}</div>
        </div>;
      }
      case 'custom': {
        const items = d.custom.filter(c=>c.heading||c.body);
        if(!items.length) return null;
        return items.map((c,i)=><div key={`c${i}`} className="rb-sec"><h3 className="rb-sec-title" style={{color:clr,borderColor:clr}}>{c.heading||labels.custom}</h3><p className="rb-summ">{c.body}</p></div>);
      }
      default: return null;
    }
  };

  const visibleSections = sections.filter(s=>s!=='personal');
  const sidebarSections = ['skills','languages','certifications','interests'];
  const mainSecs = visibleSections.filter(s=>!sidebarSections.includes(s));
  const sideSecs = visibleSections.filter(s=>sidebarSections.includes(s));
  const p = data.personal;

  return (
    <div ref={ref} className={`rb-preview-page rb-tpl-${template}`} style={pageStyle}>
      {/* Header */}
      <div className="rb-header" style={(isCreative||isBold)?{background:clr,color:'#fff'}:{}}>
        {p.photo && <div className="rb-photo-wrap"><img src={p.photo} alt="" className="rb-photo" style={{borderColor:isCreative?'#fff':clr}} /></div>}
        <div className="rb-hdr-info">
          <h1 className="rb-name" style={(!isCreative&&!isBold)?{color:clr}:{}}>{p.firstName} {p.lastName}</h1>
          {p.title && <h2 className="rb-jobtitle">{p.title}</h2>}
          <div className="rb-contact">
            {p.email && <span>✉ {p.email}</span>}
            {p.phone && <span>☎ {p.phone}</span>}
            {p.location && <span>📍 {p.location}</span>}
            {p.website && <span>🔗 {p.website}</span>}
            {p.linkedin && <span>💼 {p.linkedin}</span>}
            {p.github && <span>💻 {p.github}</span>}
          </div>
        </div>
      </div>

      {isSidebar ? (
        <div className="rb-two-col">
          <div className="rb-sidebar" style={{borderColor:clr}}>{sideSecs.map(s=>renderSection(s))}</div>
          <div className="rb-main-col">{mainSecs.map(s=>renderSection(s))}</div>
        </div>
      ) : (
        <div className="rb-body">{visibleSections.map(s=>renderSection(s))}</div>
      )}
    </div>
  );
});


/* ═════════════════════════════════════════════════════
   MAIN COMPONENT
   ═════════════════════════════════════════════════════ */
const ResumeBuilder = () => {
  const previewRef = useRef(null);

  // ─── Profiles ──────────────────────────────────────
  const [profiles, setProfiles] = useState(() => {
    const s = load();
    if (s && s.length) return s;
    return [mkProfile('My Resume', true)]; // start with sample
  });
  const [pidx, setPidx] = useState(0);
  const prof = profiles[pidx] || profiles[0];

  useEffect(() => { save(profiles); }, [profiles]);

  // ─── UI State ──────────────────────────────────────
  const [tab, setTab] = useState('edit');
  const [editSec, setEditSec] = useState('personal');
  const [showPreview, setShowPreview] = useState(false);
  const [atsCategory, setAtsCategory] = useState('tech');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [exportStatus, setExportStatus] = useState('');

  const labels = LABELS[prof.language] || LABELS.en;

  // ─── Profile Helpers ───────────────────────────────
  const up = useCallback((u) => {
    setProfiles(prev => { const n=[...prev]; n[pidx]={...n[pidx],...u,updated:new Date().toISOString()}; return n; });
  }, [pidx]);

  const upData = useCallback((key, val) => {
    setProfiles(prev => { const n=[...prev]; const p={...n[pidx]}; p.data={...p.data,[key]:val}; p.updated=new Date().toISOString(); n[pidx]=p; return n; });
  }, [pidx]);

  const addProfile = (sample) => { setProfiles(p=>[...p, mkProfile(`Resume ${p.length+1}`, sample)]); setPidx(profiles.length); };
  const delProfile = (i) => { if(profiles.length<=1) return; setProfiles(p=>p.filter((_,j)=>j!==i)); setPidx(x=>x>=profiles.length-1?Math.max(0,profiles.length-2):x); };
  const dupProfile = (i) => { const s=JSON.parse(JSON.stringify(profiles[i])); s.id=uid(); s.name+=' (copy)'; s.created=new Date().toISOString(); setProfiles(p=>[...p,s]); };

  // ─── Section Management ────────────────────────────
  const toggleSec = (sec) => {
    if(sec==='personal') return;
    const cur = prof.sections;
    if(cur.includes(sec)) { up({sections:cur.filter(s=>s!==sec)}); }
    else {
      up({sections:[...cur,sec]});
      if(Array.isArray(prof.data[sec]) && !prof.data[sec].length) {
        const f = {experience:mkExp,education:mkEdu,skills:mkSkill,languages:mkLang,certifications:mkCert,projects:mkProj,awards:mkAward,publications:mkPub,volunteering:mkVol,interests:mkInterest,references:mkRef,custom:mkCustom};
        if(f[sec]) upData(sec,[f[sec]()]);
      }
    }
  };

  const moveSec = (sec, dir) => {
    const secs = [...prof.sections];
    const idx = secs.indexOf(sec);
    if(idx<0) return;
    const ni = idx+dir;
    if(ni<0||ni>=secs.length) return;
    [secs[idx], secs[ni]] = [secs[ni], secs[idx]];
    up({sections:secs});
  };

  // ─── Array Helpers ─────────────────────────────────
  const addItem = (k, factory) => upData(k, [...(prof.data[k]||[]), factory()]);
  const rmItem = (k, id) => upData(k, prof.data[k].filter(x=>x.id!==id));
  const upItem = (k, id, field, val) => upData(k, prof.data[k].map(x=>x.id===id?{...x,[field]:val}:x));

  // ─── Bullet Helpers ────────────────────────────────
  const addBullet = (expId) => {
    upData('experience', prof.data.experience.map(e => e.id===expId ? {...e, bullets:[...(e.bullets||[]),'']} : e));
  };
  const rmBullet = (expId, bIdx) => {
    upData('experience', prof.data.experience.map(e => e.id===expId ? {...e, bullets:e.bullets.filter((_,i)=>i!==bIdx)} : e));
  };
  const upBullet = (expId, bIdx, val) => {
    upData('experience', prof.data.experience.map(e => e.id===expId ? {...e, bullets:e.bullets.map((b,i)=>i===bIdx?val:b)} : e));
  };

  // ─── Photo ─────────────────────────────────────────
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if(!file || !file.type.startsWith('image/') || file.size > 5*1024*1024) return;
    const r = new FileReader();
    r.onload = (ev) => upData('personal', {...prof.data.personal, photo: ev.target.result});
    r.readAsDataURL(file);
  };

  // ─── Import / Export JSON ──────────────────────────
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(prof, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prof.name.replace(/\s+/g,'_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (e) => {
    const file = e.target.files?.[0];
    if(!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if(parsed.data && parsed.sections) {
          parsed.id = uid();
          parsed.updated = new Date().toISOString();
          setProfiles(p=>[...p, parsed]);
          setPidx(profiles.length);
        }
      } catch {}
    };
    r.readAsText(file);
  };

  // ─── PDF Export ────────────────────────────────────
  const exportPDF = () => {
    if(!previewRef.current) return;
    setExportStatus('exporting');
    const style = document.createElement('style');
    style.textContent = `@media print{body *{visibility:hidden!important}.rb-preview-page,.rb-preview-page *{visibility:visible!important}.rb-preview-page{position:fixed!important;left:0!important;top:0!important;width:210mm!important;min-height:297mm!important;margin:0!important;padding:16mm!important;box-shadow:none!important;border:none!important;background:#fff!important}}`;
    document.head.appendChild(style);
    window.print();
    setTimeout(() => { document.head.removeChild(style); setExportStatus(''); }, 600);
  };

  // ─── PNG Export ────────────────────────────────────
  const exportPNG = async () => {
    if(!previewRef.current) return;
    setExportStatus('exporting');
    try {
      const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${prof.name.replace(/\s+/g,'_')}.png`;
      a.click();
    } catch {} finally { setExportStatus(''); }
  };

  // ─── Score ─────────────────────────────────────────
  const score = useMemo(() => scoreCV(prof.data, prof.sections), [prof.data, prof.sections]);

  // ─── Inputs ────────────────────────────────────────
  const inp = { width:'100%', padding:'10px 14px', borderRadius:'var(--radius)', border:'1.5px solid var(--border)', background:'var(--surface)', color:'var(--text)', fontSize:'14px', fontFamily:'var(--font-body)', transition:'border-color 0.2s, box-shadow 0.2s', outline:'none' };
  const lbl = { display:'block', fontSize:'11px', fontWeight:700, color:'var(--text-secondary)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.05em' };
  const taStyle = { ...inp, minHeight:80, resize:'vertical' };

  const F = ({ label, value, onChange, textarea, type, placeholder, maxLength }) => (
    <div style={{marginBottom:12}}>
      <label style={lbl}>{label}</label>
      {textarea
        ? <textarea style={taStyle} value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} />
        : <input style={inp} type={type||'text'} value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} />}
    </div>
  );

  // ─── Section Editors ───────────────────────────────
  const EdPersonal = () => {
    const p = prof.data.personal;
    const s = (f,v) => upData('personal', {...p,[f]:v});
    return <div className="rb-ed">
      <div className="rb-photo-upload-area">
        {p.photo ? <div className="rb-photo-thumb-wrap"><img src={p.photo} alt="" className="rb-photo-thumb" /><button className="rb-photo-del" onClick={()=>s('photo',null)}>✕</button></div>
        : <label className="rb-photo-drop"><span className="rb-photo-drop-icon">📷</span><span>Upload Photo</span><span className="rb-photo-drop-hint">Max 5MB · Optional</span><input type="file" accept="image/*" onChange={handlePhoto} hidden /></label>}
      </div>
      <div className="rb-fg"><F label="First Name" value={p.firstName} onChange={v=>s('firstName',v)} placeholder="Alex" /><F label="Last Name" value={p.lastName} onChange={v=>s('lastName',v)} placeholder="Johnson" /></div>
      <F label="Professional Title" value={p.title} onChange={v=>s('title',v)} placeholder="Senior Full-Stack Engineer" />
      <div className="rb-fg"><F label="Email" value={p.email} onChange={v=>s('email',v)} type="email" placeholder="alex@email.com" /><F label="Phone" value={p.phone} onChange={v=>s('phone',v)} type="tel" placeholder="+1 (555) 234-5678" /></div>
      <F label="Location" value={p.location} onChange={v=>s('location',v)} placeholder="San Francisco, CA" />
      <div className="rb-fg"><F label="Website / Portfolio" value={p.website} onChange={v=>s('website',v)} placeholder="alexjohnson.dev" /><F label="LinkedIn" value={p.linkedin} onChange={v=>s('linkedin',v)} placeholder="linkedin.com/in/alex" /></div>
      <F label="GitHub" value={p.github} onChange={v=>s('github',v)} placeholder="github.com/alexj" />
    </div>;
  };

  const EdSummary = () => {
    const len = (prof.data.summary.text||'').length;
    return <div className="rb-ed">
      <F label="Professional Summary" value={prof.data.summary.text} onChange={v=>upData('summary',{text:v})} textarea placeholder="Results-driven engineer with 7+ years of experience..." maxLength={500} />
      <div className="rb-char-count"><span className={len<80?'rb-warn':len>400?'rb-warn':'rb-ok'}>{len}</span> / 300 recommended</div>
    </div>;
  };

  const EdExperience = () => {
    const items = prof.data.experience||[];
    return <div className="rb-ed">
      {items.map((item,idx)=><div key={item.id} className="rb-card">
        <div className="rb-card-hdr"><span className="rb-card-num">{idx+1}</span><span className="rb-card-title">{item.role||item.company||'New Position'}</span><button className="rb-card-del" onClick={()=>rmItem('experience',item.id)}>🗑️</button></div>
        <div className="rb-card-body">
          <div className="rb-fg"><F label="Company" value={item.company} onChange={v=>upItem('experience',item.id,'company',v)} placeholder="TechCorp Inc." /><F label="Role / Title" value={item.role} onChange={v=>upItem('experience',item.id,'role',v)} placeholder="Senior Engineer" /></div>
          <div className="rb-fg"><F label="Start Date" value={item.start} onChange={v=>upItem('experience',item.id,'start',v)} placeholder="Jan 2021" /><div><F label="End Date" value={item.end} onChange={v=>upItem('experience',item.id,'end',v)} placeholder="Dec 2023" /><label className="rb-checkbox"><input type="checkbox" checked={item.current||false} onChange={e=>upItem('experience',item.id,'current',e.target.checked)} /> Currently working here</label></div></div>
          <F label="Location" value={item.location} onChange={v=>upItem('experience',item.id,'location',v)} placeholder="San Francisco, CA" />
          <div style={{marginBottom:12}}>
            <label style={lbl}>Key Achievements (bullet points)</label>
            {(item.bullets||[]).map((b,bi)=><div key={bi} className="rb-bullet-row">
              <span className="rb-bullet-dot">•</span>
              <input style={{...inp, flex:1}} value={b} onChange={e=>upBullet(item.id,bi,e.target.value)} placeholder="Start with an action verb: Led, Built, Increased..." />
              <button className="rb-bullet-del" onClick={()=>rmBullet(item.id,bi)}>✕</button>
            </div>)}
            <button className="rb-add-sm" onClick={()=>addBullet(item.id)}>+ Add bullet point</button>
          </div>
        </div>
      </div>)}
      <button className="rb-add-btn" onClick={()=>addItem('experience',mkExp)}>+ Add Experience</button>
    </div>;
  };

  const EdEducation = () => {
    const items = prof.data.education||[];
    return <div className="rb-ed">
      {items.map((item,idx)=><div key={item.id} className="rb-card">
        <div className="rb-card-hdr"><span className="rb-card-num">{idx+1}</span><span className="rb-card-title">{item.school||'New Education'}</span><button className="rb-card-del" onClick={()=>rmItem('education',item.id)}>🗑️</button></div>
        <div className="rb-card-body">
          <div className="rb-fg"><F label="School / University" value={item.school} onChange={v=>upItem('education',item.id,'school',v)} placeholder="UC Berkeley" /><F label="Degree" value={item.degree} onChange={v=>upItem('education',item.id,'degree',v)} placeholder="Bachelor of Science" /></div>
          <div className="rb-fg"><F label="Field of Study" value={item.field} onChange={v=>upItem('education',item.id,'field',v)} placeholder="Computer Science" /><F label="GPA" value={item.gpa} onChange={v=>upItem('education',item.id,'gpa',v)} placeholder="3.8 / 4.0" /></div>
          <div className="rb-fg"><F label="Start" value={item.start} onChange={v=>upItem('education',item.id,'start',v)} placeholder="2012" /><F label="End" value={item.end} onChange={v=>upItem('education',item.id,'end',v)} placeholder="2016" /></div>
          <F label="Notes" value={item.notes} onChange={v=>upItem('education',item.id,'notes',v)} textarea placeholder="Dean's List, relevant coursework..." />
        </div>
      </div>)}
      <button className="rb-add-btn" onClick={()=>addItem('education',mkEdu)}>+ Add Education</button>
    </div>;
  };

  const EdSkills = () => {
    const items = prof.data.skills||[];
    return <div className="rb-ed">
      {items.map((item)=><div key={item.id} className="rb-skill-row">
        <input style={{...inp,flex:1}} value={item.name} onChange={e=>upItem('skills',item.id,'name',e.target.value)} placeholder="e.g. React, Python" />
        <input style={{...inp,width:100}} value={item.category} onChange={e=>upItem('skills',item.id,'category',e.target.value)} placeholder="Category" />
        <div className="rb-level-pick">{[1,2,3,4,5].map(l=><button key={l} className={`rb-lvl${item.level>=l?' rb-on':''}`} onClick={()=>upItem('skills',item.id,'level',l)} />)}</div>
        <button className="rb-card-del rb-sm" onClick={()=>rmItem('skills',item.id)}>✕</button>
      </div>)}
      <button className="rb-add-btn" onClick={()=>addItem('skills',mkSkill)}>+ Add Skill</button>
    </div>;
  };

  const EdLanguages = () => {
    const items = prof.data.languages||[];
    return <div className="rb-ed">
      {items.map(item=><div key={item.id} className="rb-skill-row">
        <input style={{...inp,flex:1}} value={item.name} onChange={e=>upItem('languages',item.id,'name',e.target.value)} placeholder="English" />
        <select style={{...inp,width:'auto',minWidth:140}} value={item.level} onChange={e=>upItem('languages',item.id,'level',e.target.value)}>
          <option value="native">Native / Bilingual</option><option value="fluent">Fluent</option><option value="advanced">Advanced</option><option value="intermediate">Intermediate</option><option value="beginner">Beginner</option>
        </select>
        <button className="rb-card-del rb-sm" onClick={()=>rmItem('languages',item.id)}>✕</button>
      </div>)}
      <button className="rb-add-btn" onClick={()=>addItem('languages',mkLang)}>+ Add Language</button>
    </div>;
  };

  const EdGenericList = (key, factory, fields) => {
    const items = prof.data[key]||[];
    return <div className="rb-ed">
      {items.map((item,idx)=><div key={item.id} className="rb-card">
        <div className="rb-card-hdr"><span className="rb-card-num">{idx+1}</span><button className="rb-card-del" onClick={()=>rmItem(key,item.id)}>🗑️</button></div>
        <div className="rb-card-body">{fields(item)}</div>
      </div>)}
      <button className="rb-add-btn" onClick={()=>addItem(key,factory)}>+ Add {(labels[key]||'Item').replace(/s$/,'')}</button>
    </div>;
  };

  const EdCerts = () => EdGenericList('certifications', mkCert, i=><>
    <F label="Name" value={i.name} onChange={v=>upItem('certifications',i.id,'name',v)} placeholder="AWS Solutions Architect" />
    <div className="rb-fg"><F label="Issuer" value={i.issuer} onChange={v=>upItem('certifications',i.id,'issuer',v)} placeholder="Amazon Web Services" /><F label="Date" value={i.date} onChange={v=>upItem('certifications',i.id,'date',v)} placeholder="2023" /></div>
    <F label="URL" value={i.url} onChange={v=>upItem('certifications',i.id,'url',v)} placeholder="https://..." />
  </>);

  const EdProjects = () => EdGenericList('projects', mkProj, i=><>
    <F label="Project Name" value={i.name} onChange={v=>upItem('projects',i.id,'name',v)} placeholder="OpenSourceCMS" />
    <F label="Technologies" value={i.tech} onChange={v=>upItem('projects',i.id,'tech',v)} placeholder="React, Node.js, PostgreSQL" />
    <F label="Description" value={i.desc} onChange={v=>upItem('projects',i.id,'desc',v)} textarea placeholder="Built a full-stack..." />
    <F label="URL" value={i.url} onChange={v=>upItem('projects',i.id,'url',v)} placeholder="github.com/..." />
  </>);

  const EdAwards = () => EdGenericList('awards', mkAward, i=><>
    <F label="Award" value={i.name} onChange={v=>upItem('awards',i.id,'name',v)} placeholder="Employee of the Year" />
    <div className="rb-fg"><F label="Issuer" value={i.issuer} onChange={v=>upItem('awards',i.id,'issuer',v)} placeholder="Company" /><F label="Date" value={i.date} onChange={v=>upItem('awards',i.id,'date',v)} placeholder="2023" /></div>
    <F label="Description" value={i.desc} onChange={v=>upItem('awards',i.id,'desc',v)} textarea />
  </>);

  const EdPubs = () => EdGenericList('publications', mkPub, i=><>
    <F label="Title" value={i.title} onChange={v=>upItem('publications',i.id,'title',v)} placeholder="Research Paper" />
    <div className="rb-fg"><F label="Publisher" value={i.publisher} onChange={v=>upItem('publications',i.id,'publisher',v)} placeholder="Nature" /><F label="Date" value={i.date} onChange={v=>upItem('publications',i.id,'date',v)} placeholder="2023" /></div>
    <F label="URL" value={i.url} onChange={v=>upItem('publications',i.id,'url',v)} placeholder="https://..." />
  </>);

  const EdVol = () => EdGenericList('volunteering', mkVol, i=><>
    <div className="rb-fg"><F label="Organization" value={i.org} onChange={v=>upItem('volunteering',i.id,'org',v)} placeholder="Code for America" /><F label="Role" value={i.role} onChange={v=>upItem('volunteering',i.id,'role',v)} placeholder="Volunteer Dev" /></div>
    <div className="rb-fg"><F label="Start" value={i.start} onChange={v=>upItem('volunteering',i.id,'start',v)} placeholder="2020" /><F label="End" value={i.end} onChange={v=>upItem('volunteering',i.id,'end',v)} placeholder="Present" /></div>
    <F label="Description" value={i.desc} onChange={v=>upItem('volunteering',i.id,'desc',v)} textarea />
  </>);

  const EdInterests = () => {
    const items = prof.data.interests||[];
    return <div className="rb-ed">
      {items.map(i=><div key={i.id} className="rb-skill-row"><input style={{...inp,flex:1}} value={i.name} onChange={e=>upItem('interests',i.id,'name',e.target.value)} placeholder="Photography" /><button className="rb-card-del rb-sm" onClick={()=>rmItem('interests',i.id)}>✕</button></div>)}
      <button className="rb-add-btn" onClick={()=>addItem('interests',mkInterest)}>+ Add Interest</button>
    </div>;
  };

  const EdRefs = () => EdGenericList('references', mkRef, i=><>
    <div className="rb-fg"><F label="Name" value={i.name} onChange={v=>upItem('references',i.id,'name',v)} placeholder="Jane Smith" /><F label="Title" value={i.title} onChange={v=>upItem('references',i.id,'title',v)} placeholder="Engineering Director" /></div>
    <F label="Company" value={i.company} onChange={v=>upItem('references',i.id,'company',v)} placeholder="TechCorp" />
    <div className="rb-fg"><F label="Email" value={i.email} onChange={v=>upItem('references',i.id,'email',v)} placeholder="jane@company.com" /><F label="Phone" value={i.phone} onChange={v=>upItem('references',i.id,'phone',v)} placeholder="+1..." /></div>
  </>);

  const EdCustom = () => EdGenericList('custom', mkCustom, i=><>
    <F label="Section Heading" value={i.heading} onChange={v=>upItem('custom',i.id,'heading',v)} placeholder="Hobbies" />
    <F label="Content" value={i.body} onChange={v=>upItem('custom',i.id,'body',v)} textarea placeholder="Write freely..." />
  </>);

  const EDITORS = { personal:EdPersonal, summary:EdSummary, experience:EdExperience, education:EdEducation, skills:EdSkills, languages:EdLanguages, certifications:EdCerts, projects:EdProjects, awards:EdAwards, publications:EdPubs, volunteering:EdVol, interests:EdInterests, references:EdRefs, custom:EdCustom };

  const Editor = EDITORS[editSec];

  // ─── RENDER ────────────────────────────────────────
  return (
    <ToolPage title="Resume Builder" description="Create professional resumes with 10+ templates, 16 languages, CV scoring & instant PDF export" icon="📄" color="#2563eb">

      {/* Quick stats bar */}
      <div className="rb-stats-bar">
        <div className="rb-stat"><span className="rb-stat-val">{score.pct}%</span><span className="rb-stat-lbl">CV Score</span></div>
        <div className="rb-stat"><span className="rb-stat-val">{prof.sections.length}</span><span className="rb-stat-lbl">Sections</span></div>
        <div className="rb-stat"><span className="rb-stat-val">{prof.data.skills.filter(s=>s.name).length}</span><span className="rb-stat-lbl">Skills</span></div>
        <div className="rb-stat"><span className="rb-stat-val">{prof.data.experience.filter(e=>e.company).length}</span><span className="rb-stat-lbl">Roles</span></div>
        <div className="rb-stat"><span className="rb-stat-val">{TEMPLATES.find(t=>t.id===prof.template)?.name}</span><span className="rb-stat-lbl">Template</span></div>
      </div>

      <div className="rb-workspace">
        {/* ═══ LEFT: Editor ═══ */}
        <div className={`rb-editor-panel${showPreview?' rb-hidden-mobile':''}`}>
          <div className="rb-tab-bar">
            {[{id:'edit',icon:'✏️',l:'Edit'},{id:'templates',icon:'🎨',l:'Design'},{id:'sections',icon:'📑',l:'Sections'},{id:'score',icon:'📊',l:'Score'},{id:'profiles',icon:'👤',l:'Profiles'},{id:'ats',icon:'🎯',l:'ATS Tips'}].map(t=>
              <button key={t.id} className={`rb-tab${tab===t.id?' rb-tab-on':''}`} onClick={()=>setTab(t.id)}>
                <span className="rb-tab-ic">{t.icon}</span><span className="rb-tab-lb">{t.l}</span>
              </button>
            )}
          </div>

          <div className="rb-tab-body">
            {/* ── EDIT ── */}
            {tab==='edit' && <>
              <div className="rb-sec-nav">
                {prof.sections.map(sec=><button key={sec} className={`rb-sec-btn${editSec===sec?' rb-on':''}`} onClick={()=>setEditSec(sec)}>
                  <span>{SECTION_ICONS[sec]}</span><span>{labels[sec]}</span>
                </button>)}
              </div>
              <div className="rb-sec-ed">
                <h3 className="rb-ed-title">{SECTION_ICONS[editSec]} {labels[editSec]}</h3>
                {Editor && <Editor />}
              </div>
            </>}

            {/* ── DESIGN ── */}
            {tab==='templates' && <div className="rb-design-pane">
              <h3 className="rb-ed-title">Templates</h3>
              <div className="rb-tpl-grid">
                {TEMPLATES.map(t=><button key={t.id} className={`rb-tpl-card${prof.template===t.id?' rb-sel':''}`} onClick={()=>up({template:t.id, accentColor:t.accent})}>
                  <div className="rb-tpl-thumb" style={{background:t.accent}}><div className="rb-tpl-mini-h"/><div className="rb-tpl-mini-l"><div/><div/><div/></div></div>
                  <span className="rb-tpl-name">{t.name}</span><span className="rb-tpl-desc">{t.desc}</span>
                </button>)}
              </div>

              <h3 className="rb-ed-title" style={{marginTop:24}}>🎨 Accent Color</h3>
              <div className="rb-color-grid">
                {ACCENT_COLORS.map(c=><button key={c} className={`rb-color-btn${prof.accentColor===c?' rb-sel':''}`} style={{background:c}} onClick={()=>up({accentColor:c})} />)}
                <label className="rb-color-custom">
                  <input type="color" value={prof.accentColor||'#2563eb'} onChange={e=>up({accentColor:e.target.value})} />
                  <span>Custom</span>
                </label>
              </div>

              <h3 className="rb-ed-title" style={{marginTop:24}}>🔤 Font Size</h3>
              <div className="rb-slider-row">
                <input type="range" min="10" max="16" step="0.5" value={prof.fontSize} onChange={e=>up({fontSize:parseFloat(e.target.value)})} className="rb-range" />
                <span className="rb-range-val">{prof.fontSize}px</span>
              </div>

              <h3 className="rb-ed-title" style={{marginTop:16}}>📏 Line Spacing</h3>
              <div className="rb-slider-row">
                <input type="range" min="1.2" max="2.0" step="0.05" value={prof.lineHeight} onChange={e=>up({lineHeight:parseFloat(e.target.value)})} className="rb-range" />
                <span className="rb-range-val">{prof.lineHeight}</span>
              </div>

              <h3 className="rb-ed-title" style={{marginTop:24}}>🌐 Language</h3>
              <div className="rb-lang-grid">
                {LANGUAGES.map(l=><button key={l.id} className={`rb-lang-btn${prof.language===l.id?' rb-sel':''}`} onClick={()=>up({language:l.id})}>
                  <span>{l.flag}</span><span>{l.name}</span>
                </button>)}
              </div>
            </div>}

            {/* ── SECTIONS ── */}
            {tab==='sections' && <div className="rb-sections-pane">
              <h3 className="rb-ed-title">Manage Sections</h3>
              <p className="rb-hint">Toggle sections and use arrows to reorder</p>
              {ALL_SECTIONS.map(sec=><div key={sec} className={`rb-sec-toggle${prof.sections.includes(sec)?' rb-on':''}`}>
                <span className="rb-sec-toggle-ic">{SECTION_ICONS[sec]}</span>
                <span className="rb-sec-toggle-name">{labels[sec]}</span>
                {sec!=='personal' && prof.sections.includes(sec) && <>
                  <button className="rb-sec-arrow" onClick={()=>moveSec(sec,-1)}>▲</button>
                  <button className="rb-sec-arrow" onClick={()=>moveSec(sec,1)}>▼</button>
                </>}
                <button className={`rb-switch${prof.sections.includes(sec)?' rb-on':''}`} onClick={()=>toggleSec(sec)} disabled={sec==='personal'}>
                  <span className="rb-switch-knob"/>
                </button>
              </div>)}
            </div>}

            {/* ── SCORE ── */}
            {tab==='score' && <div className="rb-score-pane">
              <h3 className="rb-ed-title">Resume Score</h3>
              <div className="rb-score-ring-wrap">
                <svg viewBox="0 0 120 120" className="rb-score-svg">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="10"/>
                  <circle cx="60" cy="60" r="52" fill="none" stroke={score.pct>=80?'#16a34a':score.pct>=50?'#f59e0b':'#ef4444'} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(score.pct/100)*327} 327`} transform="rotate(-90 60 60)"/>
                </svg>
                <div className="rb-score-val">{score.pct}<span>%</span></div>
              </div>
              <div className="rb-score-grade">{score.pct>=90?'🌟 Excellent!':score.pct>=70?'👍 Good — almost there!':score.pct>=50?'📈 Fair — keep improving':'🔧 Needs work'}</div>
              <p className="rb-score-sub">{score.passed} of {score.total} checks passed</p>
              <div className="rb-checks">
                {score.checks.map((c,i)=><div key={i} className={`rb-check${c.pass?' rb-pass':' rb-fail'}`}>
                  <span className="rb-check-icon">{c.pass?'✅':'❌'}</span>
                  <div className="rb-check-info"><span className="rb-check-label">{c.label}</span>{!c.pass && <span className="rb-check-tip">{c.tip}</span>}</div>
                </div>)}
              </div>
            </div>}

            {/* ── PROFILES ── */}
            {tab==='profiles' && <div className="rb-profiles-pane">
              <h3 className="rb-ed-title">My Resumes</h3>
              <p className="rb-hint">Create multiple resumes for different roles. Saved locally in your browser.</p>
              {profiles.map((pr,i)=><div key={pr.id} className={`rb-prof-card${i===pidx?' rb-on':''}`} onClick={()=>setPidx(i)}>
                <div className="rb-prof-info">
                  <strong>{pr.name}</strong>
                  <span>{TEMPLATES.find(t=>t.id===pr.template)?.name} · {LANGUAGES.find(l=>l.id===pr.language)?.name}</span>
                  <span className="rb-prof-date">Updated {new Date(pr.updated).toLocaleDateString()}</span>
                </div>
                <div className="rb-prof-acts">
                  <button title="Duplicate" onClick={e=>{e.stopPropagation();dupProfile(i);}}>📋</button>
                  {profiles.length>1 && <button title="Delete" onClick={e=>{e.stopPropagation();delProfile(i);}}>🗑️</button>}
                </div>
              </div>)}
              <div className="rb-prof-new-btns">
                <button className="rb-add-btn" onClick={()=>addProfile(false)}>+ Blank Resume</button>
                <button className="rb-add-btn rb-sample" onClick={()=>addProfile(true)}>+ With Sample Data</button>
              </div>
              <div style={{marginTop:20}}>
                <label style={lbl}>Resume Name</label>
                <input style={inp} value={prof.name} onChange={e=>up({name:e.target.value})} />
              </div>
              <div className="rb-io-section">
                <h4>Import / Export</h4>
                <div className="rb-io-btns">
                  <button className="rb-io-btn" onClick={exportJSON}>📤 Export JSON</button>
                  <label className="rb-io-btn">📥 Import JSON<input type="file" accept=".json" onChange={importJSON} hidden /></label>
                </div>
              </div>
            </div>}

            {/* ── ATS TIPS ── */}
            {tab==='ats' && <div className="rb-ats-pane">
              <h3 className="rb-ed-title">🎯 ATS Keyword Suggestions</h3>
              <p className="rb-hint">Applicant Tracking Systems scan for keywords. Use these in your resume to pass filters.</p>
              <div className="rb-ats-cats">
                {Object.keys(ATS_KEYWORDS).map(cat=><button key={cat} className={`rb-ats-cat${atsCategory===cat?' rb-on':''}`} onClick={()=>setAtsCategory(cat)}>{cat.charAt(0).toUpperCase()+cat.slice(1)}</button>)}
              </div>
              <div className="rb-ats-chips">
                {ATS_KEYWORDS[atsCategory].map((kw,i)=>{
                  const allText = JSON.stringify(prof.data).toLowerCase();
                  const found = allText.includes(kw.toLowerCase());
                  return <span key={i} className={`rb-ats-chip${found?' rb-found':''}`}>{found?'✅':'➕'} {kw}</span>;
                })}
              </div>
              <div className="rb-ats-summary">
                <strong>{ATS_KEYWORDS[atsCategory].filter(kw=>JSON.stringify(prof.data).toLowerCase().includes(kw.toLowerCase())).length}</strong> / {ATS_KEYWORDS[atsCategory].length} keywords found in your resume
              </div>
            </div>}
          </div>

          <div className="rb-bottom">
            <button className="rb-mobile-toggle" onClick={()=>setShowPreview(!showPreview)}>{showPreview?'✏️ Editor':'👁️ Preview'}</button>
            <button className="rb-export-btn" onClick={exportPDF} disabled={exportStatus==='exporting'}>{exportStatus==='exporting'?'Preparing...':'📄 PDF'}</button>
            <button className="rb-export-btn rb-png" onClick={exportPNG} disabled={exportStatus==='exporting'}>🖼️ PNG</button>
          </div>
        </div>

        {/* ═══ RIGHT: Preview ═══ */}
        <div className={`rb-preview-panel${showPreview?' rb-show-mobile':''}`}>
          <div className="rb-preview-bar">
            <span className="rb-preview-lbl">Live Preview</span>
            <div className="rb-zoom">
              <button onClick={()=>setZoomLevel(z=>Math.max(50,z-10))}>−</button>
              <span>{zoomLevel}%</span>
              <button onClick={()=>setZoomLevel(z=>Math.min(150,z+10))}>+</button>
            </div>
            <div className="rb-desktop-btns">
              <button className="rb-export-btn" onClick={exportPDF}>📄 PDF</button>
              <button className="rb-export-btn rb-png" onClick={exportPNG}>🖼️ PNG</button>
            </div>
          </div>
          <div className="rb-preview-scroll">
            <div style={{transform:`scale(${zoomLevel/100})`, transformOrigin:'top center', transition:'transform 0.2s'}}>
              <ResumePreview ref={previewRef} profile={prof} />
            </div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default ResumeBuilder;
