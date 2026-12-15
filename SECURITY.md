# Keamanan

## Melaporkan masalah

Jangan buka issue publik untuk masalah keamanan. Laporkan lewat [GitHub Security Advisories](https://github.com/underdoux/irit/security/advisories/new) di repo ini. Sertakan langkah untuk mengulang dan versi irit yang dipakai. Laporan dibalas secepatnya.

## Versi yang didukung

| Versi | Didukung |
|---|---|
| 0.2.x | Ya |
| < 0.2 | Tidak |

## Yang dilakukan irit

- **Hook berjalan lokal** dengan Node.js dan tidak mengirim apa pun ke internet.
- **Penjaga perintah** (`hooks/guard.js`) meminta konfirmasi sebelum perintah yang merusak (misalnya `rm -rf /`, `git push --force`, `git reset --hard`, `DROP TABLE`, `curl | sh`) dan sebelum menulis teks yang mirip kunci rahasia (AWS, GitHub, OpenAI, Anthropic, Slack, Google). Ini lapisan tambahan, bukan pengganti review: pola yang tidak dikenal tetap bisa lolos.
- **Memori proyek** disimpan di `.irit/` dalam proyekmu. Folder ini tidak pernah di-commit oleh irit; tentukan sendiri apakah mau masuk git.
- **File sementara** (state penjaga baca ulang, log lengkap `squeeze.js`) ada di folder temp sistem.
- **Skill `irit-research` dan `irit-reverse`** hanya memakai sumber publik dan software milikmu atau open source. Tidak ada scraping yang butuh login dan tidak ada pembobolan DRM atau paywall.

## Bot Telegram

`bot/telegram.js` menjalankan Claude Code atas perintah dari Telegram. Pengamannya: hanya ID di `IRIT_TG_ALLOWED_USERS` dan hanya chat pribadi; `bypassPermissions` ditolak; teks pesan masuk lewat stdin, tidak lewat baris perintah; ID sesi, model, dan daftar tool divalidasi; token hanya dibaca dari variabel lingkungan atau `~/.config/irit/telegram.env`, dan bot memperingatkan kalau file itu bisa dibaca user lain. Lewat konektor `irit-telegram`, token disimpan Claude Code sebagai pengaturan rahasia plugin, diteruskan ke bot lewat variabel lingkungan, dan disensor dari log yang ditampilkan; `telegram_send` hanya mengirim ke ID yang diizinkan. Isi jawaban melewati server Telegram.

Konektor web (`bot/mcp-http.js`) hanya mendengarkan di `127.0.0.1`; aksesnya lewat tunnel yang kamu jalankan sendiri. Path-nya berisi rahasia acak 256-bit yang dibandingkan dalam waktu konstan dan disimpan dengan izin `600`. Siapa pun yang memegang link bisa memakai `agent_ask`, jadi perlakukan link seperti kata sandi. Detail: [docs/TELEGRAM.md](docs/TELEGRAM.md).

## Dependensi

irit tidak punya dependensi npm saat runtime. Dependabot memeriksa GitHub Actions dan npm setiap Senin.
