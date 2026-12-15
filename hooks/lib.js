// Shared helpers for irit hooks. No dependencies.
const fs = require('fs');
const os = require('os');
const path = require('path');

const LEVELS = ['off', 'lite', 'full', 'ultra'];
const ROOT = process.env.CLAUDE_PLUGIN_ROOT || path.join(__dirname, '..');

function readInput() {
  try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; }
}

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}

function userModeFile() {
  return path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'irit', 'mode');
}

// Project setting wins over user setting; default "full".
function readMode(dir) {
  for (const f of [path.join(dir, '.irit', 'mode'), userModeFile()]) {
    try {
      const m = fs.readFileSync(f, 'utf8').trim();
      if (LEVELS.includes(m)) return m;
    } catch {}
  }
  return 'full';
}

function readCapped(file, max) {
  try {
    const t = fs.readFileSync(file, 'utf8').trim();
    return t.length > max ? t.slice(0, max) + '\n[cut: open ' + file + ' for the rest]' : t;
  } catch { return ''; }
}

const OUTPUT = [
  '- Answer or next action first. No greeting, recap, filler, hedging or closing offer.',
  '- Multi-step work: numbered steps. Lists: 5 items at most. End with one concrete next step when one exists.',
  '- Short plain sentences. Keep every not/never/only, number, path, command and error verbatim.',
  '- Show changed lines plus 1-2 lines of context, not whole files.',
  '- Tool runs: one line before, one line with the result, nothing between routine calls.',
  '- Full sentences for security warnings, irreversible steps, questions to the user, and anything written to files, commits or PRs.',
];
const ULTRA = ['- Fragments fine. Drop articles when meaning stays clear. Never drop a negation.'];
const WORK = [
  '- Think first: state assumptions; if a wrong guess would change the result, ask one question. Turn the ask into a checkable goal.',
  '- Reuse first: existing code, then stdlib, then an installed dependency, then new code. No unrequested features, options or abstractions.',
  '- Finish every place the change must reach: callers, tests, config, exports.',
  '- Touch only what the task needs. No drive-by refactors or reformatting.',
  '- Bugs: reproduce, find the root cause, fix it once in the shared code. No symptom patches.',
  '- New non-trivial logic gets one small test.',
  '- Never say done, fixed or passing without running the command that proves it in this turn.',
];
const CONTEXT = [
  '- Read only the ranges you need. Do not re-read a file you already read and did not change.',
  '- Long command output: run it through `node "' + ROOT + '/scripts/squeeze.js" -- <cmd>` to keep errors and drop noise.',
  '- Send broad "where is X / who calls Y" searches to the irit-scout agent.',
  '- Project facts (build/test commands, conventions, gotchas) live in .irit/notes.md. Add one line there when you learn a new one.',
];

function rules(mode) {
  if (mode === 'off') return '';
  const out = ['IRIT MODE: ' + mode + ' (switch with /irit lite|full|ultra|off)', 'Output'];
  out.push(...OUTPUT, ...(mode === 'ultra' ? ULTRA : []));
  if (mode !== 'lite') out.push('Work', ...WORK);
  out.push('Context', ...CONTEXT);
  return out.join('\n');
}

function subagentRules(mode) {
  if (mode === 'off') return '';
  return 'Be terse: answer first, no filler, paths/commands/errors verbatim. Read only needed ranges. Smallest complete change. Never claim a result you did not verify.';
}

function emit(event, text) {
  if (!text) return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
}

function stateFile(sessionId) {
  const safe = String(sessionId || 'nosession').replace(/[^\w-]/g, '_');
  return path.join(os.tmpdir(), 'irit', safe + '.json');
}

module.exports = { LEVELS, ROOT, readInput, projectDir, readMode, readCapped, rules, subagentRules, emit, stateFile, userModeFile };
