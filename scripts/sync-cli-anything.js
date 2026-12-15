#!/usr/bin/env node
// Maintainer tool: refresh kb/cli/ from a local clone of HKUDS/CLI-Anything (Apache-2.0).
// Usage: node scripts/sync-cli-anything.js /path/to/CLI-Anything
// Copies HARNESS.md and guides/*.md unchanged, and converts registry.json + public_registry.json
// into kb/cli/catalog.csv (one row per CLI). Not used at runtime.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const src = process.argv[2];
if (!src || !fs.existsSync(path.join(src, 'cli-anything-plugin', 'HARNESS.md'))) {
  console.error('usage: node scripts/sync-cli-anything.js <path to CLI-Anything clone>');
  process.exit(2);
}
const out = path.join(__dirname, '..', 'kb', 'cli');
fs.mkdirSync(path.join(out, 'guides'), { recursive: true });
const plug = path.join(src, 'cli-anything-plugin');
fs.copyFileSync(path.join(plug, 'HARNESS.md'), path.join(out, 'harness.md'));
for (const f of fs.readdirSync(path.join(out, 'guides'))) fs.unlinkSync(path.join(out, 'guides', f));
for (const f of fs.readdirSync(path.join(plug, 'guides'))) if (f.endsWith('.md')) fs.copyFileSync(path.join(plug, 'guides', f), path.join(out, 'guides', f));
fs.copyFileSync(path.join(src, 'LICENSE'), path.join(out, 'LICENSE'));

const cols = ['No', 'Name', 'Display', 'Category', 'Description', 'Requires', 'Command', 'Install', 'Homepage', 'Kind'];
const esc = (v) => {
  const s = String(v == null ? '' : v).replace(/\r?\n/g, ' ').trim();
  return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const rows = [];
for (const [file, kind] of [['registry.json', 'harness'], ['public_registry.json', 'public']]) {
  const p = path.join(src, file);
  if (!fs.existsSync(p)) continue;
  for (const c of JSON.parse(fs.readFileSync(p, 'utf8')).clis || []) {
    rows.push([c.name, c.display_name, c.category, c.description, c.requires, c.entry_point, c.install_cmd || c.npx_cmd || '', c.homepage || c.source_url || '', kind]);
  }
}
rows.sort((a, b) => a[0].localeCompare(b[0]));
const csv = [cols.join(','), ...rows.map((r, i) => [i + 1, ...r].map(esc).join(','))].join('\n') + '\n';
fs.writeFileSync(path.join(out, 'catalog.csv'), csv);

let commit = '';
try { commit = execFileSync('git', ['-C', src, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
console.log(`kb/cli: harness.md, ${fs.readdirSync(path.join(out, 'guides')).length} guides, ${rows.length} CLIs${commit ? ` (CLI-Anything ${commit})` : ''}`);
