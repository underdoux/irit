#!/usr/bin/env node
// Usage: squeeze.js [--max N] -- <command ...>
// Runs the command, prints a compressed version of its output, keeps the exit code.
// The full output is saved to a temp file whose path is printed, so nothing is lost.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

let args = process.argv.slice(2);
let max = 80;
if (args[0] === '--max') { max = Number(args[1]) || max; args = args.slice(2); }
if (args[0] === '--') args = args.slice(1);
if (!args.length) { console.error('usage: squeeze.js [--max N] -- <command>'); process.exit(2); }

const r = spawnSync(args.join(' '), { shell: true, encoding: 'utf8', maxBuffer: 256 << 20 });
const raw = (r.stdout || '') + (r.stderr || '');
const code = r.status === null ? 1 : r.status;

console.log(squeeze(raw, max).join('\n'));
if (raw.split('\n').length > max) {
  const file = path.join(os.tmpdir(), 'irit-' + Date.now() + '.log');
  fs.writeFileSync(file, raw);
  console.log('[full output: ' + file + ']');
}
console.log('[exit ' + code + ']');
process.exit(code);

function squeeze(text, limit) {
  const ansi = /\x1b\[[0-9;?]*[A-Za-z]/g;
  const lines = text.replace(ansi, '').replace(/\r(?!\n)/g, '\n').split('\n').map((l) => l.trimEnd());
  // 1. Collapse runs of lines that are equal once digits are ignored (progress bars, repeated warnings).
  const runs = [];
  for (const l of lines) {
    const shape = l.replace(/\d+/g, '#');
    const last = runs[runs.length - 1];
    if (last && last.shape === shape) { last.n++; last.text = l; } else runs.push({ shape, text: l, n: 1 });
  }
  const out = runs.filter((x) => x.text !== '' || x.n === 1).map((x) => (x.n > 1 ? x.text + '  (x' + x.n + ')' : x.text));
  if (out.length <= limit) return out;
  // 2. Too long: keep head, tail, and every important line with one line of context.
  const important = /error|fail|exception|traceback|panic|fatal|warn|assert|denied|not found|✗|✕|×/i;
  const keep = new Set();
  const head = 8, tail = Math.min(30, Math.floor(limit / 2));
  for (let i = 0; i < head; i++) keep.add(i);
  for (let i = out.length - tail; i < out.length; i++) keep.add(i);
  for (let i = 0; i < out.length && keep.size < limit * 2; i++) {
    if (important.test(out[i])) for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < out.length) keep.add(j);
  }
  const res = [];
  let gap = 0;
  for (let i = 0; i < out.length; i++) {
    if (keep.has(i)) { if (gap) res.push('[... ' + gap + ' lines ...]'); gap = 0; res.push(out[i]); } else gap++;
  }
  if (gap) res.push('[... ' + gap + ' lines ...]');
  return res;
}
