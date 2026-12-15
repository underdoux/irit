#!/usr/bin/env node
// Blocks a Read of a file range already read this session while the file is unchanged.
// A second identical attempt right after a block goes through, so Claude can still insist.
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const input = L.readInput();
const ti = input.tool_input || {};
const file = ti.file_path;
if (!file || L.readMode(L.projectDir(input)) === 'off') process.exit(0);

let st;
try { st = fs.statSync(file); } catch { process.exit(0); }
if (!st.isFile()) process.exit(0);

const sf = L.stateFile(input.session_id);
let state = {};
try { state = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}

const sig = st.mtimeMs + ':' + st.size;
const key = file + '|' + (ti.offset || '') + '|' + (ti.limit || '');
const full = file + '||';
const prev = state[key] || (key !== full && state[full]);

let block = false;
if (prev && prev.sig === sig && !prev.blocked) {
  block = true;
  state[key] = { sig, blocked: true };
} else {
  state[key] = { sig, blocked: false };
}

try {
  fs.mkdirSync(path.dirname(sf), { recursive: true });
  fs.writeFileSync(sf, JSON.stringify(state));
} catch {}

if (block) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: 'irit: ' + path.basename(file) + ' is unchanged since you read it earlier in this session. Use what you already have. If that content is truly gone from your context, repeat the same Read once and it will go through.',
    },
  }));
}
