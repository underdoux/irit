#!/usr/bin/env node
// irit Telegram agent: send a message on Telegram, Claude Code runs it in your project, the answer comes back.
// Zero dependencies (Node >= 18). Docs: docs/TELEGRAM.md
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const MODES = ['default', 'acceptEdits', 'plan'];
const MAX_CHUNK = 4000;
const SESSION_RE = /^[A-Za-z0-9-]{8,64}$/;
const MODEL_RE = /^[A-Za-z0-9._:\[\]-]{1,64}$/;
const TOOLS_RE = /^[A-Za-z0-9_ ,:*().\-\/]{1,500}$/;

function configDir(env) {
  return env.IRIT_TG_CONFIG_DIR || path.join(env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'irit');
}

function parseEnvFile(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    let v = line.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[line.slice(0, i).trim()] = v;
  }
  return out;
}

function loadConfig(env = process.env, cwd = process.cwd()) {
  const dir = configDir(env);
  const file = path.join(dir, 'telegram.env');
  let fromFile = {};
  const warnings = [];
  if (fs.existsSync(file)) {
    fromFile = parseEnvFile(fs.readFileSync(file, 'utf8'));
    if (process.platform !== 'win32' && (fs.statSync(file).mode & 0o077)) {
      warnings.push(`${file} bisa dibaca user lain. Jalankan: chmod 600 "${file}"`);
    }
  }
  const get = (k, d = '') => (env[k] !== undefined && env[k] !== '' ? env[k] : fromFile[k] !== undefined ? fromFile[k] : d);

  const projects = {};
  for (const part of get('IRIT_TG_PROJECTS').split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    const name = part.slice(0, i).trim();
    const p = part.slice(i + 1).trim();
    if (/^[A-Za-z0-9_.-]{1,40}$/.test(name) && p) projects[name] = path.resolve(p.replace(/^~(?=$|[\\/])/, os.homedir()));
  }
  if (!Object.keys(projects).length) projects[path.basename(cwd) || 'default'] = cwd;

  const allowed = new Set(get('IRIT_TG_ALLOWED_USERS').split(/[,\s]+/).filter((x) => /^\d{1,20}$/.test(x)));
  let mode = get('IRIT_TG_PERMISSION_MODE', 'acceptEdits');
  if (!MODES.includes(mode)) {
    warnings.push(`IRIT_TG_PERMISSION_MODE=${mode} tidak diizinkan, pakai acceptEdits.`);
    mode = 'acceptEdits';
  }
  const model = get('IRIT_TG_MODEL');
  const tools = get('IRIT_TG_ALLOWED_TOOLS');
  if (model && !MODEL_RE.test(model)) throw new Error('IRIT_TG_MODEL tidak valid');
  if (tools && !TOOLS_RE.test(tools)) throw new Error('IRIT_TG_ALLOWED_TOOLS tidak valid');
  const def = get('IRIT_TG_DEFAULT_PROJECT');

  return {
    token: get('TELEGRAM_BOT_TOKEN'),
    api: get('IRIT_TG_API', 'https://api.telegram.org').replace(/\/+$/, ''),
    allowed,
    projects,
    defaultProject: projects[def] ? def : Object.keys(projects)[0],
    mode,
    model,
    tools,
    timeoutMs: Math.max(1, Number(get('IRIT_TG_TIMEOUT_MIN', '30')) || 30) * 60000,
    claudeBin: get('CLAUDE_BIN', 'claude'),
    stateFile: path.join(configDir(env), 'telegram-state.json'),
    warnings,
  };
}

function chunk(text, size = MAX_CHUNK) {
  const out = [];
  let rest = String(text || '');
  while (rest.length > size) {
    let cut = rest.lastIndexOf('\n', size);
    if (cut < size / 2) cut = size;
    out.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\n/, '');
  }
  if (rest.length || !out.length) out.push(rest || '(kosong)');
  return out;
}

function makeApi(cfg) {
  return async function api(method, params = {}) {
    const res = await fetch(`${cfg.api}/bot${cfg.token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) throw new Error(`Telegram ${method}: ${data.description || res.status}`);
    return data.result;
  };
}

// Find a command on Windows the way cmd.exe does: PATH folders in order, PATHEXT extensions in order.
function findOnWindows(bin, env, exists) {
  const w = path.win32;
  const exts = (env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean);
  const names = w.extname(bin) ? [bin] : exts.map((e) => bin + e.toLowerCase());
  const dirs = /[\\/]/.test(bin) ? [''] : (env.PATH || env.Path || '').split(';').map((d) => d.trim().replace(/^"|"$/g, '')).filter(Boolean);
  for (const d of dirs) for (const n of names) {
    const f = d ? w.join(d, n) : n;
    if (exists(f)) return f;
  }
  return null;
}

// How to start Claude Code without a shell. On Windows, claude.exe runs directly; npm's claude.cmd
// needs cmd.exe, so each argument is quoted (they are already limited by MODE/MODEL/TOOLS/SESSION rules).
function claudeCommand(bin, args, { platform = process.platform, env = process.env, exists = fs.existsSync } = {}) {
  if (platform !== 'win32') return { file: bin, args, options: {} };
  const file = findOnWindows(bin, env, exists) || bin;
  const ext = path.win32.extname(file).toLowerCase();
  if (['.js', '.mjs', '.cjs'].includes(ext)) return { file: process.execPath, args: [file, ...args], options: {} };
  if (ext !== '.cmd' && ext !== '.bat') return { file, args, options: {} };
  const all = [file, ...args];
  if (all.some((a) => /["%\r\n]/.test(a))) throw new Error('Argumen untuk claude.cmd tidak aman (mengandung " atau %).');
  const line = all.map((a) => `"${a}"`).join(' ');
  return { file: env.ComSpec || env.COMSPEC || 'cmd.exe', args: ['/d', '/s', '/c', `"${line}"`], options: { windowsVerbatimArguments: true } };
}

// Stop a job. On Windows, kill the whole tree, so tools that Claude Code started stop too.
function stopProcess(child, { platform = process.platform, run = spawn } = {}) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  if (platform === 'win32' && child.pid) {
    run('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }).on('error', () => child.kill());
  } else {
    child.kill('SIGTERM');
  }
}

function runClaude(cfg, { prompt, cwd, mode, session }, onChild) {
  const args = ['-p', '--output-format', 'json', '--permission-mode', mode];
  if (cfg.model) args.push('--model', cfg.model);
  if (cfg.tools) args.push('--allowedTools', cfg.tools);
  if (session && SESSION_RE.test(session)) args.push('--resume', session);
  return new Promise((resolve) => {
    let cmd;
    try {
      cmd = claudeCommand(cfg.claudeBin, args);
    } catch (e) {
      return resolve({ ok: false, text: e.message });
    }
    // The prompt goes through stdin, never the command line, so it cannot be read as flags or shell syntax.
    const child = spawn(cmd.file, cmd.args, { cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, ...cmd.options });
    let stopped = false;
    const stop = () => {
      stopped = true;
      stopProcess(child);
    };
    onChild({ stop });
    let out = '';
    let err = '';
    const timer = setTimeout(stop, cfg.timeoutMs);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ ok: false, text: `Claude Code tidak bisa dijalankan (${e.code || e.message}). Cek CLAUDE_BIN.` });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      let j = null;
      try {
        j = JSON.parse(out.trim().split('\n').pop());
      } catch {}
      if (j && typeof j === 'object') {
        return resolve({
          ok: !j.is_error,
          text: j.result || (j.is_error ? `Gagal: ${j.subtype || 'error'}` : '(tidak ada jawaban)'),
          session: typeof j.session_id === 'string' && SESSION_RE.test(j.session_id) ? j.session_id : null,
          turns: j.num_turns,
          cost: j.total_cost_usd,
        });
      }
      if (signal || stopped) return resolve({ ok: false, text: 'Dihentikan.' });
      resolve({ ok: false, text: `Claude Code keluar dengan kode ${code}.\n${(err || out).trim().slice(-1500)}` });
    });
    child.stdin.end(prompt);
  });
}

function createBot(cfg, { api = makeApi(cfg), log = console.log, run = runClaude } = {}) {
  let state = { project: cfg.defaultProject, mode: cfg.mode, sessions: {} };
  try {
    const saved = JSON.parse(fs.readFileSync(cfg.stateFile, 'utf8'));
    if (cfg.projects[saved.project]) state.project = saved.project;
    if (MODES.includes(saved.mode)) state.mode = saved.mode;
    if (saved.sessions && typeof saved.sessions === 'object') state.sessions = saved.sessions;
  } catch {}
  const save = () => {
    fs.mkdirSync(path.dirname(cfg.stateFile), { recursive: true });
    fs.writeFileSync(cfg.stateFile, JSON.stringify(state, null, 2), { mode: 0o600 });
  };
  let job = null;

  const send = async (chatId, text) => {
    for (const part of chunk(text)) await api('sendMessage', { chat_id: chatId, text: part, disable_web_page_preview: true });
  };

  const HELP = [
    'irit agent. Tulis perintah biasa, Claude Code mengerjakannya di proyek aktif.',
    '/status  proyek, mode, sesi',
    '/projects  daftar proyek',
    '/use <nama>  pindah proyek',
    '/new  mulai percakapan baru',
    '/mode <default|acceptEdits|plan>',
    '/stop  hentikan pekerjaan yang sedang jalan',
    'Skill irit juga bisa, misalnya: /irit-plan tambah login Google',
  ].join('\n');

  async function command(chatId, cmd, arg) {
    switch (cmd) {
      case '/start':
      case '/help':
        return send(chatId, HELP);
      case '/status': {
        const s = state.sessions[state.project];
        return send(chatId, [
          `Proyek: ${state.project} (${cfg.projects[state.project]})`,
          `Mode: ${state.mode}`,
          `Sesi: ${s ? s.slice(0, 8) : 'baru'}`,
          `Pekerjaan: ${job ? 'sedang jalan' : 'tidak ada'}`,
        ].join('\n'));
      }
      case '/projects':
        return send(chatId, Object.entries(cfg.projects).map(([n, p]) => `${n === state.project ? '•' : ' '} ${n}: ${p}`).join('\n'));
      case '/use':
        if (!cfg.projects[arg]) return send(chatId, `Proyek "${arg}" tidak ada. Lihat /projects.`);
        if (job) return send(chatId, 'Tunggu pekerjaan selesai atau /stop dulu.');
        state.project = arg;
        save();
        return send(chatId, `Proyek aktif: ${arg}`);
      case '/new':
        delete state.sessions[state.project];
        save();
        return send(chatId, 'Percakapan baru dimulai.');
      case '/mode':
        if (!MODES.includes(arg)) return send(chatId, `Mode yang boleh: ${MODES.join(', ')}. bypassPermissions sengaja tidak tersedia.`);
        state.mode = arg;
        save();
        return send(chatId, `Mode: ${arg}`);
      case '/stop':
        if (!job) return send(chatId, 'Tidak ada pekerjaan yang jalan.');
        job.stop && job.stop();
        return send(chatId, 'Menghentikan...');
      default:
        return null;
    }
  }

  async function prompt(chatId, text) {
    if (job) return send(chatId, 'Masih mengerjakan perintah sebelumnya. Tunggu, atau /stop.');
    const project = state.project;
    job = { stop: null };
    await api('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});
    const typing = setInterval(() => api('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {}), 4500);
    try {
      const r = await run(cfg, { prompt: text, cwd: cfg.projects[project], mode: state.mode, session: state.sessions[project] }, (h) => (job.stop = h.stop));
      if (r.session) {
        state.sessions[project] = r.session;
        save();
      }
      const foot = r.turns != null ? `\n\n[${project} · ${r.turns} langkah${typeof r.cost === 'number' ? ` · $${r.cost.toFixed(3)}` : ''}]` : '';
      await send(chatId, r.text + foot);
    } finally {
      clearInterval(typing);
      job = null;
    }
  }

  async function handleUpdate(u) {
    const m = u.message;
    if (!m || typeof m.text !== 'string' || !m.from) return;
    const uid = String(m.from.id);
    if (!cfg.allowed.size) {
      // Setup mode: only tell people their own ID, run nothing.
      log(`[irit] pesan dari user ${uid}. Isi IRIT_TG_ALLOWED_USERS=${uid} lalu jalankan ulang.`);
      return send(m.chat.id, `ID Telegram kamu: ${uid}\nIsi IRIT_TG_ALLOWED_USERS=${uid} di telegram.env, lalu jalankan ulang bot.`);
    }
    if (!cfg.allowed.has(uid) || m.chat.type !== 'private') {
      log(`[irit] abaikan pesan dari user ${uid} (chat ${m.chat.type}).`);
      return;
    }
    const t = m.text.trim();
    const c = t.match(/^(\/[a-z]+)(?:@\w+)?(?:\s+([\s\S]*))?$/);
    if (c) {
      const done = await command(m.chat.id, c[1], (c[2] || '').trim());
      if (done !== null) return;
    }
    return prompt(m.chat.id, t);
  }

  return { handleUpdate, get state() { return state; }, get busy() { return !!job; } };
}

async function main() {
  const cfg = loadConfig();
  for (const w of cfg.warnings) console.warn(`[irit] ${w}`);
  if (!cfg.token) {
    console.error(`[irit] TELEGRAM_BOT_TOKEN belum diisi. Taruh di ${path.join(configDir(process.env), 'telegram.env')} (lihat docs/TELEGRAM.md).`);
    process.exit(1);
  }
  const api = makeApi(cfg);
  const me = await api('getMe');
  const bot = createBot(cfg, { api });
  console.log(`[irit] @${me.username} siap. Proyek: ${Object.keys(cfg.projects).join(', ')}. Mode: ${bot.state.mode}.`);
  if (!cfg.allowed.size) console.log('[irit] Mode setup: kirim pesan apa saja ke bot untuk melihat ID kamu.');
  let offset = 0;
  let stopping = false;
  process.on('SIGINT', () => { stopping = true; process.exit(0); });
  while (!stopping) {
    try {
      const updates = await api('getUpdates', { offset, timeout: 30, allowed_updates: ['message'] });
      for (const u of updates) {
        offset = u.update_id + 1;
        bot.handleUpdate(u).catch((e) => console.error('[irit]', e.message));
      }
    } catch (e) {
      console.error('[irit]', e.message.replace(cfg.token, '<token>'));
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

module.exports = { loadConfig, parseEnvFile, chunk, createBot, runClaude, claudeCommand, stopProcess, makeApi, MODES };
if (require.main === module) main().catch((e) => { console.error('[irit]', e.message); process.exit(1); });
