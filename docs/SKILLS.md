# Skill dan agent

Panggil dengan `/nama-skill` atau cukup minta dengan kata-kata biasa; Claude memilih skill dari deskripsinya.

## Alur kerja coding

| Skill | Kapan dipakai | Contoh |
|---|---|---|
| `/irit` | Ganti level ringkas: `lite`, `full`, `ultra`, `off` | `/irit lite` |
| `/irit-spec` | Ide mentah jadi spesifikasi singkat, pertanyaan satu per satu | "aku mau bikin fitur langganan" |
| `/irit-plan` | Spesifikasi jadi tiket kecil berurutan | "pecah spec ini jadi tiket" |
| `/irit-build` | Kerjakan fitur atau tiket: tes dulu, verifikasi, berhenti | "kerjakan tiket 2" |
| `/irit-fix` | Bug, tes gagal, regresi | "login error 500" |
| `/irit-review` | Review diff: satu baris per temuan | "review branch ini" |
| `/irit-ship` | Cek lengkap, pesan commit, isi PR | "ship" |
| `/irit-audit` | Audit seluruh repo, 10 temuan teratas | "audit repo ini" |
| `/irit-memory` | Siapkan `.irit/`, serah terima, cari pekerjaan lama | `/irit-memory init` |
| `/irit-cli` | CLI-Anything: cari CLI siap pakai atau buat harness CLI dari source software | "bikin Blender bisa dikontrol dari terminal" |
| `/irit-team` | Bagi pekerjaan besar ke agent coding | "kerjakan fitur ini pakai agent" |

## Desain

| Skill | Kapan dipakai | Contoh |
|---|---|---|
| `/irit-design` | Design system dari brief, kritik UI, anti tampilan generik | "buat design system untuk toko kopi online" |
| `/irit-web` | Website atau web app dari brief sampai cek di browser | "bikin landing page SaaS pakai Next.js" |
| `/irit-android` | Aplikasi Android dengan Compose dan Material 3 | "layar daftar transaksi yang lancar di-scroll" |
| `/irit-diagram` | Diagram arsitektur, alur, sequence, ERD | "gambarkan alur checkout" |

Semua skill desain memakai `scripts/kb.js`:

```
node scripts/kb.js system "aplikasi booking klinik" --stack jetpack-compose --save
node scripts/kb.js search "empty state" --in ux-guidelines --n 3
```

## Lainnya

| Skill | Kapan dipakai |
|---|---|
| `/irit-reverse` | Pelajari cara kerja app milikmu atau open source, lalu bangun versimu sendiri |
| `/irit-research` | Riset teknis dengan sumber publik |
| `/irit-jobs` | Cocokkan lowongan dengan CV; melamar tetap kamu sendiri |

## Agent

| Agent | Fungsi | Model |
|---|---|---|
| `irit-scout` | Cari "di mana X / siapa yang memanggil Y", balas tabel file:baris | Haiku (murah) |
| `irit-architect` | Rancangan dan rencana sebelum kode, baca saja | Ikut sesi |
| `irit-builder` | Satu tiket kecil (1-3 file), tes dulu, laporan dengan bukti | Ikut sesi |
| `irit-tester` | Menulis tes untuk jalur berisiko, tidak mengubah kode produksi | Ikut sesi |
| `irit-debugger` | Reproduksi dan akar masalah, tidak mengubah kode | Ikut sesi |
| `irit-reviewer` | Review kode kedua di konteks terpisah | Ikut sesi |
| `irit-security` | Review keamanan: injeksi, akses, rahasia, dependensi | Ikut sesi |
| `irit-ui-auditor` | Audit UI dari screenshot dan kode, temuan berurutan dari dampak terbesar | Ikut sesi |

## Bot Telegram

Bukan skill: `bot/telegram.js` menjalankan Claude Code dari Telegram, jadi semua skill di atas bisa dipanggil dari chat. Lihat [TELEGRAM.md](TELEGRAM.md).
