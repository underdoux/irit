# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [Unreleased]

### Fixed
- Bot Telegram dan `agent_ask` di Windows: Claude Code dijalankan tanpa `shell: true`, jadi peringatan DEP0190 hilang dan `IRIT_TG_ALLOWED_TOOLS` yang berisi spasi tidak lagi pecah. `/stop` dan batas waktu sekarang mematikan seluruh pohon proses dengan `taskkill /T /F`, jadi `claude.exe` tidak tertinggal jalan.

## [0.3.0] - 2026-12-17

### Added
- Skill `irit-hunt`: berburu bug dengan tiga agent terpisah. `irit-hunter` mencatat semua dugaan, `irit-skeptic` mencoba menyanggah, `irit-referee` membaca kode dan memutuskan. Hanya bug terverifikasi yang dilaporkan; perbaikan hanya untuk yang kamu pilih, satu per satu dengan tes. Ide dari bug-hunt (MIT) dan bug-hunter (MIT).
- `irit-fix` langkah 6, echo scan: setelah perbaikan, cari bug yang sama di tempat lain dan beri label BUG, WATCH, OK, REVIEW. Ide dari bug-echo (Apache-2.0).
- `irit-fix`: `git bisect run` untuk regresi.

### Changed
- `irit-review`, `irit-reviewer` dan `irit-debugger` sekarang memeriksa error yang ditelan diam-diam. Ide dari silent-failure-hunter (Apache-2.0).
- `irit-audit` dan `irit-team` memakai `/irit-hunt` untuk bagian yang paling berisiko.
- Workflow memakai `actions/checkout@v7` dan `actions/setup-node@v7` (menggantikan PR Dependabot #1), setiap job punya batas waktu, dan rilis menyertakan `SHA256SUMS`. Rilis yang dibuat dari halaman GitHub juga didukung.
- README: badge CI, rilis, versi, lisensi, Node, jumlah skill dan agent, Dependabot, biaya token. `npm run check` memastikan badge versi sama dengan versi plugin.
- Dokumen diperbarui ke 0.3.0 (SECURITY, CONTRIBUTING, ARCHITECTURE, README).

## [0.2.0] - 2026-12-16

### Added
- Knowledge base desain `kb/` dan skrip `scripts/kb.js` (`list`, `search`, `show`, `system`). Data dari UI UX Pro Max (MIT): 89 gaya, 194 jenis produk dengan palet dan aturan, 74 pasangan font, 34 pola landing, 141 aturan UX, aturan untuk 23 stack.
- Skill `irit-web`: build website dan web app dari brief sampai cek di browser.
- Skill `irit-android`: aplikasi Android dengan Kotlin, Jetpack Compose dan Material 3.
- Agent `irit-ui-auditor`: audit UI di konteks terpisah, temuan diurutkan dari dampak terbesar.
- Agent coding: `irit-architect` (rancangan), `irit-builder` (satu tiket, tes dulu), `irit-tester` (celah tes), `irit-debugger` (akar masalah), `irit-security` (review keamanan).
- Skill `irit-cli` dengan data CLI-Anything (Apache-2.0) di `kb/cli/`: katalog 103 CLI siap pakai dan metode membuat CLI harness dari source software. `scripts/sync-cli-anything.js` untuk memperbaruinya.
- Skill `irit-team`: membagi pekerjaan besar ke agent supaya konteks utama tetap kecil.
- Bot Telegram `bot/telegram.js` (`npm run telegram`): memberi perintah ke Claude Code dari Telegram, dengan daftar ID yang diizinkan, sesi per proyek, `/stop`, dan tanpa `bypassPermissions`.
- Konektor `irit-telegram` (server MCP `bot/mcp.js`) dengan pengaturan plugin: token bot disimpan di penyimpanan aman Claude Code; tool `telegram_bot` (start, stop, status) dan `telegram_send`.
- Konektor untuk Claude web `bot/mcp-http.js` (`npm run mcp:web`): server MCP HTTP di komputer sendiri dengan path rahasia, tunnel lewat cloudflared, dan tool `agent_ask`.
- Panduan `kb/web.md` dan `kb/android.md`, dicari per bagian.
- Kata kunci bahasa Indonesia untuk pencarian (toko, restoran, klinik, belajar, dan lain-lain).
- CI (Node 18-24, cek konsistensi, `claude plugin validate`, aturan nama branch dan judul PR), workflow rilis dari tag, Dependabot mingguan ke `develop`.
- `scripts/check.js`: memastikan versi, skill, agent, hook, data, dan dokumen konsisten.
- Dokumen: CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, THIRD_PARTY_NOTICES, docs/ARCHITECTURE, docs/SKILLS, docs/INTEGRATIONS, template issue dan PR.

### Changed
- `irit-design` sekarang membuat design system dari data, menyimpannya di `.irit/design.md`, dan mencari aturan sesuai kebutuhan.

### Fixed
- Peta proyek: export CommonJS terbaca, hanya modul lokal yang dihitung sebagai hub, pola per bahasa tidak salah cocok di docstring Python, folder docs dan examples ditaruh paling akhir.

## [0.1.0] - 2026-12-15

### Added
- Rilis pertama: aturan inti hemat token, 14 skill, agent `irit-scout` dan `irit-reviewer`, hook penjaga baca ulang, penjaga perintah berbahaya, memori proyek `.irit/`, `squeeze.js`, `map.js`, `mode.js`.

[Unreleased]: https://github.com/underdoux/irit/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/underdoux/irit/releases/tag/v0.3.0
[0.2.0]: https://github.com/underdoux/irit/tree/38ef641
[0.1.0]: https://github.com/underdoux/irit/tree/72ea7b6
