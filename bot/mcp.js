#!/usr/bin/env node
// irit-telegram connector: a tiny stdio MCP server bundled with the irit plugin.
// The bot token and allowed IDs come from the plugin's settings (userConfig), which Claude Code
// passes in as environment variables; the token is stored in Claude Code's secure storage, not a file.
// Tools: telegram_bot (start | stop | status the bot/telegram.js agent) and telegram_send (message you).
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { spawn } = require('child_process');
const { loadConfig, makeApi, chunk } = require('./telegram.js');

const VERSION = require('../package.json').version;
const BOT = path.join(__dirname, 'telegram.js');

function paths(env = process.env) {
  const dir = env.IRIT_TG_CONFIG_DIR || path.join(env.XDG_CONFIG_HOME || path.join(require('os').homedir(), '.config'), 'irit');
  return { dir, pid: path.join(dir, 'telegram-bot.pid'), log: path.join(dir, 'telegram-bot.log') };
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

function runningPid(env) {
  const p = paths(env);
  const pid = Number(fs.existsSync(p.pid) ? fs.readFileSync(p.pid, 'utf8').trim() : 0);
  return pid && alive(pid) ? pid : 0;
}

function tail(file, n = 8, token = '') {
  if (!fs.existsSync(file)) return '';
  let t = fs.readFileSync(file, 'utf8').trim().split('\n').slice(-n).join('\n');
  if (token) t = t.split(token).join('<token>');
  return t;
}

function setupHint(cfg) {
  const miss = [];
  if (!cfg.token) miss.push('Telegram bot token');
  if (!cfg.allowed.size) miss.push('Telegram user IDs');
  return miss.length
    ? `Belum diisi: ${miss.join(' dan ')}. Isi di Claude Code: /plugin, pilih irit, Configure (atau: claude plugin configure irit@irit-local). Belum tahu ID? Jalankan bot dengan token saja, kirim pesan ke bot, dan bot membalas ID-mu.`
    : '';
}

const TOOLS = [
  {
    name: 'telegram_bot',
    description: 'Start, stop, or check the irit Telegram agent bot that lets the user command Claude Code from Telegram. The bot keeps running in the background after this session ends.',
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['start', 'stop', 'status'] } }, required: ['action'] },
  },
  {
    name: 'telegram_send',
    description: "Send a short message to the user's own Telegram (the allowed IDs in irit's settings), e.g. to report that a long task finished. Never send secrets.",
    inputSchema: { type: 'object', properties: { text: { type: 'string', maxLength: 4000 } }, required: ['text'] },
  },
];

async function callTool(name, args, env = process.env) {
  const cfg = loadConfig(env, env.CLAUDE_PROJECT_DIR || process.cwd());
  const p = paths(env);
  if (name === 'telegram_bot') {
    const pid = runningPid(env);
    if (args.action === 'status') {
      const hint = setupHint(cfg);
      return [pid ? `Bot jalan (pid ${pid}).` : 'Bot tidak jalan.', hint, tail(p.log, 8, cfg.token) && `Log terakhir:\n${tail(p.log, 8, cfg.token)}`].filter(Boolean).join('\n');
    }
    if (args.action === 'stop') {
      if (!pid) return 'Bot tidak jalan.';
      try { process.kill(pid, 'SIGTERM'); } catch {}
      fs.rmSync(p.pid, { force: true });
      return `Bot dihentikan (pid ${pid}).`;
    }
    if (args.action === 'start') {
      if (pid) return `Bot sudah jalan (pid ${pid}).`;
      if (!cfg.token) return setupHint(cfg);
      fs.mkdirSync(p.dir, { recursive: true });
      const out = fs.openSync(p.log, 'a', 0o600);
      // Token and settings go through the environment, never the command line.
      const child = spawn(process.execPath, [BOT], {
        cwd: env.CLAUDE_PROJECT_DIR || process.cwd(),
        env: { ...env },
        detached: true,
        stdio: ['ignore', out, out],
        windowsHide: true,
      });
      child.unref();
      fs.writeFileSync(p.pid, String(child.pid), { mode: 0o600 });
      await new Promise((r) => setTimeout(r, Number(env.IRIT_TG_START_WAIT_MS || 2500)));
      const ok = alive(child.pid);
      if (!ok) fs.rmSync(p.pid, { force: true });
      const log = tail(p.log, 5, cfg.token);
      return [ok ? `Bot jalan (pid ${child.pid}).` : 'Bot gagal jalan.', setupHint(cfg), log && `Log:\n${log}`].filter(Boolean).join('\n');
    }
    throw new Error('action harus start, stop, atau status');
  }
  if (name === 'telegram_send') {
    const hint = setupHint(cfg);
    if (hint) return hint;
    const api = makeApi(cfg);
    for (const id of cfg.allowed) for (const part of chunk(String(args.text || ''))) await api('sendMessage', { chat_id: Number(id), text: part, disable_web_page_preview: true });
    return `Terkirim ke ${cfg.allowed.size} akun.`;
  }
  throw new Error('tool tidak dikenal: ' + name);
}

async function handle(msg, env) {
  const { id, method, params = {} } = msg;
  if (method === 'initialize') {
    return { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'irit-telegram', version: VERSION } };
  }
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'ping') return {};
  if (method === 'tools/call') {
    try {
      const text = await callTool(params.name, params.arguments || {}, env);
      return { content: [{ type: 'text', text }] };
    } catch (e) {
      const cfgToken = env.TELEGRAM_BOT_TOKEN || '';
      const m = cfgToken ? String(e.message).split(cfgToken).join('<token>') : String(e.message);
      return { content: [{ type: 'text', text: m }], isError: true };
    }
  }
  if (id === undefined) return undefined; // notification
  const err = new Error('Method not found: ' + method);
  err.code = -32601;
  throw err;
}

function serve(input = process.stdin, output = process.stdout, env = process.env) {
  const rl = readline.createInterface({ input });
  rl.on('line', async (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    try {
      const result = await handle(msg, env);
      if (msg.id !== undefined && result !== undefined) output.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n');
    } catch (e) {
      if (msg.id !== undefined) output.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: e.code || -32603, message: e.message } }) + '\n');
    }
  });
  return rl;
}

module.exports = { handle, callTool, TOOLS, serve };
if (require.main === module) serve();
