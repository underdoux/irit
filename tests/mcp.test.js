'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const MCP = path.join(__dirname, '..', 'bot', 'mcp.js');

function fakeTelegram() {
  const calls = [];
  const srv = http.createServer((req, res) => {
    let b = '';
    req.on('data', (d) => (b += d));
    req.on('end', () => {
      const method = req.url.split('/').pop();
      calls.push({ url: req.url, method, body: b ? JSON.parse(b) : {} });
      if (method === 'getUpdates') return setTimeout(() => res.end(JSON.stringify({ ok: true, result: [] })), 200);
      res.end(JSON.stringify({ ok: true, result: method === 'getMe' ? { username: 'iritbot' } : true }));
    });
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, calls, url: `http://127.0.0.1:${srv.address().port}` })));
}

// Talk to the server over stdio exactly like Claude Code does.
function client(env) {
  const child = spawn(process.execPath, [MCP], { env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'inherit'] });
  let buf = '';
  const waiting = new Map();
  child.stdout.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const msg = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      waiting.get(msg.id)?.(msg);
    }
  });
  let n = 0;
  const rpc = (method, params) => new Promise((r) => {
    const id = ++n;
    waiting.set(id, r);
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result.content[0].text;
  return { rpc, call, close: () => child.kill() };
}

const base = () => ({ IRIT_TG_CONFIG_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'irit-mcp-')), TELEGRAM_BOT_TOKEN: '', IRIT_TG_ALLOWED_USERS: '', IRIT_TG_PROJECTS: '' });

test('handshake and tool list', async () => {
  const c = client(base());
  const init = await c.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.strictEqual(init.result.serverInfo.name, 'irit-telegram');
  const list = await c.rpc('tools/list', {});
  assert.deepStrictEqual(list.result.tools.map((t) => t.name), ['telegram_bot', 'telegram_send']);
  const bad = await c.rpc('nope', {});
  assert.strictEqual(bad.error.code, -32601);
  c.close();
});

test('empty settings (unset plugin options) explain what to fill in', async () => {
  const c = client(base());
  assert.match(await c.call('telegram_bot', { action: 'status' }), /Bot tidak jalan[\s\S]*Belum diisi: Telegram bot token dan Telegram user IDs/);
  assert.match(await c.call('telegram_bot', { action: 'start' }), /Belum diisi/);
  assert.match(await c.call('telegram_send', { text: 'hi' }), /Belum diisi/);
  c.close();
});

test('send goes only to allowed IDs and never echoes the token', async (t) => {
  const tg = await fakeTelegram();
  t.after(() => tg.srv.close());
  const c = client({ ...base(), TELEGRAM_BOT_TOKEN: '555:SECRET', IRIT_TG_ALLOWED_USERS: '42,7', IRIT_TG_API: tg.url });
  t.after(() => c.close());
  const out = await c.call('telegram_send', { text: 'build selesai' });
  assert.match(out, /Terkirim ke 2 akun/);
  const sent = tg.calls.filter((x) => x.method === 'sendMessage').map((x) => x.body.chat_id).sort((a, b) => a - b);
  assert.deepStrictEqual(sent, [7, 42]);
  assert.ok(tg.calls.every((x) => x.url.startsWith('/bot555:SECRET/')));
  c.close();
  tg.srv.close();
});

test('start runs the bot in the background with settings from the environment, stop ends it', async (t) => {
  const tg = await fakeTelegram();
  t.after(() => tg.srv.close());
  const env = { ...base(), TELEGRAM_BOT_TOKEN: '555:SECRET', IRIT_TG_ALLOWED_USERS: '42', IRIT_TG_API: tg.url, IRIT_TG_START_WAIT_MS: '1200' };
  const c = client(env);
  t.after(() => c.close());
  t.after(() => { try { const pid = Number(fs.readFileSync(path.join(env.IRIT_TG_CONFIG_DIR, 'telegram-bot.pid'), 'utf8')); process.kill(pid); } catch {} });
  const start = await c.call('telegram_bot', { action: 'start' });
  assert.match(start, /Bot jalan \(pid \d+\)/);
  assert.ok(!start.includes('SECRET'));
  assert.ok(tg.calls.some((x) => x.method === 'getMe'), 'bot used the token from the plugin settings');
  assert.match(await c.call('telegram_bot', { action: 'start' }), /sudah jalan/);
  assert.match(await c.call('telegram_bot', { action: 'status' }), /Bot jalan/);
  assert.match(await c.call('telegram_bot', { action: 'stop' }), /dihentikan/);
  await new Promise((r) => setTimeout(r, 300));
  assert.match(await c.call('telegram_bot', { action: 'status' }), /Bot tidak jalan/);
  c.close();
  tg.srv.close();
});
