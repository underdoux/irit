#!/usr/bin/env node
// irit knowledge base: search design data and guides without loading them into context.
//   node kb.js list
//   node kb.js search "<query>" [--in styles,colors,web,android,stack:react,stacks,cli] [--n 5] [--full]
//   node kb.js show <table> <No>
//   node kb.js system "<product or brief>" [--stack <name>] [--save]
// Data: kb/uiux/*.csv (from UI UX Pro Max, MIT, see kb/uiux/LICENSE), kb/*.md (irit's own guides),
// kb/cli/ (from CLI-Anything, Apache-2.0, see kb/cli/LICENSE; tables cli:catalog, cli:harness, cli:<guide>).
'use strict';
const fs = require('fs');
const path = require('path');

const KB = path.join(__dirname, '..', 'kb');
const UIUX = path.join(KB, 'uiux');
const CLI = path.join(KB, 'cli');

// Fields printed per table, first one is the row's name. Everything else stays on disk.
const SHOW = {
  styles: ['Style Category', 'Keywords', 'Primary Colors', 'Effects & Animation', 'Best For', 'Do Not Use For', 'Accessibility'],
  products: ['Product Type', 'Primary Style Recommendation', 'Secondary Styles', 'Landing Page Pattern', 'Color Palette Focus', 'Key Considerations'],
  colors: ['Product Type', 'Primary', 'On Primary', 'Secondary', 'Accent', 'Background', 'Foreground', 'Muted', 'Muted Foreground', 'Border', 'Destructive', 'Notes'],
  typography: ['Font Pairing Name', 'Heading Font', 'Body Font', 'Mood/Style Keywords', 'Best For', 'CSS Import'],
  'ui-reasoning': ['UI_Category', 'Recommended_Pattern', 'Style_Priority', 'Color_Mood', 'Typography_Mood', 'Key_Effects', 'Anti_Patterns'],
  landing: ['Pattern Name', 'Section Order', 'Primary CTA Placement', 'Color Strategy', 'Conversion Optimization'],
  charts: ['Data Type', 'Best Chart Type', 'Secondary Options', 'When to Use', 'When NOT to Use', 'Accessibility Notes'],
  icons: ['Icon Name', 'Library', 'Import Code', 'Usage'],
  motion: ['Category', 'Trigger', 'Duration', 'Easing', 'Do', "Don't"],
  'ux-guidelines': ['Issue', 'Category', 'Platform', 'Do', "Don't", 'Severity'],
  'app-interface': ['Issue', 'Category', 'Platform', 'Do', "Don't", 'Severity'],
  'react-performance': ['Issue', 'Category', 'Do', "Don't", 'Severity'],
  'cli:catalog': ['Name', 'Display', 'Category', 'Description', 'Requires', 'Command', 'Install', 'Kind'],
  stack: ['Guideline', 'Category', 'Do', "Don't", 'Severity', 'Docs URL'],
};
const CODE = /code|snippet|tailwind config/i;
const STOP = new Set('a an and the for of to in on with my our your app apps web site page website build make create design ui ux untuk dan yang di ke dengan buat bikin aplikasi online'.split(' '));

function parseCSV(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || '').trim()])));
}

function tables() {
  const out = {};
  for (const f of fs.readdirSync(UIUX)) if (f.endsWith('.csv')) out[f.slice(0, -4)] = path.join(UIUX, f);
  const sd = path.join(UIUX, 'stacks');
  if (fs.existsSync(sd)) for (const f of fs.readdirSync(sd)) if (f.endsWith('.csv')) out['stack:' + f.slice(0, -4)] = path.join(sd, f);
  for (const f of fs.readdirSync(KB)) if (f.endsWith('.md') && f !== 'README.md') out[f.slice(0, -3)] = path.join(KB, f);
  if (fs.existsSync(CLI)) {
    for (const f of fs.readdirSync(CLI)) if (/\.(csv|md)$/.test(f)) out['cli:' + f.replace(/\.(csv|md)$/, '')] = path.join(CLI, f);
    const g = path.join(CLI, 'guides');
    if (fs.existsSync(g)) for (const f of fs.readdirSync(g)) if (f.endsWith('.md')) out['cli:' + f.slice(0, -3)] = path.join(g, f);
  }
  return out;
}

const cache = {};
function load(name) {
  if (cache[name]) return cache[name];
  const file = tables()[name];
  if (!file) throw new Error('unknown table: ' + name + ' (try: node kb.js list)');
  const text = fs.readFileSync(file, 'utf8');
  let docs;
  if (file.endsWith('.md')) {
    // CLI-Anything docs nest their steps one level deeper, so split them on ### too.
    docs = text.split(name.startsWith('cli:') ? /^#{2,3} /m : /^## /m).slice(1).map((s, i) => {
      const [title, ...rest] = s.split('\n');
      const kw = rest.find((l) => /^keywords:/i.test(l)) || '';
      return { No: String(i + 1), Section: title.trim(), Keywords: kw.replace(/^keywords:/i, '').trim(), Text: rest.filter((l) => l !== kw).join('\n').trim() };
    });
  } else docs = parseCSV(text);
  return (cache[name] = docs);
}

const showFields = (name, row) => (SHOW[name] || SHOW[name.startsWith('stack:') ? 'stack' : ''] || Object.keys(row).filter((k) => k !== 'No'));
// Indonesian and loose words mapped to the English terms the tables use.
const ALIAS = {
  toko: 'shop store ecommerce', jualan: 'shop ecommerce', fashion: 'fashion ecommerce clothes', baju: 'clothes fashion ecommerce', pakaian: 'clothes fashion ecommerce',
  restoran: 'restaurant food', makanan: 'food restaurant', kopi: 'coffee cafe', kafe: 'cafe coffee', klinik: 'clinic medical', rumah: 'home', sakit: 'hospital',
  kesehatan: 'health healthcare', sekolah: 'school education', belajar: 'learning education', kursus: 'course education', keuangan: 'finance fintech',
  bank: 'banking finance', wisata: 'travel tourism', perjalanan: 'travel', properti: 'real estate property', berita: 'news media', musik: 'music',
  olahraga: 'sports fitness', gym: 'fitness gym', fotografer: 'photographer portfolio', foto: 'photo photography', kecantikan: 'beauty', salon: 'salon beauty spa',
  gigi: 'dental dentist', pernikahan: 'wedding', nikah: 'wedding', donasi: 'charity donation nonprofit', komunitas: 'community', anak: 'kids children', game: 'game gaming',
  undangan: 'invitation wedding event', acara: 'event', tiket: 'ticket booking event', hotel: 'hotel booking', dokter: 'doctor medical clinic', apotek: 'pharmacy',
};
const words = (s) => String(s).toLowerCase().normalize('NFKD').split(/[^a-z0-9#+]+/).filter((w) => w.length > 1 && !STOP.has(w));

function rank(names, query, n) {
  const q = [...new Set(words(query).flatMap((w) => (ALIAS[w] ? [w, ...ALIAS[w].split(' ')] : [w])))];
  if (!q.length) return [];
  const docs = [];
  for (const name of names) for (const row of load(name)) {
    const key = showFields(name, row)[0];
    const head = new Set(words((row[key] || row.Section || '') + ' ' + (row.Keywords || row['Mood/Style Keywords'] || '')));
    const body = new Set(words(Object.values(row).join(' ')));
    const title = words(row[key] || row.Section || '');
    docs.push({ name, row, head, body, title });
  }
  // Document frequency over names and keywords only: wide text columns (e.g. every product's
  // "Dashboard Style") would otherwise make common words look worthless.
  const df = Object.fromEntries(q.map((t) => [t, docs.filter((d) => d.head.has(t)).length || docs.filter((d) => d.body.has(t)).length]));
  for (const d of docs) {
    d.score = 0;
    for (const t of q) {
      if (!df[t]) continue;
      const idf = Math.log(1 + docs.length / Math.max(1, df[t]));
      if (d.title.includes(t)) d.score += 3 * idf;
      else if (d.head.has(t)) d.score += 2 * idf;
      else if (d.body.has(t)) d.score += idf;
      else if ([...d.body].some((w) => w.startsWith(t))) d.score += 0.5 * idf;
    }
    // Prefer rows whose whole name is in the query ("analytics dashboard" over "micro saas").
    if (d.score && d.title.length) { const m = d.title.filter((w) => q.includes(w)).length; d.score += 3 * m * (m / d.title.length); }
  }
  return docs.filter((d) => d.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
}

function fmt(name, row, full) {
  if (row.Section !== undefined) {
    const text = full ? row.Text : row.Text.split('\n').slice(0, 14).join('\n') + (row.Text.split('\n').length > 14 ? '\n…(more: node kb.js show ' + name + ' ' + row.No + ')' : '');
    return `[${name} #${row.No}] ${row.Section}\n${text}`;
  }
  const keys = full ? Object.keys(row).filter((k) => k !== 'No' && row[k]) : showFields(name, row).filter((k) => row[k] && !CODE.test(k));
  const cut = (v) => (full || v.length <= 160 ? v : v.slice(0, 157) + '…');
  return `[${name} #${row.No}] ` + keys.map((k, i) => (i ? `${k}: ` : '') + cut(row[k])).join(' | ');
}

function arg(args, flag, def) { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : def; }

function system(brief, stack, save) {
  const hit = rank(['products'], brief, 1)[0] || rank(['ui-reasoning'], brief, 1)[0];
  if (!hit) return 'No product type matched. Try simpler words, e.g. "saas dashboard", "fitness app", "restaurant website".';
  const type = hit.row['Product Type'] || hit.row.UI_Category;
  const find = (t, key) => load(t).find((r) => (r[key] || '').toLowerCase() === type.toLowerCase());
  const prod = find('products', 'Product Type') || {};
  const color = find('colors', 'Product Type');
  const why = find('ui-reasoning', 'UI_Category') || {};
  const styleName = (prod['Primary Style Recommendation'] || why.Style_Priority || '').split('+')[0].trim().toLowerCase();
  const style = load('styles').find((r) => r['Style Category'].toLowerCase() === styleName) ||
    load('styles').find((r) => styleName && r['Style Category'].toLowerCase().includes(styleName.split(' ')[0]));
  const type2 = rank(['typography'], `${brief} ${why.Typography_Mood || ''} ${type}`, 2);
  const land = load('landing').find((r) => r['Pattern Name'] === prod['Landing Page Pattern']);
  const out = [`# Design system: ${type}`, `Brief: ${brief}`];
  if (style) out.push(`Style: ${style['Style Category']} — ${style.Keywords}`, `Effects: ${style['Effects & Animation']}`, `Avoid style for: ${style['Do Not Use For']}`);
  if (prod['Secondary Styles']) out.push(`Alternatives: ${prod['Secondary Styles']}`);
  if (color) out.push(`Colors: primary ${color.Primary} (text ${color['On Primary']}), secondary ${color.Secondary}, accent ${color.Accent}, background ${color.Background}, text ${color.Foreground}, muted ${color.Muted}/${color['Muted Foreground']}, border ${color.Border}, danger ${color.Destructive}${color.Notes ? ' — ' + color.Notes : ''}`);
  for (const t of type2) out.push(`Type: ${t.row['Font Pairing Name']} — ${t.row['Heading Font']} / ${t.row['Body Font']} (${t.row['Mood/Style Keywords']})`);
  if (land) out.push(`Landing: ${land['Pattern Name']} — sections ${land['Section Order']}; CTA ${land['Primary CTA Placement']}`);
  if (why.Key_Effects) out.push(`Motion: ${why.Key_Effects}`);
  if (why.Anti_Patterns) out.push(`Anti-patterns: ${why.Anti_Patterns}`);
  if (prod['Key Considerations']) out.push(`Consider: ${prod['Key Considerations']}`);
  if (stack) {
    const rows = load('stack:' + stack).filter((r) => /high|critical/i.test(r.Severity)).slice(0, 6);
    out.push(`Stack rules (${stack}, high severity):`, ...rows.map((r) => `- ${r.Guideline}: do ${r.Do}; not ${r["Don't"]}`));
  }
  out.push('Checks: text contrast ≥ 4.5:1, focus visible, touch targets ≥ 44px (48dp Android), reduced motion respected.');
  const text = out.join('\n');
  if (save) {
    const dir = path.join(process.env.CLAUDE_PROJECT_DIR || process.cwd(), '.irit');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'design.md'), text + '\n');
    return text + '\n(saved to .irit/design.md)';
  }
  return text;
}

function main(argv) {
  const args = argv.slice();
  const cmd = args.shift();
  const full = args.includes('--full'); if (full) args.splice(args.indexOf('--full'), 1);
  const save = args.includes('--save'); if (save) args.splice(args.indexOf('--save'), 1);
  if (cmd === 'list') {
    return Object.keys(tables()).sort().map((t) => `${t} (${load(t).length})`).join('\n');
  }
  if (cmd === 'search') {
    const n = Number(arg(args, '--n', 5)) || 5;
    const only = arg(args, '--in', '');
    const all = Object.keys(tables());
    const names = only ? only.split(',').flatMap((t) => (t === 'stacks' ? all.filter((x) => x.startsWith('stack:')) : t === 'cli' ? all.filter((x) => x.startsWith('cli:')) : [t])) : all.filter((t) => !/^(stack|cli):/.test(t));
    for (const t of names) if (!all.includes(t)) throw new Error('unknown table: ' + t + ' (try: node kb.js list)');
    const hits = rank(names, args.join(' '), n);
    return hits.length ? hits.map((h) => fmt(h.name, h.row, full)).join('\n\n') : 'No match. Try other words or --in <table>.';
  }
  if (cmd === 'show') {
    const [t, no] = args;
    const row = load(t).find((r) => r.No === String(no));
    return row ? fmt(t, row, true) : `No row ${no} in ${t}.`;
  }
  if (cmd === 'system') {
    const stack = arg(args, '--stack', '');
    return system(args.join(' '), stack, save);
  }
  return 'usage: kb.js list | search "<query>" [--in t1,t2] [--n 5] [--full] | show <table> <No> | system "<brief>" [--stack name] [--save]';
}

if (require.main === module) {
  try { console.log(main(process.argv.slice(2))); } catch (e) { console.error('kb: ' + e.message); process.exit(1); }
}
module.exports = { parseCSV, main, rank };
