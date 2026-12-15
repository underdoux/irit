# irit Android guide

Each section is found by `node scripts/kb.js search "<words>" --in android`. Written for irit in its own words; ideas credited in THIRD_PARTY_NOTICES.md. Check versions against the project's Gradle files and current docs before adding dependencies.

## Start an Android app
keywords: new app, setup, project, gradle, kotlin, compose, template, start
- Kotlin + Jetpack Compose + Material 3, single Activity, minSdk agreed with the user.
- Gradle Kotlin DSL with a version catalog (`gradle/libs.versions.toml`); convention plugins in `build-logic` once there are 3+ modules.
- Edge-to-edge on by default; handle insets with `Scaffold` and `WindowInsets`.
- Pick the design direction first: `node scripts/kb.js system "<app idea>" --stack jetpack-compose`.

## Architecture layers
keywords: architecture, clean, layers, module, modularization, domain, data, repository, hilt, di
- UI (composables + ViewModel) → optional domain (use cases, pure Kotlin) → data (repositories, sources).
- Dependencies point inward; domain has no `android.*` imports.
- Modules when it grows: `:app`, `:core:model`, `:core:data`, `:core:ui`, `:feature:<name>`.
- DI with Hilt or Koin, whichever the project already uses; bind interfaces, inject constructors.

## ViewModel and state
keywords: viewmodel, state, stateflow, uistate, event, mvi, udf, flow
- One immutable `UiState` data class per screen exposed as `StateFlow`; events go in as functions.
- One-off effects (navigation, snackbar) through a `Channel` or state flag consumed by the UI.
- Collect with `collectAsStateWithLifecycle()`; never keep Android views or Context in a ViewModel.
- Survive process death: `SavedStateHandle` for input the user would hate to lose.

## Composable design
keywords: composable, state hoisting, modifier, preview, reusable, component, stateless
- Stateless composables: state down, events up; `modifier: Modifier = Modifier` as first optional parameter, applied to the root.
- Screen composable talks to the ViewModel; children only get data and lambdas.
- A `@Preview` per public composable with light, dark and large font.
- Shared pieces live in `:core:ui` (or a `designsystem` package) with the theme.

## Material 3 theme
keywords: material, material3, theme, color scheme, dynamic color, typography, shape, dark mode, tokens
- All colors from `MaterialTheme.colorScheme`, text from `MaterialTheme.typography`, shapes from `MaterialTheme.shapes`. No hard-coded hex in screens.
- Generate light and dark schemes from one seed color; offer dynamic color on Android 12+ when the brand allows.
- Map brand tokens once in `Theme.kt`; extend with a `CompositionLocal` for extra tokens.
- Palettes and fonts by app type: `node scripts/kb.js system "<app idea>"`.

## Layout and adaptive
keywords: layout, adaptive, tablet, foldable, window size, responsive, navigation rail, landscape
- Use window size classes: bottom bar on compact, navigation rail on medium, drawer or list-detail on expanded.
- Test portrait, landscape, tablet and foldable; never lock orientation without a reason.
- Spacing on 4/8 dp; content max width on large screens.

## Navigation
keywords: navigation, nav, back stack, deep link, route, navigation3, navigation compose
- Type-safe routes (`@Serializable` keys). Follow the project's library: Navigation Compose or Navigation 3.
- Navigation 3 keeps the back stack as app state; scope ViewModels per entry.
- Predictive back on; deep links declared and tested.

## Lists and performance
keywords: performance, lazycolumn, list, jank, recomposition, stability, scroll, slow, baseline profile
- `LazyColumn`/`LazyVerticalGrid` items get a stable `key` and a `contentType`.
- Read fast-changing state (scroll, animation) in layout/draw lambdas (`Modifier.offset { }`, `graphicsLayer { }`), or wrap thresholds in `derivedStateOf`.
- Unstable params (`List`, interfaces, `var`) block skipping: use immutable collections or a stability config.
- Turn on Compose compiler reports before guessing; measure in release with a Baseline Profile.

## Side effects
keywords: side effect, launchedeffect, disposableeffect, coroutine, lifecycle, remember
- `LaunchedEffect(key)` keys must change only when the work should restart; use `rememberUpdatedState` for changing callbacks.
- `DisposableEffect` for listeners; always clean up in `onDispose`.
- No work in composition; long work in the ViewModel scope.

## Accessibility
keywords: accessibility, a11y, talkback, content description, touch target, contrast, semantics, font scale
- Touch targets ≥ 48dp; text contrast ≥ 4.5:1; supports 200% font scale without clipping.
- Icons and images: `contentDescription` describes the action, `null` when decorative.
- Merge row content with `semantics(mergeDescendants = true)`; mark titles with `heading()`; custom states via `stateDescription`.
- Check with TalkBack and the Accessibility Scanner before release.

## Data, network and storage
keywords: room, retrofit, ktor, network, database, cache, offline, datastore, coroutines
- Repository is the single source of truth: local DB first, network refreshes it.
- Suspend functions main-safe (switch dispatcher inside); expose `Flow` for observed data.
- DataStore for preferences; Room for structured data with migrations tested.
- Handle offline and error states in `UiState`, not with toasts only.

## Images
keywords: image, coil, photo, async image, cache, bitmap
- Load with Coil `AsyncImage`; give size, placeholder and error painter; crossfade only if brief.
- Downsample to the displayed size; never decode full photos on the main thread.

## Testing
keywords: test, unit test, ui test, compose test, screenshot, roborazzi, paparazzi, espresso
- ViewModel and use-case unit tests with fake repositories and `runTest`.
- Compose UI tests via semantics (`onNodeWithText`, test tags only when needed).
- Screenshot tests (Roborazzi or Paparazzi) for the design system and key screens.

## Build and release
keywords: build, gradle, r8, proguard, release, signing, apk, aab, play store, ci
- Release build with R8 enabled and rules tested; app bundle (AAB) for Play.
- Keep secrets (keystore, API keys) out of the repo: environment or local.properties ignored by git.
- Gradle build cache and configuration cache on; check build scans when builds are slow.

## Migrate from XML views
keywords: migrate, xml, views, interop, composeview, legacy
- Migrate screen by screen; `ComposeView` inside XML and `AndroidView` for old widgets.
- Move the theme to Compose first so both worlds share tokens.
- Keep behavior tests green after each screen.

## Verify on a device
keywords: verify, emulator, device, adb, screenshot, qa, review
- Run on an emulator or device: light, dark, large font, landscape, small phone.
- `adb exec-out screencap -p > shot.png` for screenshots; send them to the irit-ui-auditor agent.
- Watch Logcat for crashes and StrictMode warnings in debug.
