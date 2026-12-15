#!/usr/bin/env node
// irit-telegram connector for Claude on the web (claude.ai custom connector).
// Runs on your own computer: a Streamable HTTP MCP server on 127.0.0.1, reachable from the internet
// only through a tunnel (`--tunnel` uses cloudflared). The URL carries a long random secret; treat it
// like a password. Tools: telegram_bot, telegram_send (same as the Claude Code connector) and
// agent_ask, which runs Claude Code with irit in one of your projects and returns the answer.
// Usage: node bot/mcp-http.js [--tunnel] [--port 8787]   Docs: docs/TELEGRAM.md
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { loadConfig, runClaude, MODES } = require('./telegram.js');
const { handle: baseHandle, TOOLS: BASE_TOOLS } = require('./mcp.js');

const MAX_BODY = 1 << 20;
const SESSION_RE = /^[A-Za-z0-9-]{8,64}$/;

function configDir(env) {
  return env.IRIT_TG_CONFIG_DIR || path.join(env.XDG_CONFIG_HOME || path.join(require('os').homedir(), '.config'), 'irit');
}

function secret(env) {
  if (env.IRIT_MCP_SECRET) {
    if (!/^[A-Za-z0-9_-]{32,128}$/.test(env.IRIT_MCP_SECRET)) throw new Error('IRIT_MCP_SECRET harus 32-128 karakter huruf, angka, _ atau -');
    return env.IRIT_MCP_SECRET;
  }
  const file = path.join(configDir(env), 'mcp-secret');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const s = crypto.randomBytes(32).toString('base64url');
  fs.writeFileSync(file, s + '\n', { mode: 0o600 });
  return s;
}

const AGENT_TOOL = {
  name: 'agent_ask',
  description:
    "Ask the user's irit agent: runs Claude Code with the irit plugin in one of the user's projects on their own computer and returns its answer. Continues the previous conversation in that project unless new is true. Can edit files in that project.",
  inputSchema: {
    type: 'object',
    properties: {
      prompt: { type: 'string', description: 'What to ask or do, in the user’s words' },
      project: { type: 'string', description: 'Project name from the bot settings; default is the default project' },
      new: { type: 'boolean', description: 'Start a new conversation instead of continuing' },
    },
    required: ['prompt'],
  },
};

function createServer(env = process.env, { run = runClaude } = {}) {
  const key = secret(env);
  const route = '/mcp/' + key;
  const stateFile = path.join(configDir(env), 'mcp-web-state.json');
  const readState = () => { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch { return { sessions: {} }; } };
  let busy = false;

  async function agentAsk(args) {
    const cfg = loadConfig(env, env.CLAUDE_PROJECT_DIR || process.cwd());
    const name = args.project || cfg.defaultProject;
    if (!cfg.projects[name]) return { text: `Proyek "${name}" tidak ada. Yang ada: ${Object.keys(cfg.projects).join(', ')}`, isError: true };
    if (busy) return { text: 'Agent masih mengerjakan permintaan sebelumnya. Coba lagi sebentar lagi.', isError: true };
    const state = readState();
    const session = args.new ? null : state.sessions[name];
    busy = true;
    try {
      const r = await run(cfg, { prompt: String(args.prompt || ''), cwd: cfg.projects[name], mode: MODES.includes(cfg.mode) ? cfg.mode : 'acceptEdits', session }, () => {});
      if (r.session && SESSION_RE.test(r.session)) {
        state.sessions[name] = r.session;
        fs.mkdirSync(path.dirname(stateFile), { recursive: true });
        fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), { mode: 0o600 });
      }
      return { text: r.text + (r.turns != null ? `\n\n[${name} · ${r.turns} langkah]` : ''), isError: !r.ok };
    } finally {
      busy = false;
    }
  }

  async function handle(msg) {
    if (msg.method === 'tools/list') return { tools: [...BASE_TOOLS, AGENT_TOOL] };
    if (msg.method === 'tools/call' && msg.params && msg.params.name === 'agent_ask') {
      const r = await agentAsk(msg.params.arguments || {});
      return { content: [{ type: 'text', text: r.text }], isError: r.isError || undefined };
    }
    const res = await baseHandle(msg, env);
    if (msg.method === 'initialize') res.serverInfo.name = 'irit-telegram-web';
    return res;
  }

  async function reply(msg) {
    try {
      const result = await handle(msg);
      return msg.id === undefined || result === undefined ? null : { jsonrpc: '2.0', id: msg.id, result };
    } catch (e) {
      return msg.id === undefined ? null : { jsonrpc: '2.0', id: msg.id, error: { code: e.code || -32603, message: e.message } };
    }
  }

  const server = http.createServer((req, res) => {
    const url = (req.url || '').split('?')[0];
    const ok = url.length === route.length && crypto.timingSafeEqual(Buffer.from(url), Buffer.from(route));
    if (!ok) {
      res.writeHead(404).end();
      return;
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { allow: 'POST' }).end();
      return;
    }
    let size = 0;
    const parts = [];
    req.on('data', (d) => {
      size += d.length;
      if (size > MAX_BODY) req.destroy();
      else parts.push(d);
    });
    req.on('end', async () => {
      let body;
      try { body = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch {
        res.writeHead(400, { 'content-type': 'application/json' }).end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
        return;
      }
      const out = Array.isArray(body) ? (await Promise.all(body.map(reply))).filter(Boolean) : await reply(body);
      if (!out || (Array.isArray(out) && !out.length)) {
        res.writeHead(202).end();
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(out));
    });
  });
  return { server, route };
}

function tunnel(port, onUrl) {
  const bin = process.env.CLOUDFLARED_BIN || 'cloudflared';
  const child = spawn(bin, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${port}`], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  let found = false;
  const scan = (d) => {
    const m = !found && String(d).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m) { found = true; onUrl(m[0]); }
  };
  child.stdout.on('data', scan);
  child.stderr.on('data', scan);
  child.on('error', () => console.error('[irit] cloudflared tidak ditemukan. Pasang dulu (lihat docs/TELEGRAM.md), atau pakai tunnel lain ke port ' + port + '.'));
  child.on('exit', (c) => { if (!found) console.error('[irit] cloudflared berhenti (kode ' + c + ').'); });
  return child;
}

function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf('--port');
  const port = Number(i >= 0 ? argv[i + 1] : process.env.IRIT_MCP_PORT || 8787);
  const { server, route } = createServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`[irit] Konektor web jalan di http://127.0.0.1:${port} (hanya bisa diakses dari komputer ini).`);
    if (argv.includes('--tunnel')) {
      const t = tunnel(port, (base) => {
        console.log('\n[irit] Link konektor untuk Claude web (rahasiakan, siapa pun yang punya link ini bisa memakai agent-mu):\n');
        console.log('  ' + base + route + '\n');
        console.log('[irit] Di claude.ai: Settings > Connectors > Add custom connector, tempel link di atas.');
        console.log('[irit] Link berubah setiap kali tunnel dijalankan ulang; rahasia di belakangnya tetap sama.');
      });
      const stop = () => { t.kill(); process.exit(0); };
      process.on('SIGINT', stop);
      process.on('SIGTERM', stop);
    } else {
      console.log(`[irit] Path rahasia: ${route}`);
      console.log('[irit] Untuk link HTTPS publik, jalankan dengan --tunnel (butuh cloudflared) atau arahkan tunnel-mu sendiri ke port ini.');
    }
  });
}

module.exports = { createServer, secret, AGENT_TOOL };
if (require.main === module) main();
