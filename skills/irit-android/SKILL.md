---
name: irit-android
description: Design and build Android apps with Kotlin, Jetpack Compose and Material 3: architecture, theming, adaptive layouts, navigation, performance (recomposition, lists), accessibility, testing and release.
---

`KB="${CLAUDE_SKILL_DIR}/../../scripts/kb.js"`. Query, never load whole guides.

1. **Context.** Read `settings.gradle(.kts)`, `gradle/libs.versions.toml`, the app module's build file and the theme. Follow the project's existing choices (Hilt or Koin, Navigation Compose or Navigation 3, Room, Retrofit or Ktor). Never bump versions or add libraries without saying so.
2. **Direction.** `node "$KB" system "<app idea>" --stack jetpack-compose --save` for style, seed colors and fonts; map them once in `Theme.kt` (light + dark color schemes, typography, shapes). Screens use only `MaterialTheme` tokens.
3. **Look up as needed:** `node "$KB" search "<topic>" --in android` (setup, architecture, ViewModel/state, composables, Material 3 theme, adaptive layout, navigation, lists/performance, side effects, accessibility, data, images, testing, release, XML migration) and `--in stack:jetpack-compose` for rule tables.
4. **Build.** Per screen: `UiState` + ViewModel (`StateFlow`), stateless composables with `modifier` parameter, previews (light, dark, large font), loading/empty/error states, 48dp touch targets, content descriptions.
5. **Verify.** `./gradlew :app:assembleDebug` and the relevant tests through squeeze (`node "${CLAUDE_SKILL_DIR}/../../scripts/squeeze.js" -- ./gradlew test`). With a device/emulator: install, screenshot (`adb exec-out screencap -p > shot.png`), check Logcat. Performance issue: enable Compose compiler reports and measure in release before changing code.
6. **Review.** Send screenshots, changed paths and the `$KB` path to the irit-ui-auditor agent; fix the top findings.
