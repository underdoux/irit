# irit

[![CI](https://github.com/underdoux/irit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/underdoux/irit/actions/workflows/ci.yml)
[![Release](https://github.com/underdoux/irit/actions/workflows/release.yml/badge.svg)](https://github.com/underdoux/irit/actions/workflows/release.yml)
[![versi](https://img.shields.io/badge/versi-0.3.0-blue)](CHANGELOG.md)
[![lisensi](https://img.shields.io/badge/lisensi-MIT-green)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-d97757)](https://docs.claude.com/en/docs/claude-code/plugins)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?logo=node.js&logoColor=white)](package.json)
[![skill](https://img.shields.io/badge/skill-19-6f42c1)](docs/SKILLS.md)
[![agent](https://img.shields.io/badge/agent-11-6f42c1)](docs/SKILLS.md#agent)
[![Dependabot](https://img.shields.io/badge/Dependabot-aktif-025e8c?logo=dependabot)](.github/dependabot.yml)
[![token](https://img.shields.io/badge/biaya%20tetap-~1.700%20tok%2Fsesi-orange)](BENCHMARK.md)

Satu plugin Claude Code untuk coding dan desain yang hemat token. Isinya gabungan ide dari 32 plugin dan skill populer (lihat [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)), ditulis ulang supaya ringkas: aturan inti pendek yang selalu aktif, skill yang baru dimuat saat dipakai, pengetahuan desain yang dicari bukan dimuat, dan hook yang mencegah kerja berulang.

## Yang selalu aktif (sekitar 1.700 token per sesi)

- **Aturan inti** lewat hook SessionStart: jawaban duluan, tanpa basa-basi, langkah bernomor, perubahan sekecil mungkin, cari akar masalah, tidak mengklaim selesai tanpa bukti.
- **Penjaga baca ulang**: menolak sekali pembacaan ulang file yang belum berubah di sesi yang sama.
- **Penjaga perintah berbahaya**: minta konfirmasi sebelum `rm -rf /`, `git push --force`, `git reset --hard`, `DROP TABLE`, `curl | sh` dan sejenisnya, dan sebelum menulis teks yang mirip kunci rahasia.
- **Memori proyek** (kalau folder `.irit/` ada): `notes.md` (perintah build/test, konvensi), `map.md` (peta fungsi dan file yang paling banyak di-import), `last-session.md` (branch, file yang diubah, catatan serah terima), `design.md` (design system proyek).

## Skill (dimuat hanya saat dipakai)

| Skill | Untuk |
|---|---|
| `/irit` | Ganti level: `lite`, `full`, `ultra`, `off` |
| `/irit-spec` | Ide mentah jadi spesifikasi singkat, ditanya satu per satu |
| `/irit-plan` | Spesifikasi jadi tiket kecil berurutan |
| `/irit-build` | Kerjakan fitur atau tiket: tes dulu, verifikasi, berhenti |
| `/irit-fix` | Bug, tes gagal, regresi, temuan QA, lalu cari bug yang sama di tempat lain |
| `/irit-hunt` | Cari bug yang belum ketahuan: pemburu, penyanggah dan wasit, hanya bug terverifikasi yang dilaporkan |
| `/irit-review` | Review diff: satu baris per temuan, termasuk keamanan |
| `/irit-ship` | Cek lengkap, pesan commit, isi PR |
| `/irit-audit` | Audit seluruh repo, 10 temuan teratas |
| `/irit-memory` | Siapkan `.irit/`, tulis serah terima, cari pekerjaan lama |
| `/irit-cli` | CLI-Anything: cari CLI siap pakai untuk software (GIMP, Blender, LibreOffice, OBS, dan 100 lainnya) atau buat CLI baru dari source supaya bisa dikendalikan agent |
| `/irit-team` | Bagi pekerjaan besar ke agent coding supaya konteks utama tetap kecil |
| `/irit-design` | Design system dari brief, kritik UI, anti tampilan generik |
| `/irit-web` | Website dan web app: brief, build, aksesibilitas, performa, cek di browser |
| `/irit-android` | Aplikasi Android: Kotlin, Jetpack Compose, Material 3 |
| `/irit-diagram` | Diagram arsitektur, alur, sequence, ERD (Mermaid atau HTML) |
| `/irit-reverse` | Pelajari cara kerja app milikmu atau open source |
| `/irit-research` | Riset teknis dengan sumber |
| `/irit-jobs` | Cocokkan lowongan dengan CV |

Agent coding (masing-masing di konteks terpisah, hanya laporan ringkasnya yang kembali):

| Agent | Tugas |
|---|---|
| `irit-scout` | Cari kode: "di mana X, siapa yang memanggil Y" (model Haiku yang murah) |
| `irit-architect` | Rancang perubahan besar sebelum menulis kode |
| `irit-builder` | Kerjakan satu tiket kecil, tes dulu, dengan bukti |
| `irit-tester` | Cari dan tutup celah tes |
| `irit-debugger` | Cari akar masalah dengan bukti |
| `irit-reviewer` | Review kode kedua |
| `irit-security` | Review keamanan |
| `irit-ui-auditor` | Audit UI dari screenshot dan kode |
| `irit-hunter`, `irit-skeptic`, `irit-referee` | Tiga tahap `/irit-hunt`: catat semua dugaan bug, coba sanggah, lalu putuskan dengan membaca kode |

Penjelasan lengkap dan contoh: [docs/SKILLS.md](docs/SKILLS.md).

## Knowledge base desain

`scripts/kb.js` mencari 89 gaya visual, 194 jenis produk lengkap dengan palet dan aturannya, 74 pasangan font, 34 pola landing page, 141 aturan UX, aturan untuk 23 stack (React, Next.js, Vue, Svelte, Tailwind, shadcn, Jetpack Compose, Flutter, SwiftUI, dan lain-lain), serta panduan web dan Android. Hanya baris yang cocok yang masuk ke konteks.

```
node scripts/kb.js system "aplikasi kasir kopi" --stack jetpack-compose
node scripts/kb.js search "form error" --in ux-guidelines --n 3
```

Kata kunci bahasa Indonesia juga dikenali (toko, restoran, klinik, belajar, dan lain-lain). Detail: [kb/README.md](kb/README.md).

## CLI-Anything

`/irit-cli` membawa metode dan katalog [CLI-Anything](https://github.com/HKUDS/CLI-Anything): cari CLI siap pakai untuk 103 software, atau buat CLI baru dari source software dengan tes lengkap supaya agent bisa mengendalikannya. Data ada di `kb/cli/` dan dicari dengan `kb.js`, jadi tidak memakan konteks.

```
node scripts/kb.js search "edit video" --in cli:catalog --n 3
```

## Skrip

| Skrip | Fungsi |
|---|---|
| `scripts/squeeze.js -- <perintah>` | Meringkas log panjang: simpan error, buang pengulangan, log lengkap tetap disimpan |
| `scripts/map.js` | Peta proyek di `.irit/map.md` |
| `scripts/kb.js` | Knowledge base desain |
| `scripts/mode.js <level>` | Simpan level irit |
| `bot/telegram.js` | Bot Telegram (`npm run telegram`) |

## Bot Telegram

Agent kamu di Telegram: kirim perintah dari HP, Claude Code mengerjakannya di proyek di komputermu, jawabannya dibalas ke chat. Hanya ID Telegram yang kamu izinkan yang dilayani. Bot bisa diajak ngobrol dan ingat percakapan per proyek. Token dan ID diisi di konektor `irit-telegram` (`/plugin`, pilih irit, Configure), lalu minta Claude "nyalakan bot telegram". Bisa juga dijalankan sendiri dengan `npm run telegram`. Untuk Claude web, `npm run mcp:web` membuat link konektor (custom connector di claude.ai) dari komputermu, termasuk tool `agent_ask` untuk menyuruh agent-mu dari Claude web. Cara pasang dan keamanannya ada di [docs/TELEGRAM.md](docs/TELEGRAM.md).

## Pasang

Butuh Node.js 18 ke atas. Selama repo masih private, akun GitHub di komputermu harus punya akses ke repo ini.

```
claude plugin marketplace add underdoux/irit
claude plugin install irit@irit-local
```

Atau dari salinan lokal:

```
git clone https://github.com/underdoux/irit.git
claude plugin marketplace add ./irit
claude plugin install irit@irit-local
```

Coba sekali tanpa memasang: `claude --plugin-dir ./irit`.

Nonaktifkan plugin yang sudah digabung supaya aturannya tidak dobel, misalnya `claude plugin disable caveman`. Integrasi opsional seperti Playwright MCP ada di [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).

## Mulai di proyek

1. Jalankan `/irit-memory init` sekali di repo.
2. Kerja seperti biasa. Fitur besar: `/irit-spec` lalu `/irit-plan` lalu `/irit-build`. Bug: `/irit-fix`. Cari bug: `/irit-hunt`. UI: `/irit-design`, lalu `/irit-web` atau `/irit-android`. Sebelum merge: `/irit-ship`.

## Pengembangan

| Perintah | Fungsi |
|---|---|
| `npm test` | Semua tes (`node:test`, tanpa dependensi) |
| `npm run check` | Cek konsistensi versi, skill, agent, hook, data, dan dokumen |
| `npm run validate` | Keduanya, jalankan sebelum PR |

Branch: `main` stabil dan diberi tag rilis, `develop` untuk pekerjaan baru, branch kerja `feat/…`, `fix/…`, `docs/…`. Cara kerja, aturan commit, dan cara rilis ada di [CONTRIBUTING.md](CONTRIBUTING.md). Riwayat versi: [CHANGELOG.md](CHANGELOG.md). Biaya token: [BENCHMARK.md](BENCHMARK.md). Arsitektur: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Bot Telegram: [docs/TELEGRAM.md](docs/TELEGRAM.md). Keamanan: [SECURITY.md](SECURITY.md).

## Lisensi

[MIT](LICENSE), hak cipta underdoux. Data di `kb/uiux/` berasal dari UI UX Pro Max dengan lisensi MIT miliknya sendiri ([kb/uiux/LICENSE](kb/uiux/LICENSE)). Data di `kb/cli/` berasal dari CLI-Anything dengan lisensi Apache-2.0 ([kb/cli/LICENSE](kb/cli/LICENSE)). Semua sumber dan lisensinya: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) dan [NOTICE](NOTICE).
