# irit

Satu plugin Claude Code untuk coding yang hemat token. Isinya gabungan ide dari 21 plugin populer (lihat `NOTICE`), ditulis ulang supaya ringkas: satu aturan inti pendek yang selalu aktif, skill yang baru dimuat saat dipakai, dan hook yang mencegah kerja berulang.

## Yang selalu aktif (sekitar 450 token per sesi)

- **Aturan inti** lewat hook SessionStart: jawaban duluan, tanpa basa-basi, langkah bernomor, perubahan sekecil mungkin, cari akar masalah, tidak mengklaim selesai tanpa bukti.
- **Penjaga baca ulang**: menolak sekali pembacaan ulang file yang belum berubah di sesi yang sama.
- **Penjaga perintah berbahaya**: minta konfirmasi sebelum `rm -rf /`, `git push --force`, `git reset --hard`, `DROP TABLE`, `curl | sh` dan sejenisnya, dan sebelum menulis teks yang mirip kunci rahasia.
- **Memori proyek** (kalau folder `.irit/` ada): `notes.md` (perintah build/test, konvensi), `map.md` (peta fungsi dan file yang paling banyak di-import, di-cache sesuai status git), `last-session.md` (branch, file yang diubah, catatan serah terima).

## Skill (dimuat hanya saat dipakai)

| Skill | Untuk |
|---|---|
| `/irit` | Ganti level: `lite`, `full`, `ultra`, `off` |
| `/irit-spec` | Ide mentah jadi spesifikasi singkat, ditanya satu per satu |
| `/irit-plan` | Spesifikasi jadi tiket kecil berurutan |
| `/irit-build` | Kerjakan fitur atau tiket: tes dulu, verifikasi, berhenti |
| `/irit-fix` | Bug, tes gagal, regresi, temuan QA |
| `/irit-review` | Review diff: satu baris per temuan, termasuk keamanan |
| `/irit-ship` | Cek lengkap, pesan commit, isi PR |
| `/irit-audit` | Audit seluruh repo, 10 temuan teratas |
| `/irit-memory` | Siapkan `.irit/`, tulis serah terima, cari pekerjaan lama |
| `/irit-design` | UI yang tidak kelihatan buatan AI, plus kritik desain |
| `/irit-diagram` | Diagram arsitektur, alur, sequence, ERD (Mermaid atau HTML) |
| `/irit-reverse` | Pelajari cara kerja app milikmu atau open source |
| `/irit-research` | Riset teknis dengan sumber |
| `/irit-jobs` | Cocokkan lowongan dengan CV |

Agent: `irit-scout` (pencari kode di model Haiku yang murah) dan `irit-reviewer` (review kedua di konteks terpisah).

Skrip: `scripts/squeeze.js -- <perintah>` meringkas log panjang (simpan error, buang pengulangan, log lengkap tetap disimpan di file sementara).

## Pasang

Butuh Node.js 18 ke atas.

```
git clone https://github.com/underdoux/irit.git
claude plugin marketplace add ./irit
claude plugin install irit@irit-local
```

Coba sekali tanpa memasang: `claude --plugin-dir ./irit`.

Nonaktifkan plugin yang sudah digabung supaya aturannya tidak dobel, misalnya `claude plugin disable caveman`.

## Mulai di proyek

1. Jalankan `/irit-memory init` sekali di repo.
2. Kerja seperti biasa. Fitur besar: `/irit-spec` lalu `/irit-plan` lalu `/irit-build`. Bug: `/irit-fix`. Sebelum merge: `/irit-ship`.

## Tes

```
node --test tests/hooks.test.js
```

## Lisensi

MIT. Lihat `NOTICE`.
