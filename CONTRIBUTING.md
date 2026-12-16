# Cara berkontribusi

## Branch

| Branch | Isi | Siapa yang merge |
|---|---|---|
| `main` | Versi stabil. Ini yang dipasang orang lewat `claude plugin marketplace add underdoux/irit`. Setiap rilis diberi tag `vX.Y.Z`. | Hanya dari `develop`, `release/*` atau `hotfix/*` lewat PR |
| `develop` | Tempat semua pekerjaan baru digabung dan diuji. Dependabot juga mengirim PR ke sini. | PR dari branch kerja |
| `<jenis>/<nama-pendek>` | Satu pekerjaan, dibuat dari `develop`. Jenis: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`, `design`. Contoh: `feat/irit-ios`, `fix/map-windows-paths`. | |
| `hotfix/<nama>` | Perbaikan mendesak, dibuat dari `main`, di-merge ke `main` lalu ke `develop`. | |

Alurnya:

```
git switch develop && git pull
git switch -c feat/nama-fitur
# kerja, commit
npm run validate
git push -u origin feat/nama-fitur      # buka PR ke develop
```

CI menolak PR yang nama branch atau judulnya tidak sesuai aturan di atas.

## Pesan commit dan judul PR

Pakai [Conventional Commits](https://www.conventionalcommits.org/id/v1.0.0/): `jenis(bagian): ringkasan`. Contoh:

- `feat(android): add adaptive layout section`
- `fix(map): handle Windows paths`
- `docs: explain release flow`
- `chore(deps): bump actions/checkout`

Tambahkan `!` setelah jenis kalau perubahannya merusak kompatibilitas, misalnya `feat(kb)!: rename tables`.

## Sebelum membuka PR

```
npm run validate     # cek konsistensi + semua tes
```

Lalu:

- Tambahkan catatan di `CHANGELOG.md` bagian `[Unreleased]`.
- Skill atau agent baru: tulis di tabel README.md dan di `docs/SKILLS.md`. `npm run check` akan gagal kalau lupa.
- Sumber dari plugin lain: cek lisensinya dan catat di `THIRD_PARTY_NOTICES.md` dan `NOTICE`.

## Menambah skill

1. Buat `skills/<nama>/SKILL.md` dengan frontmatter `name` (sama dengan nama folder) dan `description` (kapan skill dipakai, maksimal 1024 karakter).
2. Isi ringkas: langkah bernomor, perintah persis. Pengetahuan panjang masuk ke `kb/` dan dicari dengan `scripts/kb.js`, bukan ditempel di SKILL.md.
3. Panggil skrip dengan `node "${CLAUDE_SKILL_DIR}/../../scripts/<skrip>.js"`.
4. Cek biaya token: `claude --plugin-dir . plugin details irit`.

## Merilis versi

1. Di `develop`: naikkan versi yang sama di `package.json`, `.claude-plugin/plugin.json` dan `.claude-plugin/marketplace.json`.
2. Pindahkan isi `[Unreleased]` di CHANGELOG ke `## [X.Y.Z] - YYYY-MM-DD` dan perbarui link di bawah.
3. `npm run validate`, lalu PR `develop` ke `main` berjudul `release: vX.Y.Z`.
4. Setelah merge: `git tag vX.Y.Z && git push origin vX.Y.Z`. Workflow Release menjalankan cek dan tes, lalu membuat rilis GitHub dengan zip, file `SHA256SUMS` dan catatan dari CHANGELOG. Workflow gagal kalau tag dan versi tidak sama. Tanpa terminal: di GitHub buka **Releases > Draft a new release**, ketik tag `vX.Y.Z` (buat baru, target `main`), isi catatan dari CHANGELOG, lalu **Publish release**; workflow menambahkan zip dan `SHA256SUMS` ke rilis itu.
5. Badge versi di README ikut dinaikkan; `npm run check` gagal kalau lupa.

## Tes

```
npm test                         # semua tes
node --test tests/kb.test.js     # satu file
```

Tes memakai `node:test` bawaan Node, tanpa dependensi.
