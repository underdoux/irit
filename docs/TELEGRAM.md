# Bot Telegram: agent irit

Kirim perintah dari Telegram, Claude Code mengerjakannya di proyek di komputermu dengan irit, lalu jawabannya dibalas ke chat. Bot ini berjalan di komputermu sendiri, bukan di server.

```mermaid
flowchart LR
  HP[Telegram di HP] -->|pesan| TG[(Server Telegram)]
  TG -->|getUpdates| BOT[bot/telegram.js di komputermu]
  BOT -->|stdin| CC[claude -p di folder proyek]
  CC -->|hasil JSON| BOT -->|sendMessage| TG --> HP
```

## Yang perlu ada

- Node.js 18 ke atas.
- Claude Code terpasang dan sudah login (`claude` bisa dijalankan di terminal).
- irit terpasang di Claude Code, supaya skill `/irit-*` bisa dipanggil dari Telegram.

## Pasang lewat konektor (disarankan)

irit membawa konektor `irit-telegram` (server MCP kecil di `bot/mcp.js`). Token dan ID diisi di pengaturan plugin Claude Code. Token disimpan di penyimpanan aman Claude Code (keychain, atau file kredensial Claude Code di Linux), bukan di repo atau file `.env`.

1. Di Telegram, buka **@BotFather**, kirim `/newbot`, ikuti langkahnya, lalu salin token yang diberikan.
2. Di Claude Code, buka `/plugin`, pilih **irit** di tab Installed, lalu **Configure**. Isi:
   - **Telegram bot token**: token dari langkah 1.
   - **Telegram user IDs**: ID Telegram angkamu. Belum tahu? Kosongkan dulu (lihat langkah 4).
   - **Proyek untuk bot** (opsional): `nama=path;nama=path`.
3. Mulai ulang Claude Code, lalu minta: "nyalakan bot telegram". Claude memanggil tool `telegram_bot` dan bot jalan di latar belakang, tetap jalan walau Claude Code ditutup.
4. Kalau ID masih kosong, kirim pesan ke bot; bot membalas ID-mu. Isi ID itu di Configure, mulai ulang Claude Code, lalu minta "restart bot telegram" (stop lalu start).

Tool konektor:

| Tool | Fungsi |
|---|---|
| `telegram_bot` | `start`, `stop`, atau `status` (status menampilkan log terakhir, token disensor) |
| `telegram_send` | Kirim pesan ke akun Telegram-mu sendiri, misalnya "kabari aku di Telegram kalau tes selesai" |

`telegram_send` hanya bisa mengirim ke ID di pengaturan, tidak ke orang lain. PID dan log bot ada di `~/.config/irit/telegram-bot.pid` dan `telegram-bot.log`.

Kalau tool `telegram_*` tidak muncul, cek `/mcp` di Claude Code: server plugin bisa menunggu sampai semua pengaturannya terisi.

## Pasang tanpa konektor

Kalau tidak memakai Claude Code untuk menyalakannya, bot bisa dijalankan sendiri dengan file konfigurasi:

1. Di Telegram, buka **@BotFather**, kirim `/newbot`, ikuti langkahnya, lalu salin token yang diberikan.
2. Buat file konfigurasi dari contoh, lalu isi `TELEGRAM_BOT_TOKEN` dan `IRIT_TG_PROJECTS`:
   ```
   mkdir -p ~/.config/irit
   cp bot/telegram.env.example ~/.config/irit/telegram.env
   chmod 600 ~/.config/irit/telegram.env
   ```
3. Jalankan bot dari folder repo irit: `npm run telegram`.
4. Kirim pesan apa saja ke bot. Karena `IRIT_TG_ALLOWED_USERS` masih kosong, bot hanya membalas ID Telegram kamu dan tidak menjalankan apa pun.
5. Isi `IRIT_TG_ALLOWED_USERS` dengan ID itu, hentikan bot (Ctrl+C), lalu jalankan lagi.

Supaya bot tetap jalan setelah terminal ditutup, jalankan di `tmux`/`screen`, atau sebagai layanan (`pm2 start bot/telegram.js --name irit-bot`, systemd, atau Task Scheduler di Windows).

## Ngobrol dengan bot

Pesan biasa adalah obrolan: setiap pesan melanjutkan percakapan yang sama di proyek aktif, jadi bot ingat apa yang dibahas sebelumnya. `/new` memulai percakapan baru. Untuk ngobrol tanpa ada file yang diubah, pakai `/mode plan`.

## Perintah

| Pesan | Fungsi |
|---|---|
| teks biasa | Dikerjakan Claude Code di proyek aktif, melanjutkan percakapan sebelumnya |
| `/irit-plan …`, `/irit-fix …`, skill lain | Dikirim apa adanya ke Claude Code |
| `/status` | Proyek, mode, sesi, dan apakah ada pekerjaan yang jalan |
| `/projects` | Daftar proyek dari `IRIT_TG_PROJECTS` |
| `/use <nama>` | Pindah proyek (setiap proyek punya sesinya sendiri) |
| `/new` | Mulai percakapan baru di proyek aktif |
| `/mode <default\|acceptEdits\|plan>` | Ganti izin |
| `/stop` | Hentikan pekerjaan yang sedang jalan |
| `/help` | Bantuan |

Satu pekerjaan berjalan pada satu waktu. Jawaban panjang dipecah per 4.000 karakter dan diberi catatan jumlah langkah dan biaya.

## Konfigurasi

Semua bisa diisi lewat Configure di `/plugin` (konektor, disarankan), di `~/.config/irit/telegram.env`, atau sebagai variabel lingkungan. Urutannya: pengaturan plugin dan variabel lingkungan, lalu file.

| Nama | Wajib | Arti |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Ya | Token dari @BotFather |
| `IRIT_TG_ALLOWED_USERS` | Ya | ID angka yang boleh memberi perintah, dipisah koma |
| `IRIT_TG_PROJECTS` | Tidak | `nama=path;nama=path`. Kosong = folder tempat bot dijalankan |
| `IRIT_TG_DEFAULT_PROJECT` | Tidak | Proyek aktif saat pertama jalan |
| `IRIT_TG_PERMISSION_MODE` | Tidak | `acceptEdits` (bawaan), `default`, atau `plan` |
| `IRIT_TG_ALLOWED_TOOLS` | Tidak | Diteruskan ke `--allowedTools`, misalnya `Bash(npm test:*)` |
| `IRIT_TG_MODEL` | Tidak | Diteruskan ke `--model` |
| `IRIT_TG_TIMEOUT_MIN` | Tidak | Batas waktu satu pekerjaan, bawaan 30 menit |
| `CLAUDE_BIN` | Tidak | Path ke `claude` kalau tidak ada di PATH |
| `IRIT_TG_CONFIG_DIR` | Tidak | Folder konfigurasi, bawaan `~/.config/irit` |

Status (proyek aktif, mode, ID sesi per proyek) disimpan di `~/.config/irit/telegram-state.json`.

## Izin dan keamanan

Bot ini memberi kendali atas komputermu lewat Telegram, jadi:

- **Hanya ID di `IRIT_TG_ALLOWED_USERS` yang dilayani**, dan hanya di chat pribadi. Pesan dari orang lain dan dari grup diabaikan tanpa balasan.
- **Token adalah kunci bot.** Simpan di Configure plugin (penyimpanan aman Claude Code) atau di `telegram.env` dengan izin `600`, jangan di repo atau chat. Bot dijalankan dengan token lewat variabel lingkungan, tidak lewat baris perintah. Kalau bocor, cabut di @BotFather dengan `/revoke`.
- **`bypassPermissions` tidak tersedia.** Dengan `acceptEdits`, Claude Code boleh mengubah file di proyek, tetapi perintah shell yang butuh izin akan ditolak karena tidak ada yang bisa menjawab. Izinkan perintah tertentu dengan `IRIT_TG_ALLOWED_TOOLS` (sesempit mungkin) atau dengan `permissions.allow` di `.claude/settings.json` proyek. Hook `guard.js` irit tetap aktif.
- **Teks dari Telegram dikirim lewat stdin**, tidak pernah lewat baris perintah, jadi tidak bisa dibaca sebagai flag atau perintah shell.
- **Isi jawaban melewati server Telegram.** Jangan minta bot menampilkan rahasia, dan pertimbangkan ini untuk kode kantor.
- Pakai `/mode plan` kalau hanya ingin rencana tanpa perubahan file.

## Alternatif: plugin Telegram resmi

Anthropic punya plugin Telegram resmi (`telegram@claude-plugins-official`, Apache-2.0) yang bekerja sebagai *channel*: pesan Telegram masuk ke sesi Claude Code yang sedang terbuka di terminal. Cocok kalau kamu ingin mengobrol dengan satu sesi interaktif. Bot irit cocok kalau kamu ingin bot yang jalan terus, berpindah proyek, dan tidak butuh sesi terbuka. Cara pasang plugin resmi ada di [README-nya](https://github.com/anthropics/claude-plugins-official/tree/main/external_plugins/telegram).
