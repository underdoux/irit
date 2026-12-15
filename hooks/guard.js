#!/usr/bin/env node
// PreToolUse guard: asks the user before destructive shell commands, and before writing text that looks like a secret.
const L = require('./lib');

const input = L.readInput();
if (L.readMode(L.projectDir(input)) === 'off') process.exit(0);
const ti = input.tool_input || {};

const DANGER = [
  [/\brm\s+(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r)[a-z]*\s+(\/|~|\$HOME|\.|\*)(\s|$)/i, 'deletes a whole folder tree'],
  [/\bgit\s+push\b[^|;&]*(\s--force\b|\s-f\b|\s--force-with-lease\b)/, 'force-pushes and can overwrite remote history'],
  [/\bgit\s+reset\s+--hard\b/, 'throws away uncommitted work'],
  [/\bgit\s+clean\s+-[a-z]*f/, 'deletes untracked files'],
  [/\bgit\s+(checkout|restore)\s+(--\s+)?\.(\s|$)/, 'throws away uncommitted changes'],
  [/\bgit\s+branch\s+-D\b/, 'deletes a branch that may not be merged'],
  [/\b(drop\s+(table|database|schema)|truncate\s+table)\b/i, 'deletes database data'],
  [/\bdelete\s+from\s+\w+\s*(;|$)/i, 'deletes every row of a table'],
  [/\bmkfs\b|\bdd\s+[^|]*of=\/dev\//, 'overwrites a disk'],
  [/\bchmod\s+-R\s+777\b/, 'makes files writable by everyone'],
  [/\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z)?sh\b/, 'runs a script straight from the internet'],
  [/\b(kubectl\s+delete|terraform\s+destroy|docker\s+system\s+prune)\b/, 'removes infrastructure or containers'],
];
const SECRET = [
  /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bgh[pousr]_[A-Za-z0-9]{30,}/, /\bsk-(ant-)?[A-Za-z0-9_-]{30,}/,
  /\bxox[baprs]-[A-Za-z0-9-]{20,}/, /\bAIza[0-9A-Za-z_-]{35}\b/,
];

function ask(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: 'irit guard: ' + reason } }));
  process.exit(0);
}

if (input.tool_name === 'Bash') {
  const cmd = String(ti.command || '');
  for (const [rx, why] of DANGER) if (rx.test(cmd)) ask('this command ' + why + '. Confirm it is intended.');
} else {
  const text = [ti.content, ti.new_string, ...(ti.edits || []).map((e) => e.new_string)].filter(Boolean).join('\n');
  if (SECRET.some((rx) => rx.test(text))) ask('the new text looks like it contains a secret key. Use an environment variable or a git-ignored file instead.');
}
