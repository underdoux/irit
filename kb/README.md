# Knowledge base

Pengetahuan desain yang dicari sesuai kebutuhan, bukan dimuat ke konteks. Claude menjalankan `scripts/kb.js` dan hanya menerima beberapa baris yang cocok.

| Path | Isi | Sumber |
|---|---|---|
| `web.md` | Panduan desain dan build web, per bagian | irit sendiri |
| `android.md` | Panduan Android, Jetpack Compose, Material 3 | irit sendiri |
| `uiux/*.csv` | Gaya, palet, font, pola landing, produk, aturan UX, grafik, ikon, motion | UI UX Pro Max (MIT), lihat `uiux/LICENSE` |
| `uiux/stacks/*.csv` | Aturan per stack (React, Next.js, Vue, Svelte, Tailwind, shadcn, Jetpack Compose, Flutter, SwiftUI, dll.) | UI UX Pro Max (MIT) |
| `cli/catalog.csv` | 103 CLI siap pakai untuk agent (GIMP, Blender, LibreOffice, OBS, Zotero, n8n, dll.), diubah dari `registry.json` dan `public_registry.json` | CLI-Anything (Apache-2.0), lihat `cli/LICENSE` |
| `cli/harness.md`, `cli/guides/*.md` | Metode membuat CLI harness dari source software, tidak diubah | CLI-Anything (Apache-2.0) |

Tabel `cli:*` tidak ikut pencarian biasa; pakai `--in cli` atau `--in cli:catalog`.

```
node scripts/kb.js list
node scripts/kb.js search "form error" --in ux-guidelines --n 3
node scripts/kb.js system "aplikasi kasir kopi" --stack jetpack-compose --save
node scripts/kb.js show styles 4
```

Bagian di file `.md` dimulai dengan `## Judul` lalu baris `keywords: ...`. Pencarian memberi bobot paling besar pada judul, lalu keywords, lalu isi.

Memperbarui data CLI-Anything: `node scripts/sync-cli-anything.js <clone CLI-Anything>`, perbarui commit di `THIRD_PARTY_NOTICES.md`, lalu `npm run validate`.

Memperbarui data UI UX Pro Max: salin ulang CSV dari `src/ui-ux-pro-max/data` di repo aslinya, perbarui commit di `THIRD_PARTY_NOTICES.md`, lalu jalankan `npm run validate`.
