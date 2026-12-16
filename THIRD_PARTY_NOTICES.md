# Pihak ketiga dan lisensi

irit menggabungkan ide dari plugin dan skill open source. Tabel ini mencatat setiap sumber, lisensinya, dan **bagaimana tepatnya** irit memakainya. Lisensi irit sendiri ada di [LICENSE](LICENSE) (MIT).

Arti kolom "Dipakai sebagai":

- **Data disalin**: file asli ikut di repo ini, lengkap dengan lisensinya. Hanya berlaku untuk `kb/uiux/` dan `kb/cli/`.
- **Ide**: irit menulis ulang dengan kata-katanya sendiri. Tidak ada kode atau teks yang disalin.
- **Integrasi opsional**: tidak ikut di repo; kamu memasangnya sendiri kalau mau (lihat [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md)).

Nama setiap proyek adalah milik pemiliknya, dan beberapa merupakan merek dagang (misalnya Caveman, BMad Method, career-ops, Archify). irit tidak berafiliasi dengan atau didukung oleh mereka.

## Data yang disalin

| Sumber | Pemilik | Lisensi | Yang disalin | Versi |
|---|---|---|---|---|
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Next Level Builder | MIT | 12 tabel CSV (gaya, palet, font, pola landing, produk, aturan UX, grafik, ikon, motion, performa React) dan 23 tabel aturan per stack, di `kb/uiux/`. Teks lisensi asli: [kb/uiux/LICENSE](kb/uiux/LICENSE) | commit `fc9f19d` |

| [CLI-Anything](https://github.com/HKUDS/CLI-Anything) | HKUDS | Apache-2.0 | `cli-anything-plugin/HARNESS.md` dan `guides/*.md` tanpa perubahan (`kb/cli/harness.md`, `kb/cli/guides/`); `registry.json` dan `public_registry.json` diubah menjadi `kb/cli/catalog.csv` oleh `scripts/sync-cli-anything.js`. Teks lisensi: [kb/cli/LICENSE](kb/cli/LICENSE) | commit `34f5195` |

Yang **tidak** disalin dari UI UX Pro Max: skrip Python, katalog Google Fonts, lisensi font, dan data ikon Phosphor. irit memakai skrip pencarinya sendiri (`scripts/kb.js`, Node.js).

## Ide (ditulis ulang)

| Sumber | Pemilik | Lisensi | Ide yang dipakai di irit |
|---|---|---|---|
| [caveman](https://github.com/JuliusBrussee/caveman) | Julius Brussee | Apache-2.0 | Gaya jawaban ringkas, level lite/full/ultra |
| [i-have-adhd](https://github.com/ayghri/i-have-adhd) | Ayoub Ghriss | MIT | Jawaban duluan, langkah bernomor, daftar pendek |
| [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | multica-ai | MIT (menurut README) | Berpikir dulu, perubahan sekecil mungkin |
| [superpowers](https://github.com/obra/superpowers) | Jesse Vincent | MIT | Alur spec, plan, TDD, verifikasi sebelum klaim |
| [ponytail](https://github.com/DietrichGebert/ponytail) | Dietrich Gebert | MIT | Perubahan terkecil yang tuntas, audit repo |
| [skills](https://github.com/mattpocock/skills) | Matt Pocock | MIT | Spec dan tiket kecil |
| [gstack](https://github.com/garrytan/gstack) | Garry Tan | MIT | Penjaga perintah berbahaya, review, ship |
| [BMad Method](https://github.com/bmad-code-org/BMAD-METHOD) | BMad Code, LLC | MIT | Peran spec, plan, build |
| [GSD / GSD Core](https://github.com/open-gsd/gsd-core) | Lex Christopherson, Open GSD | MIT | Serah terima antarsesi |
| [ECC](https://github.com/affaan-m/ECC) | Affaan Mustafa | MIT | Pola keamanan dan deteksi rahasia |
| [claude-mem](https://github.com/thedotmack/claude-mem) | thedotmack | Apache-2.0 | Catatan sesi terakhir (versi ringan) |
| [graphify](https://github.com/Graphify-Labs/graphify) | Graphify Labs | Apache-2.0 | Peta proyek dan file yang paling banyak di-import |
| [headroom](https://github.com/headroomlabs-ai/headroom) | headroomlabs-ai | Apache-2.0 | Peringkas output panjang (`squeeze.js`) |
| [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Next Level Builder | MIT | Generator design system dari jenis produk (selain data di atas) |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | Daftar anti-"AI slop" |
| [impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache-2.0 | Skor kritik desain |
| [frontend-design](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design) | Anthropic | Apache-2.0 | Rencana desain lalu ditantang terhadap brief, daftar tampilan generik yang dihindari, aturan teks antarmuka |
| [agents: ui-design](https://github.com/wshobson/agents/tree/main/plugins/ui-design) | Seth Hobson | MIT | Pembagian topik desain web, mobile dan aksesibilitas |
| [agents](https://github.com/wshobson/agents) | Seth Hobson | MIT | Peran agent coding: arsitek, debugger, tester, review keamanan |
| [caveman: cavecrew](https://github.com/JuliusBrussee/caveman) | Julius Brussee | Apache-2.0 | Agent dengan batas cakupan dan laporan satu baris per temuan |
| [superpowers: subagent-driven-development](https://github.com/obra/superpowers) | Jesse Vincent | MIT | Membagi rencana ke subagent dan memeriksa hasilnya (`irit-team`) |
| [Telegram plugin](https://github.com/anthropics/claude-plugins-official/tree/main/external_plugins/telegram) | Anthropic | Apache-2.0 | Daftar ID yang diizinkan untuk bot Telegram (bot irit ditulis sendiri) |
| [web-design](https://github.com/xiaopu-ai/web-design) | KAOPU-XiaoPu | MIT | Simpan design system dulu (`.irit/design.md`), baru kode |
| [archify](https://github.com/tt-a1i/archify) | tt-a1i | Apache-2.0 | Diagram arsitektur |
| [diagram-design](https://github.com/cathrynlavery/diagram-design) | Cathryn Lavery | MIT | Aturan diagram yang rapi |
| [awesome-android-agent-skills](https://github.com/new-silvermoon/awesome-android-agent-skills) | new-silvermoon | Apache-2.0 | Lapisan arsitektur, state hoisting, aksesibilitas Compose, Navigation 3 |
| [compose-performance-skills](https://github.com/skydoves/compose-performance-skills) | skydoves | Apache-2.0 | Gejala performa Compose dan perbaikannya (key, contentType, pembacaan state yang ditunda, stabilitas) |
| [compose-skill](https://github.com/Meet-Miyani/compose-skill) | Meet Miyani | MIT | Pembagian topik Compose (UI, arsitektur, data, platform) |
| [claude-android-ninja](https://github.com/Drjacky/claude-android-ninja) | Drjacky | Apache-2.0 | Konvensi Gradle dan modul |
| [REA](https://github.com/morluto/rea) | morluto | MIT | Reverse engineering yang legal |
| [Agent-Reach](https://github.com/Panniantong/Agent-Reach) | Panniantong | MIT | Riset dari sumber publik (tanpa scraping yang perlu login) |
| [career-ops](https://github.com/career-ops-hq/career-ops) | Santiago Fernández de Valderrama | MIT | Mencocokkan lowongan dengan CV |
| [bug-hunt](https://github.com/danpeg/bug-hunt) | Dan Peguine | MIT | Tiga agent terpisah (pemburu, penyanggah, wasit) dan hukuman dua kali lipat untuk penyanggah yang membuang bug sungguhan (`/irit-hunt`) |
| [bug-hunter](https://github.com/codexstar69/bug-hunter) | codexstar69 | MIT | Urutkan file berdasarkan risiko sebelum berburu, isi repo dianggap data, jenis perbaikan (aman, perlu review, refactor), batalkan perbaikan kalau tes gagal |
| [bug-echo](https://github.com/Terryc21/bug-echo) | Terry Nyberg, Coffee & Code LLC | Apache-2.0 | Setelah bug diperbaiki, cari kembarannya dengan pola yang dicek ke kode lama, beri label BUG, WATCH, OK, REVIEW (`/irit-fix` langkah 6) |
| [pr-review-toolkit: silent-failure-hunter](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/pr-review-toolkit) | Anthropic | Apache-2.0 | Daftar error yang ditelan diam-diam (catch kosong, fallback tanpa log, catch terlalu luas) di review, debugger dan pemburu bug |

Dari CLI-Anything, yang **tidak** disalin: kode Python harness per software, `skill_generator.py`, perintah plugin, dan CLI-Hub. Skill `/irit-cli` ditulis ulang oleh irit. CLI di katalog dipasang sendiri oleh pengguna dari sumber aslinya, masing-masing dengan lisensinya.

## Integrasi opsional (tidak ikut di repo)

| Sumber | Pemilik | Lisensi | Kegunaan |
|---|---|---|---|
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | Microsoft | Apache-2.0 | Membuka halaman di browser sungguhan untuk screenshot dan cek alur |
| [Context7](https://github.com/upstash/context7) | Upstash | MIT | Dokumentasi library yang terbaru |

## Sengaja tidak dipakai

| Sumber | Alasan |
|---|---|
| [genjutsu](https://github.com/AThevon/genjutsu) | GitHub tidak bisa memastikan lisensinya (NOASSERTION) |
| [compose-skill (aldefy)](https://github.com/aldefy/compose-skill) | GitHub tidak bisa memastikan lisensinya (NOASSERTION) |
| Katalog Google Fonts dan ikon Phosphor dari UI UX Pro Max | Lisensi datanya terpisah dan ukurannya besar |
| [skills (Trail of Bits)](https://github.com/trailofbits/skills): patching-bugs, variant-analysis, regression-hunt | Lisensi CC-BY-SA-4.0 bersifat share-alike, jadi tidak ada teks yang disalin atau ditulis ulang. Bisa dipasang sendiri dari sumbernya |
| [claude-skill-bisect](https://github.com/lkc-studio/claude-skill-bisect) dan beberapa skill tes flaky | Tidak ada lisensi |

## Kalau menambah sumber baru

Cek lisensinya dulu (MIT, Apache-2.0, BSD, ISC, atau CC0 aman). Tambahkan barisnya di sini dan di `NOTICE`. Kalau menyalin file, sertakan file lisensinya di sebelah data itu, seperti `kb/uiux/LICENSE`.
