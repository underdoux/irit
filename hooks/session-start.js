#!/usr/bin/env node
// Injects the compact irit rules, plus the project's cached notes and map when the project opted in (.irit/ exists).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib');

const input = L.readInput();
const dir = L.projectDir(input);

// New context window: earlier reads are gone, so the read guard must forget them.
if (input.source === 'compact' || input.source === 'clear') {
  try { fs.unlinkSync(L.stateFile(input.session_id)); } catch {}
}

const mode = L.readMode(dir);
const parts = [L.rules(mode)];
const irit = path.join(dir, '.irit');
if (mode !== 'off' && fs.existsSync(irit)) {
  const notes = L.readCapped(path.join(irit, 'notes.md'), 1500);
  if (notes) parts.push('Project notes (.irit/notes.md):\n' + notes);
  const last = L.readCapped(path.join(irit, 'last-session.md'), 1000);
  if (last) parts.push('Where the last session stopped (.irit/last-session.md; check git before trusting it):\n' + last);
  try {
    execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'map.js'), dir], { stdio: 'ignore', timeout: 10000 });
  } catch {}
  const map = L.readCapped(path.join(irit, 'map.md'), 1800);
  if (map) parts.push('Project map (.irit/map.md, cached; check here before searching for existing helpers):\n' + map);
}
L.emit('SessionStart', parts.filter(Boolean).join('\n\n'));
