'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../bot/mcp-http.js');

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'irit-web-'));
  const proj = path.join(dir, 'proj');
  fs.mkdirSync(proj);
  const env = { IRIT_TG_CONFIG_DIR: dir, IRIT_TG_PROJECTS: `web=${proj}`, TELEGRAM_BOT_TOKEN: '', IRIT_TG_ALLOWED_USERS: '' };
  const runs = [];
  const run = async (cfg, job) => {
    runs.push(job);
    return { ok: true, text: 'jawab: ' + job.prompt, session: 'sess-abcdef12', turns: 1 };
  };
  const { server, route } = createServer(env, { run });
  return new Promise((r) =>
    server.listen(0, '127.0.0.1', () => {
      t.after(() => server.close());
      const base = `http://127.0.0.1:${server.address().port}`;
      const post = (body, p = route) => fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      r({ dir, proj, route, base, post, runs });
    })
  );
}

test('secret path is required and persisted', async (t) => {
  const s = await setup(t);
  assert.match(s.route, /^\/mcp\/[A-Za-z0-9_-]{40,}$/);
  assert.strictEqual(fs.readFileSync(path.join(s.dir, 'mcp-secret'), 'utf8').trim(), s.route.slice(5));
  assert.strictEqual((await s.post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, '/mcp/wrong')).status, 404);
  assert.strictEqual((await s.post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, '/')).status, 404);
  assert.strictEqual((await fetch(s.base + s.route)).status, 405);
});

test('MCP over HTTP: initialize, notification, tools, agent_ask resumes sessions', async (t) => {
  const s = await setup(t);
  const init = await (await s.post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } })).json();
  assert.strictEqual(init.result.serverInfo.name, 'irit-telegram-web');
  assert.strictEqual((await s.post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
  const list = await (await s.post({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).json();
  assert.deepStrictEqual(list.result.tools.map((x) => x.name), ['telegram_bot', 'telegram_send', 'agent_ask']);

  const ask = (args, id) => s.post({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'agent_ask', arguments: args } }).then((r) => r.json());
  const a = await ask({ prompt: 'halo agent' }, 3);
  assert.match(a.result.content[0].text, /^jawab: halo agent/);
  assert.strictEqual(fs.realpathSync(s.runs[0].cwd), fs.realpathSync(s.proj));
  assert.strictEqual(s.runs[0].mode, 'acceptEdits');
  await ask({ prompt: 'lanjut' }, 4);
  assert.strictEqual(s.runs[1].session, 'sess-abcdef12');
  await ask({ prompt: 'baru', new: true }, 5);
  assert.strictEqual(s.runs[2].session, null);
  const bad = await ask({ prompt: 'x', project: 'nope' }, 6);
  assert.ok(bad.result.isError);

  const st = await (await s.post({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'telegram_bot', arguments: { action: 'status' } } })).json();
  assert.match(st.result.content[0].text, /Bot tidak jalan/);
  const parse = await fetch(s.base + s.route, { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'not json' });
  assert.strictEqual(parse.status, 400);
});
