# Arsitektur

irit menghemat token dengan tiga cara: aturan inti yang pendek, pengetahuan yang dicari bukan dimuat, dan hook yang mencegah kerja berulang.

```mermaid
flowchart LR
  subgraph Sesi Claude Code
    SS[SessionStart] -->|aturan inti + .irit/notes, map, last-session| CTX[Konteks]
    SK[Skill dipanggil] -->|SKILL.md pendek| CTX
    SK -->|node scripts/kb.js| KB[(kb/: tabel + panduan)]
    KB -->|beberapa baris yang cocok| CTX
    PRE[PreToolUse] -->|tolak baca ulang, tanya sebelum perintah berbahaya| TOOL[Tool]
    TOOL --> POST[PostToolUse: catat file yang diubah]
    END[PreCompact / SessionEnd] -->|.irit/last-session.md| MEM[(.irit/)]
  end
```

## Bagian

| Path | Fungsi |
|---|---|
| `.claude-plugin/` | Manifest plugin dan marketplace |
| `hooks/hooks.json` | Daftar hook dan skrip yang dijalankan |
| `hooks/lib.js` | Level (off, lite, full, ultra), teks aturan, baca mode, path state |
| `hooks/session-start.js` | Menyuntikkan aturan, catatan proyek, peta, sesi terakhir |
| `hooks/subagent-start.js` | Satu baris aturan untuk subagent |
| `hooks/read-guard.js` | Menolak sekali pembacaan ulang file yang belum berubah |
| `hooks/guard.js` | Minta konfirmasi untuk perintah berbahaya dan teks mirip kunci rahasia |
| `hooks/track.js` | Mencatat file yang diubah; menulis `.irit/last-session.md` |
| `scripts/map.js` | Peta proyek: definisi per file dan modul yang paling banyak di-import, di-cache sesuai status git |
| `scripts/squeeze.js` | Meringkas output perintah panjang; log lengkap tetap disimpan |
| `scripts/mode.js` | Menyimpan level untuk pengguna atau proyek |
| `scripts/kb.js` | Mencari knowledge base desain dan membuat design system |
| `scripts/sync-cli-anything.js` | Alat maintainer: memperbarui `kb/cli/` dari clone CLI-Anything |
| `scripts/check.js` | Cek konsistensi repo untuk CI dan rilis |
| `bot/mcp.js` | Konektor `irit-telegram`: server MCP yang membaca pengaturan plugin dan menyalakan, menghentikan, atau memeriksa bot |
| `bot/mcp-http.js` | Konektor yang sama lewat HTTP untuk Claude web, plus tool `agent_ask` |
| `bot/telegram.js` | Bot Telegram yang menjalankan `claude -p` di proyek (lihat [TELEGRAM.md](TELEGRAM.md)) |
| `skills/*/SKILL.md` | Instruksi per pekerjaan, dimuat hanya saat dipakai |
| `agents/*.md` | Subagent dengan konteks terpisah: scout, architect, builder, tester, debugger, reviewer, security, ui-auditor, dan tiga tahap `/irit-hunt` (hunter, skeptic, referee) |
| `kb/` | Data desain dan CLI-Anything (lihat `kb/README.md`) |
| `tests/` | Tes `node:test` tanpa dependensi |

## Data di proyek pengguna

Semua di folder `.irit/` milik proyek, dibuat oleh `/irit-memory init`:

| File | Ditulis oleh | Dibaca oleh |
|---|---|---|
| `notes.md` | Claude, saat menemukan fakta proyek | SessionStart (maks 1.500 karakter) |
| `map.md`, `map.key` | `scripts/map.js` | SessionStart (maks 1.800 karakter) |
| `last-session.md` | `hooks/track.js` saat compact atau sesi selesai | SessionStart (maks 1.000 karakter) |
| `design.md` | `kb.js system --save` | Skill desain dan `irit-ui-auditor` |
| `mode` | `scripts/mode.js --project` | Semua hook |

## Prinsip

- Yang selalu aktif harus kecil. Setiap token di SessionStart dibayar di setiap sesi.
- Pengetahuan besar tinggal di disk dan dicari. Skill hanya berisi langkah dan perintah.
- Tanpa dependensi npm dan tanpa jaringan saat runtime, supaya jalan di laptop kantor yang terkunci.
