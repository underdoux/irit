#!/usr/bin/env node
// Writes <project>/.irit/map.md: top-level functions/classes/exports per source file, within a character budget.
// Cached: rebuilt only when HEAD or the working-tree status changes, so repeated sessions pay nothing.
// shortcut: regex, not a parser; misses nested and dynamic definitions. Use a tree-sitter index if it must be exact.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const dir = path.resolve(process.argv[2] || process.cwd());
const BUDGET = Number(process.env.IRIT_MAP_CHARS || 1800);
const out = path.join(dir, '.irit', 'map.md');
const keyFile = path.join(dir, '.irit', 'map.key');

const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });

const head = () => { try { return git('rev-parse', 'HEAD'); } catch { return 'nohead'; } };
let files;
let key;
try {
  files = git('ls-files', '--cached', '--others', '--exclude-standard').split('\n').filter(Boolean);
  key = crypto.createHash('sha1').update(head() + git('status', '--porcelain', '--', '.', ':(exclude).irit')).digest('hex');
} catch {
  process.exit(0); // not a git repo: no map
}
try { if (fs.readFileSync(keyFile, 'utf8') === key && fs.existsSync(out)) process.exit(0); } catch {}

const SRC = /\.(py|js|jsx|mjs|cjs|ts|tsx|go|rs|rb|java|kt|php|swift|cs)$/;
const SKIP = /(^|\/)(node_modules|vendor|dist|build|out|target|coverage|\.next|__pycache__|tests?|__tests__|spec|fixtures|migrations)(\/|$)|(\.test|\.spec|_test|\.min|\.d)\.[a-z]+$/;
const RX = [
  /^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm,
  /^(?:async\s+)?def\s+([A-Za-z]\w*)|^class\s+([A-Za-z]\w*)/gm,
  /^func\s+(?:\([^)]*\)\s*)?([A-Z]\w*)|^type\s+([A-Z]\w*)/gm,
  /^pub\s+(?:async\s+)?(?:fn|struct|enum|trait)\s+(\w+)/gm,
  /^\s*(?:public\s+)?(?:abstract\s+|final\s+)*(?:class|interface|enum|record)\s+(\w+)/gm,
];
const SHARED = /(util|helper|lib|common|shared|service|component|hook|core|model|api)/i;

const byDir = new Map();
const imported = new Map(); // module basename -> number of files importing it (graph "hubs")
const IMPORT = /(?:import\s[^'"]*from\s*|require\(\s*|import\(\s*)['"]([^'"]+)['"]|^\s*from\s+([\w.]+)\s+import|^\s*import\s+([\w.]+)/gm;
for (const f of files.filter((f) => SRC.test(f) && !SKIP.test(f)).slice(0, 4000)) {
  let text;
  try { const p = path.join(dir, f); if (fs.statSync(p).size > 300000) continue; text = fs.readFileSync(p, 'utf8'); } catch { continue; }
  for (const m of text.matchAll(IMPORT)) {
    const spec = m[1] || m[2] || m[3];
    if (!spec || (m[1] && !spec.startsWith('.'))) continue; // only local modules for JS
    const base = spec.replace(/\.(m?[jt]sx?|cjs|py)$/, '').split(/[\/.]/).filter(Boolean).pop();
    if (base) imported.set(base, (imported.get(base) || 0) + 1);
  }
  const names = new Set();
  for (const rx of RX) for (const m of text.matchAll(rx)) { const n = m.slice(1).find(Boolean); if (n) names.add(n); }
  if (!names.size) continue;
  const d = path.dirname(f);
  if (!byDir.has(d)) byDir.set(d, []);
  byDir.get(d).push(path.basename(f) + '(' + [...names].slice(0, 8).join(',') + (names.size > 8 ? ',…' : '') + ')');
}

const dirs = [...byDir.keys()].sort((a, b) => SHARED.test(b) - SHARED.test(a) || a.localeCompare(b));
const hubs = [...imported].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 6);
let body = hubs.length ? 'Hubs (most imported): ' + hubs.map(([k, n]) => k + '×' + n).join(' ') + '\n' : '';
for (const d of dirs) {
  const line = d + '/: ' + byDir.get(d).join(' ') + '\n';
  if (body.length + line.length > BUDGET) { body += '[more folders not shown]\n'; break; }
  body += line;
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, body || '(no source definitions found)\n');
fs.writeFileSync(keyFile, key);
