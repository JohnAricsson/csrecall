# CSRecall Performance & Refactor Report (Phase 4 — AFTER)

- **Branch:** `optimize/perf-refactor` (ready for Vercel preview; `master` untouched; not merged or deployed)
- **Data Integrity:** `git diff --stat -- src/data/` is **empty**; all 12 chapter JSON files match their Phase 0 SHA-256 hashes byte-for-byte.
- **Test Status:** `19/19` Node unit & SHA-256 tests PASS · `18/18` Playwright E2E checks PASS · `15/15` Phase 4 walkthrough checks PASS · `7/7` pixel-level visual regression checks PASS (`0.06%–0.89%` diff) · ESLint & TypeScript `0` errors/warnings.

---

## 1. Before vs. After Performance Comparison

### Bundle, Asset & Build Metrics
| Metric | Before (Phase 0) | After (Phase 4) | Delta |
|---|---:|---:|---:|
| `public/logo.png` | `3,769.3 KB` | `107.6 KB` | **-97.1% (-3,661.7 KB)** |
| Unused `public/` starter SVGs | 5 files (`3.2 KB`) | 0 files | Removed |
| Unused dead components (`src/`) | 4 files | 0 files | Removed |
| Unused dependency (`lottie-react`) | Installed | Removed from `package.json` | Removed |
| Total `.next/static/` | `1,411.5 KB` | `1,414.2 KB` | `+2.7 KB` (split chunks) |
| Total Client JS (`.next/static/**/*.js`) | `1,034.4 KB` (32 chunks) | `1,037.0 KB` (32 chunks) | `+2.6 KB` |
| Static Generation (`next build` 27 pages) | `2,100 ms` | `897 ms` | **-57.3%** |
| Total `next build` time | ~`11.0s` | ~`11–12s` | Stable |

### Live Chrome Runtime Metrics (`next start`, PerformanceObserver)
*(Note: local `lighthouse` CLI is not installed on this machine; identical headless Chrome `PerformanceObserver` + network instrumentation was used for both Phase 0 and Phase 4.)*

| Route | Viewport | Metric | Before | After | Delta |
|---|---|---|---:|---:|---:|
| `/` | `360x800` | Transfer Size | `3,925.8 KB` | **`264.1 KB`** | **-93.3% (-3.66 MB)** |
| `/` | `360x800` | DOM / RSC HTML | `633.9 KB` | **`219.1 KB`** | **-65.4% (-414.8 KB)** |
| `/` | `360x800` | FCP / LCP | `1,604 ms` | **`1,408 ms`** | **-196 ms (-12.2%)** |
| `/` | `360x800` | TBT | `54 ms` | **`16 ms`** | **-70.4%** |
| `/` | `360x800` | CLS | `0.0000` | `0.0000` | Identical |
| `/` | `1280x800` | Transfer Size | `3,925.8 KB` | **`264.1 KB`** | **-93.3%** |
| `/` | `1280x800` | DOM / RSC HTML | `633.7 KB` | **`218.9 KB`** | **-65.5%** |
| `/` | `1280x800` | FCP / LCP | `620 ms` | **`504 ms`** | **-116 ms (-18.7%)** |
| `/` | `1280x800` | TBT | `32 ms` | **`0 ms`** | **-100%** |
| `/login` | `360x800` | Transfer Size | `3,925.8 KB` | **`264.1 KB`** | **-93.3%** |
| `/login` | `360x800` | FCP / LCP | `252 / 544 ms` | **`144 / 252 ms`** | **-42.9% / -53.7%** |
| `/login` | `360x800` | TBT | `45 ms` | **`0 ms`** | **-100%** |
| `/chapter/chapter-1` | `360x800` | Transfer Size | `3,925.8 KB` | **`264.1 KB`** | **-93.3%** |
| `/chapter/chapter-1` | `360x800` | TBT | `430 ms` | **`380 ms`** | **-50 ms (-11.6%)** |
| `/chapter/chapter-1` | `1280x800` | TBT | `180 ms` | **`144 ms`** | **-36 ms (-20.0%)** |
| `/chapter/chapter-3` | `1280x800` | Transfer Size | `3,925.8 KB` | **`264.1 KB`** | **-93.3%** |
| `/chapter/chapter-3` | `1280x800` | TBT | `112 ms` | **`56 ms`** | **-50.0%** |

### Pixel-Level Visual Regression vs. Phase 0 References
| Screenshot | Changed Pixels (>20/255) | Status |
|---|---:|---|
| `home-1280.png` | `0.12%` | PASS |
| `home-360.png` | `0.49%` | PASS |
| `login-1280.png` | `0.89%` | PASS |
| `login-360.png` | `0.55%` | PASS |
| `chapter1-learn-1280.png` | `0.06%` | PASS |
| `chapter1-learn-360.png` | `0.18%` | PASS |
| `chapter3-locked-1280.png` | `0.06%` | PASS |

*(Tiny sub-1% diffs are solely due to live continuous CSS/Framer animations such as the wobbling bomb/marquee captured at different animation frames.)*

---

## 2. Changes Made by Phase

### Phase 0 — Baseline (`ca691e1`)
- Added `BASELINE.md` with build/chunk/runtime metrics, SHA-256 hashes, and feature checklist.
- Added `.perf-baseline/` to `.gitignore`.

### Phase 1 — Safety Net (`ecc2e08`)
- Added `tests/dataIntegrity.test.mjs` (SHA-256 verification of all 12 chapter JSONs).
- Added `tests/characterization.test.mjs` (level tiers, streak rules, 4-bit binary math, logo asset checks).
- Added `tests/e2e/verify_app.py` (Playwright E2E + Pillow visual regression runner).

### Phase 2 — Performance Optimizations (`1b38a3c`, `a6f6910`, `8cf2a54`, `9e8a522`, `6301d1f`)
- `public/logo.png` — Resized & compressed from `2048x2048` (`3.77 MB`) to `512x512` (`107.6 KB`).
- `src/app/layout.tsx` — Set `icons.icon` to `/logo.svg` only (stopped browsers from downloading `/logo.png` on every route).
- `next.config.ts` — Enabled `compress: true`, `poweredByHeader: false`, `AVIF/WebP` image formats, and immutable cache headers for `/logo.svg` & `/logo.png`.
- `src/app/page.tsx`, `src/components/dashboard/QuestMap.tsx`, `src/components/dashboard/NextMoveWidget.tsx` — Replaced full 12-chapter `Chapter[]` client props with lightweight `QuestChapterSummary[]` props (`-415 KB` off `/` HTML/RSC payload).
- `package.json`, `public/`, `src/components/` — Removed unused `lottie-react`, 4 unreferenced components (`GameLottie.tsx`, `EditorialStudybook.tsx`, `PrototypeTheme.tsx`, `ProgressBar.tsx`), and 5 unused starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
- `src/app/page.tsx` — Code-split below-the-fold home widgets (`AlgorithmRaceWidget`, `DailyWarmupWidget`, `BinaryMiniWidget`) via `next/dynamic` (`ssr: true`).
- `src/components/shell/Navbar.tsx`, `src/components/chapter/ChapterArena.tsx`, `src/components/chapter/LearnMode.tsx` — Added `requestAnimationFrame`-throttled passive scroll listeners and conditional mounting of `CommandPalette` dialog.
- `src/components/dashboard/ArcadeAmbientBg.tsx` — Paused decorative CSS animations when `document.hidden` via Page Visibility API.

### Phase 3 — Behavior-Preserving Refactoring (`d2135c6`, `f050add`)
- `src/lib/constants.ts`, `src/components/dashboard/OfflinePackBanner.tsx`, `src/components/shell/Footer.tsx` — Centralized Barqix Academy `৳200` Offline Pack WhatsApp constants.
- `src/lib/topicUtils.ts`, `src/components/dashboard/QuestMap.tsx`, `src/components/dashboard/NextMoveWidget.tsx`, `src/components/chapter/ChapterArena.tsx`, `src/app/layout.tsx` — Extracted shared `stripLeadingEmoji` and `toChapterTitleCase` helpers.
- `src/components/chapter/LearnContentBlocks.tsx`, `src/components/chapter/LearnMode.tsx` — Extracted pure reading-content renderers (`FormattedExplanation`, `CodeBlock`, `BanglaTldr`, `ComparisonTableBlock`, `SlimTrapCallout`) into a dedicated module while keeping `LearnMode.tsx` exports identical.

---

## 3. Feature Checklist (Phase 4 Verification)

### Auth & Session
- [x] **PASS** — Login page renders `CSRECALL LAB`, updated headline, Sign In / Create Account sliding toggle, Google button, floating labels, and Guest link
- [x] **PASS** — Create Account tab reveals Full Name field & password strength meter
- [x] **PASS** — Forgot Password modal opens cleanly on `/login`
- [ ] **NOT TESTED (live external credentials required)** — Live Google OAuth round-trip, SMTP email verification delivery, password reset submission, and live MongoDB session persistence after login (auth code paths, `/api/auth/*`, and `/login` handlers were not modified)

### Access Control & Monetization
- [x] **PASS** — Chapters 1 & 2 accessible to guests in Learn mode (`/chapter/chapter-1`, `/chapter/ch-2`)
- [x] **PASS** — Chapter 3 renders locked screen (`Level 3 is Locked` + `Sign In to Unlock →`) for guests
- [x] **PASS** — Practice & Traps tabs show lock icon and open Sign-In Unlock modal for guests
- [x] **PASS** — Barqix Academy `৳200` Offline Pack banner & WhatsApp Inbox links (`wa.me/8801618620213`) present on Home & Footer

### Chapter Learning Experience
- [x] **PASS** — All 12 chapter JSON schemas & baseline IDs verified (`tests/chaptersSchema.test.mjs`, `tests/dataIntegrity.test.mjs`)
- [x] **PASS** — Chapter 1 Learn mode renders left sticky outline, `A- / A+` font controls, Focus Mode (`Focus` ↔ `Exit Focus`), slim trap reveal (`Reveal` ↔ `Hide`), and code blocks
- [x] **PASS** — Chapter progress & XP deduplication verified via unit tests (`tests/gamification.test.mjs`, `tests/characterization.test.mjs`)

### Interactive Widgets
- [x] **PASS** — Hero "Defuse the Trap" playground renders cleanly
- [x] **PASS** — Algorithm Race controls render and sorting engine determinism verified (`tests/sortingEngine.test.mjs`)
- [x] **PASS** — Daily Warmup & 4-Bit Binary Lab render interactively; deterministic date logic & binary math verified (`tests/dailyWarmup.test.mjs`, `tests/characterization.test.mjs`)
- [x] **PASS** — Chapter interactive module registry mounts each lab at most once per chapter (`tests/chaptersSchema.test.mjs`)

### Global UI, Responsiveness & Accessibility
- [x] **PASS** — `Ctrl+K` Command Palette opens & closes cleanly
- [x] **PASS** — Dark Mode toggles `html.dark` and persists across full page reload
- [x] **PASS** — Zero horizontal overflow on `/` across `360px`, `390px`, `768px`, `1280px`, and `1920px`
- [x] **PASS** — Unknown route returns HTTP `404` cleanly
- [x] **PASS** — `prefers-reduced-motion: reduce` loads cleanly with zero errors
- [x] **PASS** — Zero failed requests (4xx/5xx) and zero uncaught page errors across all tested routes

---

## 4. Suggested But Not Applied (Risky Optimizations — Rule 5)
1. **Replacing `framer-motion` with pure CSS / `<LazyMotion strict>`:** `framer-motion` is imported across 18 components (layout pills, spring transitions, 3D card flips, exit animations). Swapping it risks altering animation curves, timing, or `layoutId` shared-element feel.
2. **Removing `buildSearchIndex()` from `src/app/layout.tsx` (moving to on-demand `/api/search`):** Would shave ~25–35 KB from every route's HTML/RSC payload, but changes search from zero-latency client filtering to an async network request.
3. **Aggressive SVGO path simplification on `public/logo.svg` (`141.8 KB`):** VTracer-generated paths are detailed; aggressive coordinate simplification could slightly alter the visual shape of the logo.
4. **Virtualizing long chapters in `LearnMode.tsx`:** Virtualizing topics would break native browser `Ctrl+F` search, anchor `#topic-*` deep links, and `IntersectionObserver` scroll-spy offsets.

---

## 5. Issues Found, Not Fixed (Reported per Rule 6)
1. **Locked chapter content serialized on `/chapter/[id]` SSR (`src/app/chapter/[id]/page.tsx:36-43`, `src/components/chapter/ChapterArena.tsx:74`):**
   - `ChapterPage` passes the full `chapter` JSON object to `ChapterArena` before client-side `useSession()` checks `isLockedForGuest`. Consequently, Chapters 3–12 content is readable in the SSR HTML / RSC Flight payload by unauthenticated guests, and causes a `1.5823` CLS flash on `/chapter/chapter-3` when the client switches from SSR content to the Locked screen.
   - **Recommended future fix (separate security PR):** Check `const session = await auth()` inside `src/app/chapter/[id]/page.tsx` and return the Locked view directly on the server when `!session && chapter.chapterNumber > 2` without serializing `chapter.sections`.
2. **Locked chapter topic titles exposed in global search index (`src/app/layout.tsx:63-85`):**
   - `buildSearchIndex()` includes topic titles for Chapters 3–12 in the global `Navbar` `searchIndex` prop for unauthenticated guests.
3. **Middleware matcher excludes only `icon.svg` (`src/proxy.ts:4-6`):**
   - Adding `logo\\.svg|logo\\.png` to the negative lookahead in `src/proxy.ts` would avoid invoking NextAuth proxy middleware on static logo asset requests (skipped to avoid touching auth middleware per Rule 3).
