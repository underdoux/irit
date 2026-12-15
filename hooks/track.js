#!/usr/bin/env node
// PostToolUse on edits: remembers which files this session changed.
// SessionEnd / PreCompact (argv "save"): writes .irit/last-session.md so the next session knows where work stopped.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib');

const input = L.readInput();
const dir = L.projectDir(input);
const sf = L.stateFile(input.session_id);
let state = {};
try { state = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}
const edited = state.__edited || [];

if (process.argv[2] !== 'save') {
  const f = (input.tool_input || {}).file_path || (input.tool_input || {}).notebook_path;
  if (f) {
    const rel = path.relative(dir, f);
    if (!edited.includes(rel)) edited.push(rel);
    state.__edited = edited.slice(-50);
    try { fs.mkdirSync(path.dirname(sf), { recursive: true }); fs.writeFileSync(sf, JSON.stringify(state)); } catch {}
  }
  process.exit(0);
}

const irit = path.join(dir, '.irit');
if (!fs.existsSync(irit) || L.readMode(dir) === 'off') process.exit(0);
const git = (...a) => { try { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const status = git('status', '--short', '--', '.', ':(exclude).irit').split('\n').filter(Boolean);
const lines = [
  '# Last session (' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC, ' + (input.hook_event_name || 'end') + ')',
  'branch: ' + (git('branch', '--show-current') || '?') + ', head: ' + (git('log', '-1', '--format=%h %s') || 'none'),
  'edited this session: ' + (edited.slice(-15).join(', ') || 'none'),
  'uncommitted: ' + (status.slice(0, 15).map((s) => s.trim()).join(', ') || 'none') + (status.length > 15 ? ' (+' + (status.length - 15) + ')' : ''),
];
// A handoff written by the irit-memory skill survives; only the machine part above is refreshed.
const file = path.join(irit, 'last-session.md');
let handoff = '';
try { const old = fs.readFileSync(file, 'utf8'); const i = old.indexOf('## Handoff'); if (i >= 0) handoff = '\n' + old.slice(i).trim(); } catch {}
fs.writeFileSync(file, lines.join('\n') + '\n' + handoff + (handoff ? '\n' : ''));
