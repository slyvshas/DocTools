export const TOOL_CATEGORIES = [
  {
    name: 'PDF Tools',
    icon: '📄',
    tools: [
      { name: 'Sign Document', path: '/sign', icon: '✍️', color: '#2563eb', description: 'Draw or type your signature and place it on any PDF document. Download the signed copy instantly.' },
      { name: 'Merge PDFs', path: '/merge', icon: '🔗', color: '#7c3aed', description: 'Combine multiple PDF files into a single document. Drag to reorder pages before merging.' },
      { name: 'Split PDF', path: '/split', icon: '✂️', color: '#dc2626', description: 'Extract individual pages or page ranges from a PDF into separate files.' },
      { name: 'Compress PDF', path: '/compress', icon: '📦', color: '#ea580c', description: 'Reduce PDF file size by optimizing images and removing unnecessary data.' },
      { name: 'Rotate Pages', path: '/rotate', icon: '🔄', color: '#0891b2', description: 'Rotate individual pages or all pages in a PDF by 90°, 180°, or 270°.' },
      { name: 'Add Watermark', path: '/watermark', icon: '💧', color: '#4f46e5', description: 'Add text or image watermarks to every page of your PDF document.' },
      { name: 'Extract Text', path: '/extract-text', icon: '📝', color: '#059669', description: 'Extract all text content from a PDF document into plain text.' },
    ],
  },
  {
    name: 'Convert Tools',
    icon: '🔄',
    tools: [
      { name: 'Image to PDF', path: '/image-to-pdf', icon: '🖼️', color: '#d946ef', description: 'Convert JPG, PNG, or other images into a PDF document. Combine multiple images into one PDF.' },
      { name: 'PDF to Image', path: '/pdf-to-image', icon: '📸', color: '#f59e0b', description: 'Convert each page of a PDF into high-quality PNG or JPEG images.' },
      { name: 'Image Compressor', path: '/image-compress', icon: '🗜️', color: '#e11d48', description: 'Compress images to reduce file size while maintaining quality. Supports JPG, PNG, WebP.' },
      { name: 'CSV to JSON', path: '/csv-to-json', icon: '📊', color: '#0891b2', description: 'Pro CSV→JSON converter with 5 tabs: convert with delimiter options, table preview, column transforms, schema detection, and history.' },
      { name: 'Image Cropper', path: '/image-cropper', icon: '✂️', color: '#7c3aed', description: 'Crop images with aspect ratio presets, quality control, and rule-of-thirds grid overlay.' },
      { name: 'Image Format Converter', path: '/image-format', icon: '🔄', color: '#0d9488', description: 'Batch convert images between PNG, JPEG, and WebP with quality control.' },
      { name: 'Placeholder Image', path: '/placeholder-image', icon: '🖼️', color: '#8b5cf6', description: 'Generate custom placeholder images with size, color, text, and format options.' },
      { name: 'SVG Optimizer', path: '/svg-optimizer', icon: '⚡', color: '#16a34a', description: 'Optimize SVG files by removing comments, metadata, and unnecessary whitespace.' },
      { name: 'Background Remover', path: '/bg-remover', icon: '🪄', color: '#8b5cf6', description: 'AI-powered background removal. Remove backgrounds from any image instantly — 100% in-browser, zero uploads.' },
    ],
  },
  {
    name: 'Text Tools',
    icon: '✏️',
    tools: [
      { name: 'Word Counter', path: '/word-counter', icon: '🔢', color: '#16a34a', description: 'Advanced text analytics with 6 tabs: statistics, readability scores, keyword density, n-grams, sentiment analysis, and detailed breakdowns.' },
      { name: 'Markdown Editor', path: '/markdown', icon: '📝', color: '#6366f1', description: 'Full-featured Markdown editor with 16-button toolbar, 4 templates, split/editor/preview modes, TOC, drafts, and HTML/MD export.' },
      { name: 'Diff Checker', path: '/diff', icon: '🔍', color: '#7c3aed', description: 'Professional diff tool with 5 views: inline, side-by-side, unified patch, statistics dashboard, and history. Supports line/word/character diff.' },
    ],
  },
  {
    name: 'Developer Tools',
    icon: '🛠️',
    tools: [
      { name: 'JSON Formatter', path: '/json-formatter', icon: '{ }', color: '#f59e0b', description: 'Pro JSON suite with 5 tabs: format/minify, interactive tree view, JSONPath queries, transform operations, and JSON diff comparison.' },
      { name: 'Base64 Encode/Decode', path: '/base64', icon: '🔐', color: '#6366f1', description: 'Full Base64 toolkit with 4 tabs: text encoding, file encoding with drag-drop, Data URI generator, and conversion history.' },
      { name: 'Hash Generator', path: '/hash', icon: '#️⃣', color: '#059669', description: 'Cryptographic hash suite with 5 tabs: text hashing, file hashing, batch processing, hash comparison, and history.' },
      { name: 'Regex Tester', path: '/regex', icon: '.*', color: '#dc2626', description: 'Pro regex tool with 5 tabs: live testing, search & replace, pattern library, cheatsheet, and history with match highlighting.' },
      { name: 'JSON ↔ YAML', path: '/json-yaml', icon: '🔄', color: '#06b6d4', description: 'Convert JSON ↔ YAML with 3 tabs: convert with flow control, interactive tree view, and history. 4 config samples included.' },
      { name: 'SQL Formatter', path: '/sql-formatter', icon: '🗃️', color: '#0d9488', description: 'Pro SQL formatter with 5 tabs: format/minify, syntax highlighting, query analysis, SQL reference, and history. Supports 5 dialects.' },
      { name: 'HTML Beautifier', path: '/html-beautifier', icon: '🌐', color: '#ea580c', description: 'Beautify and minify HTML, CSS, and JavaScript code with customizable indentation.' },
      { name: 'Cron Builder', path: '/cron-builder', icon: '⏰', color: '#7c3aed', description: 'Build and decode cron expressions with an interactive editor and next-run previews.' },
      { name: 'Epoch Converter', path: '/epoch-converter', icon: '🕐', color: '#2563eb', description: 'Pro time toolkit with 6 tabs: epoch conversion, time difference, countdown timer, schedule builder, time zone explorer, and history.' },
      { name: 'XML ↔ JSON', path: '/xml-json', icon: '📋', color: '#16a34a', description: 'Convert between XML and JSON formats with attribute handling support.' },
      { name: 'Chmod Calculator', path: '/chmod-calculator', icon: '🔐', color: '#e11d48', description: 'Interactive Unix file permission calculator with common presets and command generation.' },
      { name: 'Number Base Converter', path: '/number-base', icon: '🔢', color: '#d946ef', description: 'Pro number toolkit with 5 tabs: multi-base converter, bitwise operations, IEEE 754 float analysis, ASCII table, and history.' },
      { name: 'JSON to TypeScript', path: '/json-to-typescript', icon: '📘', color: '#3b82f6', description: 'Generate TypeScript interfaces, type aliases, Zod schemas, and JSON Schema from JSON. 3 samples, optional/readonly/export toggles.' },
    ],
  },
  {
    name: 'Generator Tools',
    icon: '⚙️',
    tools: [
      { name: 'QR Code Generator', path: '/qr-code', icon: '📱', color: '#0d9488', description: 'Pro QR code tool with 4 tabs: content builder, style customization (colors, size), bulk generation, and history.' },
      { name: 'Password Generator', path: '/password', icon: '🔑', color: '#e11d48', description: 'Secure password suite with 4 tabs: generator with entropy score, strength checker, favorites vault, and generation history.' },
      { name: 'Color Converter', path: '/color', icon: '🎨', color: '#d946ef', description: 'Pro color tool with 6 tabs: HEX/RGB/HSL converter, harmony wheel, palette builder, contrast checker, gradient maker, and saved colors.' },
      { name: 'Lorem Ipsum Generator', path: '/lorem-ipsum', icon: '📜', color: '#8b5cf6', description: 'Lorem ipsum generator with 2 tabs: generate paragraphs/sentences/words and live preview with copy support.' },
      { name: 'UUID Generator', path: '/uuid', icon: '🆔', color: '#0d9488', description: 'UUID toolkit with 3 tabs: bulk v4/v7 generation, validator with version detection, and generation history.' },
      { name: 'Citation Generator', path: '/citation', icon: '📝', color: '#7c3aed', description: 'Generate citations in APA, MLA, Chicago, Harvard, and IEEE for books, journals, and websites.' },
    ],
  },
  {
    name: 'SEO & Website',
    icon: '🔍',
    tools: [
      { name: 'Meta Tag Generator', path: '/meta-tags', icon: '🏷️', color: '#ea580c', description: 'Generate SEO-optimized meta tags, Open Graph, and Twitter Card tags for your website.' },
      { name: 'Robots.txt Generator', path: '/robots-txt', icon: '🤖', color: '#16a34a', description: 'Generate robots.txt files with WordPress, e-commerce, and SPA presets.' },
      { name: 'Keyword Density Checker', path: '/keyword-density', icon: '🔍', color: '#7c3aed', description: 'Analyze keyword frequency, density, and n-gram patterns for SEO optimization.' },
      { name: 'Open Graph Preview', path: '/og-preview', icon: '👁️', color: '#e11d48', description: 'Preview how your website looks on Facebook, Twitter, LinkedIn, Discord, and Slack.' },
    ],
  },
  {
    name: 'Calculators & Converters',
    icon: '🧮',
    tools: [
      { name: 'Age Calculator', path: '/age-calculator', icon: '🎂', color: '#ec4899', description: 'Pro age tool with 7 tabs: overview, life stats, astrology, milestones, biorhythm, age comparison, and planetary ages.' },
      { name: 'BMI Calculator', path: '/bmi-calculator', icon: '⚖️', color: '#10b981', description: 'Health suite with 5 tabs: BMI & weight, calorie calculator (TDEE), body composition, macro planner, and ideal weight by formula.' },
      { name: 'Loan / EMI Calculator', path: '/loan-calculator', icon: '🏦', color: '#0891b2', description: 'Calculate monthly EMI, total interest, and view year-by-year amortization schedules.' },
      { name: 'Percentage Calculator', path: '/percentage', icon: '🔢', color: '#8b5cf6', description: 'Solve any percentage problem: basic, change, increase/decrease, tip, and margin calculations.' },
      { name: 'Unit Converter', path: '/unit-converter', icon: '🔄', color: '#0d9488', description: 'Convert 60+ units across length, weight, temperature, area, volume, speed, time, and data.' },
      { name: 'Case Converter', path: '/case-converter', icon: '🔠', color: '#d946ef', description: 'Pro text tool with 3 tabs: 15+ case conversions, text transforms (reverse, remove whitespace, sort), and find & replace.' },
      { name: 'Text to Speech', path: '/text-to-speech', icon: '🔊', color: '#0891b2', description: 'Convert text to speech using 50+ browser voices. Adjust speed, pitch, and volume.' },
      { name: 'URL Encoder / Decoder', path: '/url-encode', icon: '🔗', color: '#2563eb', description: 'Pro URL toolkit with 6 tabs: encode, decode, batch processing, URL builder, encoding reference, and history.' },
      { name: 'JWT Decoder', path: '/jwt-decoder', icon: '🔓', color: '#dc2626', description: 'Pro JWT tool with 5 tabs: decoder with expiry status, claims map, token builder, algorithm reference, and history.' },
    ],
  },
  {
    name: 'CSS & Design',
    icon: '🎨',
    tools: [
      { name: 'Gradient Generator', path: '/gradient-generator', icon: '🌈', color: '#ec4899', description: 'Create linear, radial, and conic CSS gradients with multi-stop support and presets.' },
      { name: 'Box Shadow Generator', path: '/box-shadow', icon: '🔲', color: '#6366f1', description: 'Design multi-layer box shadows with neumorphic presets and live preview.' },
      { name: 'Flexbox Playground', path: '/flexbox-playground', icon: '📐', color: '#0891b2', description: 'Interactive Flexbox layout builder with container and per-item property controls.' },
      { name: 'Color Palette Generator', path: '/color-palette', icon: '🎨', color: '#d946ef', description: 'Generate color palettes with 9 harmony modes, HSL conversion, and CSS export.' },
      { name: 'Favicon Generator', path: '/favicon-generator', icon: '⭐', color: '#f59e0b', description: 'Create text or emoji favicons with shape, color, and multi-size export (16-512px).' },
      { name: 'CSS Grid Generator', path: '/css-grid', icon: '📊', color: '#10b981', description: 'Build CSS Grid layouts with column/row/gap controls and 5 layout presets.' },
      { name: 'Post Maker', path: '/post-maker', icon: '🎨', color: '#8b5cf6', description: 'Create beautiful carousel posts with multiple slides, aesthetic templates, gradient text, and one-click PNG export.' },
      { name: 'Post Maker', path: '/post-maker', icon: '🎨', color: '#8b5cf6', description: 'Professional social media post creator with 8 templates, 16 gradients, 12 fonts, 8 text effects, multi-platform export, image backgrounds, decorative shapes, frames, grain & vignette.' },
      { name: 'Post Maker Pro', path: '/post-maker-pro', icon: '✨', color: '#a855f7', description: 'Snapseed-style poster creator with grain, vignette, 12 filters, brightness/contrast/saturation adjustments, glow effects, and 8 export sizes.' },
      { name: 'Slide Studio', path: '/slide-studio', icon: '🎞️', color: '#8b5cf6', description: 'Drag-and-drop carousel & flowchart studio — create multi-slide presentations with nodes, arrows, containers, templates, themes, and PNG export.' },
    ],
  },
  {
    name: 'Encryption & Security',
    icon: '🔒',
    tools: [
      { name: 'AES Encrypt/Decrypt', path: '/aes-encrypt', icon: '🔐', color: '#ef4444', description: 'Pro crypto suite with 5 tabs: multi-algorithm cipher (AES/DES/3DES/Rabbit/RC4), hash generator, HMAC, PBKDF2 key derivation, and history.' },
      { name: 'Morse Code Translator', path: '/morse-code', icon: '📡', color: '#f59e0b', description: 'Pro Morse tool with 5 tabs: translator, visual dot-dash display, practice quiz with scoring, NATO phonetic reference, and history.' },
      { name: 'Caesar Cipher', path: '/caesar-cipher', icon: '🏛️', color: '#8b5cf6', description: 'Cipher suite with 6 tabs: Caesar, Vigenere, Affine (ax+b mod 26), ROT13/ROT47/Atbash, brute force, and frequency analysis.' },
    ],
  },
  {
    name: 'Productivity',
    icon: '🚀',
    tools: [
      { name: 'Pomodoro Timer', path: '/pomodoro', icon: '🍅', color: '#ef4444', description: 'Focus timer with work/break phases, circular progress, task tracking, and presets.' },
      { name: 'Whiteboard', path: '/whiteboard', icon: '🎨', color: '#3b82f6', description: 'Canvas-based whiteboard with pen, highlighter, eraser, text tools, and PNG export.' },
      { name: 'Kanban Board', path: '/kanban', icon: '📌', color: '#6366f1', description: 'Drag-and-drop task board with columns, labels, priorities, and card management.' },
      { name: 'Invoice Generator', path: '/invoice', icon: '🧾', color: '#10b981', description: 'Create professional invoices with line items, tax, discounts, and print/PDF export.' },
      { name: 'Resume Builder', path: '/resume-builder', icon: '📄', color: '#2563eb', description: 'Build polished professional CVs with 10+ templates, 16 languages, CV scoring, real-time preview & instant PDF export.' },
    ],
  },
  {
    name: 'Math & Data',
    icon: '📊',
    tools: [
      { name: 'Statistics Calculator', path: '/statistics', icon: '📈', color: '#8b5cf6', description: 'Compute mean, median, mode, std dev, quartiles, skewness, kurtosis with histogram.' },
      { name: 'Chart Maker', path: '/chart-maker', icon: '📊', color: '#6366f1', description: 'Create bar, line, pie, doughnut, radar, and polar area charts with PNG export.' },
      { name: 'JSON ↔ CSV', path: '/json-csv', icon: '🔄', color: '#06b6d4', description: 'Convert between JSON and CSV with delimiter options, quoting, and file upload.' },
    ],
  },
  {
    name: 'Legal & Business',
    icon: '⚖️',
    tools: [
      { name: 'Privacy Policy Generator', path: '/privacy-policy', icon: '🔒', color: '#10b981', description: 'Generate GDPR & CCPA compliant privacy policies for your website or app.' },
      { name: 'Terms of Service Generator', path: '/terms-of-service', icon: '📜', color: '#f59e0b', description: 'Generate comprehensive Terms of Service with payment, liability, and arbitration clauses.' },
    ],
  },
  {
    name: 'Emoji & Icons',
    icon: '😎',
    tools: [
      { name: 'Emoji Picker', path: '/emoji-picker', icon: '😀', color: '#f59e0b', description: 'Browse, search & copy 5000+ emojis with skin tones, shortcodes, combos, favorites, and collections.' },
    ],
  },
  {
    name: 'Social & Analytics',
    icon: '📊',
    tools: [
      { name: 'YouTube Channel Stats', path: '/youtube-stats', icon: '📺', color: '#ff0000', description: 'Analyze any YouTube channel — subscribers, views, growth, estimated income, top videos & engagement. No API key needed.' },
    ],
  },
];

export const ALL_TOOLS = TOOL_CATEGORIES.flatMap((cat) => cat.tools);
