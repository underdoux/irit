'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { loadConfig, parseEnvFile, chunk, createBot, makeApi, claudeCommand, stopProcess } = require('../bot/telegram.js');

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'irit-tg-'));
}

// Fake `claude`: records its args and stdin, answers like `claude -p --output-format json`.
function fakeClaude(dir) {
  const bin = path.join(dir, 'fake-claude.js');
  fs.writeFileSync(bin, `#!/usr/bin/env node
const fs = require('fs');
let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  fs.appendFileSync(${JSON.stringify(path.join(dir, 'calls.jsonl'))}, JSON.stringify({ args: process.argv.slice(2), input, cwd: process.cwd() }) + '\\n');
  console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: 'jawab: ' + input, session_id: '11111111-2222-3333-4444-555555555555', num_turns: 2, total_cost_usd: 0.0123 }));
});
`);
  fs.chmodSync(bin, 0o755);
  return bin;
}

function setup(extra = {}) {
  const dir = tmp();
  const proj = path.join(dir, 'proj');
  fs.mkdirSync(proj);
  const env = {
    IRIT_TG_CONFIG_DIR: path.join(dir, 'cfg'),
    TELEGRAM_BOT_TOKEN: '123:abc',
    IRIT_TG_ALLOWED_USERS: '42',
    IRIT_TG_PROJECTS: `web=${proj}`,
    CLAUDE_BIN: fakeClaude(dir),
    ...extra,
  };
  const cfg = loadConfig(env, dir);
  const sent = [];
  const api = async (method, params) => {
    if (method === 'sendMessage') sent.push(params.text);
    return true;
  };
  const bot = createBot(cfg, { api, log: () => {} });
  const calls = () => (fs.existsSync(path.join(dir, 'calls.jsonl')) ? fs.readFileSync(path.join(dir, 'calls.jsonl'), 'utf8').trim().split('\n').map(JSON.parse) : []);
  return { dir, proj, cfg, bot, sent, calls };
}

const msg = (text, from = 42, type = 'private') => ({ update_id: 1, message: { text, from: { id: from }, chat: { id: from, type } } });

test('env file parsing and safe defaults', () => {
  assert.deepStrictEqual(parseEnvFile('# c\nA=1\nB="x y"\n\nbad\n'), { A: '1', B: 'x y' });
  const cfg = loadConfig({ IRIT_TG_CONFIG_DIR: tmp(), IRIT_TG_PERMISSION_MODE: 'bypassPermissions', IRIT_TG_ALLOWED_USERS: '42, abc ,7' }, '/x/y');
  assert.strictEqual(cfg.mode, 'acceptEdits');
  assert.deepStrictEqual([...cfg.allowed], ['42', '7']);
  assert.deepStrictEqual(cfg.projects, { y: '/x/y' });
  assert.throws(() => loadConfig({ IRIT_TG_CONFIG_DIR: tmp(), IRIT_TG_MODEL: 'x; rm -rf /' }));
});

test('chunk splits long text under the Telegram limit', () => {
  const parts = chunk('a'.repeat(9000));
  assert.strictEqual(parts.length, 3);
  assert.ok(parts.every((p) => p.length <= 4000));
  assert.deepStrictEqual(chunk(''), ['(kosong)']);
});

test('strangers and group chats are ignored', async () => {
  const t = setup();
  await t.bot.handleUpdate(msg('hapus semua file', 99));
  await t.bot.handleUpdate(msg('hapus semua file', 42, 'group'));
  assert.strictEqual(t.sent.length, 0);
  assert.strictEqual(t.calls().length, 0);
});

test('setup mode only tells the sender their ID', async () => {
  const t = setup({ IRIT_TG_ALLOWED_USERS: '' });
  await t.bot.handleUpdate(msg('halo', 77));
  assert.match(t.sent[0], /77/);
  assert.strictEqual(t.calls().length, 0);
});

test('prompt runs Claude Code via stdin, replies, then resumes the session', async () => {
  const t = setup();
  const evil = '--dangerously-skip-permissions $(rm -rf ~) ; echo hi';
  await t.bot.handleUpdate(msg(evil));
  let c = t.calls();
  assert.strictEqual(c.length, 1);
  assert.strictEqual(c[0].input, evil);
  assert.ok(!c[0].args.some((a) => a.includes('rm -rf')), 'prompt must not be on the command line');
  assert.deepStrictEqual(c[0].args.slice(0, 5), ['-p', '--output-format', 'json', '--permission-mode', 'acceptEdits']);
  assert.strictEqual(fs.realpathSync(c[0].cwd), fs.realpathSync(t.proj));
  assert.match(t.sent[0], /^jawab: /);
  assert.match(t.sent[0], /web · 2 langkah · \$0\.012/);

  await t.bot.handleUpdate(msg('lanjut'));
  c = t.calls();
  assert.deepStrictEqual(c[1].args.slice(-2), ['--resume', '11111111-2222-3333-4444-555555555555']);

  await t.bot.handleUpdate(msg('/new'));
  await t.bot.handleUpdate(msg('baru'));
  assert.ok(!t.calls()[2].args.includes('--resume'));
});

test('commands: mode, use, status; bypassPermissions refused', async () => {
  const t = setup();
  await t.bot.handleUpdate(msg('/mode bypassPermissions'));
  assert.match(t.sent.pop(), /tidak tersedia/);
  await t.bot.handleUpdate(msg('/mode plan'));
  await t.bot.handleUpdate(msg('/use nope'));
  assert.match(t.sent.pop(), /tidak ada/);
  await t.bot.handleUpdate(msg('/status@iritbot'));
  assert.match(t.sent.pop(), /Mode: plan/);
  await t.bot.handleUpdate(msg('/irit-plan tambah login'));
  assert.strictEqual(t.calls()[0].input, '/irit-plan tambah login');
  assert.ok(t.calls()[0].args.includes('plan'));
  const saved = JSON.parse(fs.readFileSync(t.cfg.stateFile, 'utf8'));
  assert.strictEqual(saved.mode, 'plan');
});

test('HTTP client talks to the Bot API', async () => {
  const seen = [];
  const srv = http.createServer((req, res) => {
    let b = '';
    req.on('data', (d) => (b += d));
    req.on('end', () => {
      seen.push({ url: req.url, body: JSON.parse(b) });
      res.end(JSON.stringify({ ok: true, result: { username: 'iritbot' } }));
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const api = makeApi({ api: `http://127.0.0.1:${srv.address().port}`, token: '123:abc' });
  const me = await api('getMe', { a: 1 });
  srv.close();
  assert.strictEqual(me.username, 'iritbot');
  assert.deepStrictEqual(seen[0], { url: '/bot123:abc/getMe', body: { a: 1 } });
});

// Windows: claude.exe runs without a shell, npm's claude.cmd through cmd.exe with quoted arguments.
test('windows: claude.exe is spawned directly, without a shell', () => {
  const files = new Set(['C:\\npm\\claude.cmd', 'C:\\Users\\Nama Saya\\.local\\bin\\claude.exe', 'C:\\Users\\Nama Saya\\.local\\bin\\claude.cmd']);
  const env = { PATH: 'C:\\Windows;"C:\\Users\\Nama Saya\\.local\\bin";C:\\npm', PATHEXT: '.COM;.EXE;.BAT;.CMD' };
  const c = claudeCommand('claude', ['-p', '--allowedTools', 'Bash(npm test:*),Bash(git status)'], { platform: 'win32', env, exists: (f) => files.has(f) });
  assert.strictEqual(c.file, 'C:\\Users\\Nama Saya\\.local\\bin\\claude.exe');
  assert.deepStrictEqual(c.args, ['-p', '--allowedTools', 'Bash(npm test:*),Bash(git status)']);
  assert.ok(!c.options.shell, 'no shell for an .exe');
});

test('windows: claude.cmd goes through cmd.exe with every argument quoted', () => {
  const env = { Path: 'C:\\npm', ComSpec: 'C:\\Windows\\system32\\cmd.exe' };
  const c = claudeCommand('claude', ['-p', '--allowedTools', 'Bash(npm test:*),Bash(git status)'], { platform: 'win32', env, exists: (f) => f === 'C:\\npm\\claude.cmd' });
  assert.strictEqual(c.file, 'C:\\Windows\\system32\\cmd.exe');
  assert.deepStrictEqual(c.args, ['/d', '/s', '/c', '""C:\\npm\\claude.cmd" "-p" "--allowedTools" "Bash(npm test:*),Bash(git status)""']);
  assert.strictEqual(c.options.windowsVerbatimArguments, true);
  assert.ok(!c.options.shell);
  assert.throws(() => claudeCommand('claude', ['-p', '100%'], { platform: 'win32', env, exists: (f) => f === 'C:\\npm\\claude.cmd' }), /tidak aman/);
});

test('windows: a .js CLAUDE_BIN runs with node; other systems are unchanged', () => {
  const js = claudeCommand('C:\\x\\cli.js', ['-p'], { platform: 'win32', env: {}, exists: () => true });
  assert.deepStrictEqual([js.file, js.args], [process.execPath, ['C:\\x\\cli.js', '-p']]);
  const nix = claudeCommand('claude', ['-p'], { platform: 'linux', env: {}, exists: () => false });
  assert.deepStrictEqual([nix.file, nix.args, nix.options], ['claude', ['-p'], {}]);
});

test('windows: stopping kills the whole process tree with taskkill', () => {
  const ran = [];
  const child = { pid: 4321, exitCode: null, signalCode: null, kill: () => ran.push('kill') };
  stopProcess(child, { platform: 'win32', run: (file, args) => (ran.push([file, args]), { on() {} }) });
  assert.deepStrictEqual(ran, [['taskkill', ['/pid', '4321', '/T', '/F']]]);
  const nix = [];
  stopProcess({ pid: 1, exitCode: null, signalCode: null, kill: (s) => nix.push(s) }, { platform: 'linux' });
  assert.deepStrictEqual(nix, ['SIGTERM']);
});

test('/stop ends a running job and replies Dihentikan', async () => {
  const t = setup();
  const slow = path.join(t.dir, 'slow-claude.js');
  fs.writeFileSync(slow, `#!/usr/bin/env node\nprocess.stdin.resume();\nsetTimeout(() => {}, 60000);\n`);
  fs.chmodSync(slow, 0o755);
  t.cfg.claudeBin = slow;
  const running = t.bot.handleUpdate(msg('kerja lama'));
  await new Promise((r) => setTimeout(r, 300));
  assert.ok(t.bot.busy);
  await t.bot.handleUpdate(msg('/stop'));
  await running;
  assert.ok(!t.bot.busy);
  assert.ok(t.sent.includes('Dihentikan.'), t.sent.join(' | '));
});
