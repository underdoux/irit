# Integrasi opsional

irit sengaja tidak memasang server MCP secara otomatis: setiap server menambah tool ke setiap sesi dan sebagian perlu internet atau akun. Pasang hanya yang kamu perlukan.

## Playwright MCP: cek website di browser sungguhan

Dipakai oleh `irit-web` untuk membuka halaman, klik alur utama, dan mengambil screenshot.

```
claude mcp add playwright -- npx @playwright/mcp@latest
```

Tanpa ini, `irit-web` memakai `npx playwright screenshot` kalau Playwright terpasang di proyek, atau meminta screenshot darimu.

Di laptop kantor tanpa hak admin, `npx` tetap bisa jalan selama Node.js tersedia dan jaringan mengizinkan unduhan dari npm.

## Context7: dokumentasi library terbaru

Berguna untuk API yang sering berubah (Next.js, Jetpack Compose, Navigation 3).

```
claude mcp add context7 -- npx -y @upstash/context7-mcp
```

## Figma

Kalau desainmu ada di Figma, pasang plugin resmi Figma dari direktori plugin Claude, lalu minta `irit-design` memakai file Figma sebagai sumber token.

## Android: emulator dan adb

`irit-android` memakai `adb` dari Android SDK untuk memasang aplikasi dan mengambil screenshot. Pastikan `adb devices` menampilkan perangkat atau emulator.
