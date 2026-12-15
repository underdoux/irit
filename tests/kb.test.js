// Run: node --test tests/kb.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const KB = path.join(__dirname, '..', 'scripts', 'kb.js');
const kb = (args, cwd) => spawnSync(process.execPath, [KB, ...args], { encoding: 'utf8', cwd, env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });

test('csv parser handles quotes, commas and newlines', () => {
  const { parseCSV } = require(KB);
  const rows = parseCSV('a,b\n"x, y","say ""hi""\nthere"\n1,2\n');
  assert.deepStrictEqual(rows, [{ a: 'x, y', b: 'say "hi"\nthere' }, { a: '1', b: '2' }]);
});

test('list shows every table with a row count', () => {
  const out = kb(['list']).stdout;
  for (const t of ['styles', 'colors', 'typography', 'products', 'ux-guidelines', 'web', 'android', 'stack:jetpack-compose', 'stack:react']) assert.match(out, new RegExp(`^${t} \\(\\d+\\)$`, 'm'));
});

test('search finds the right rows and stays compact', () => {
  const out = kb(['search', 'lazycolumn jank scroll', '--in', 'android', '--n', '1']).stdout;
  assert.match(out, /Lists and performance/);
  const many = kb(['search', 'button form error', '--n', '5']).stdout;
  assert.ok(many.length < 3000, 'five results stay under 3000 chars, got ' + many.length);
  assert.match(kb(['search', 'x', '--in', 'nope']).stderr, /unknown table/);
});

test('system picks a product type, also from Indonesian words, and can save it', () => {
  assert.match(kb(['system', 'saas analytics dashboard']).stdout, /Design system: Analytics Dashboard/);
  assert.match(kb(['system', 'toko online fashion']).stdout, /Design system: E-commerce/);
  const fit = kb(['system', 'aplikasi fitness tracker', '--stack', 'jetpack-compose']).stdout;
  assert.match(fit, /Fitness/);
  assert.match(fit, /Colors: primary #[0-9A-F]{6}/i);
  assert.match(fit, /Stack rules \(jetpack-compose/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'irit-kb-'));
  kb(['system', 'restaurant website', '--save'], dir);
  assert.match(fs.readFileSync(path.join(dir, '.irit', 'design.md'), 'utf8'), /Restaurant/);
});

test('show prints a full row', () => {
  assert.match(kb(['show', 'styles', '1']).stdout, /^\[styles #1\] /);
});
