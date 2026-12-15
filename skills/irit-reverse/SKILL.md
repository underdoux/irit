---
name: irit-reverse
description: Work out how an app, site, library or binary implements a feature, with evidence, then rebuild it your own way. Only for software you own or may inspect.
---

Scope check first: the user owns the target, it is open source, or it is a public web page being inspected in a normal browser. Do not bypass licensing, DRM, paywalls, anti-cheat or access controls, and do not extract other people's secrets or data. Respect the target's license when reusing anything.

1. State the question: which behavior, which input, what output.
2. Pick the cheapest lens: public docs and source first; for web apps, page source, network requests, bundled JS (pretty-print, search for strings seen in the UI); for Node/Electron, unpack `app.asar`; for .NET, a decompiler; for native binaries, `strings`, `file`, `nm`/`objdump`, or Ghidra if installed; for Android, `apktool`/`jadx` if installed.
3. Follow one thread from a visible string or event to the logic behind it. Record each step as evidence: file/offset/request + what it shows.
4. Report: how it works (5 lines), evidence list, confidence and gaps.
5. Rebuild: design a clean implementation for the user's project with /irit-build; do not paste decompiled code.
