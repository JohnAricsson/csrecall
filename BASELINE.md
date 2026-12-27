# CSRecall Performance & Refactor Baseline (Phase 0)

- **Branch:** `optimize/perf-refactor` (branched cleanly from `ui-redesign-arcade-lab` snapshot `1527af6`)
- **Framework:** Next.js `16.3.4` (App Router, Turbopack), React `19.2.8`, TypeScript `5`, Tailwind CSS `4`, Zustand `5.0.15`, NextAuth `5.0.0-beta.32`, Mongoose `9.9.5`, Framer Motion `13.2.0`
- **Build Command:** `npm run build` (`next build`)
- **Baseline Production Build Time:** ~11.0s total (Compile `1.09s`, TypeScript `2.4s`, Static/SSG 27 pages `2.1s`)
- **Reference Screenshots:** Saved locally in `.perf-baseline/screenshots/` (`home-360.png`, `home-1280.png`, `home-dark-1280.png`, `footer-1280.png`, `login-360.png`, `login-1280.png`, `chapter1-learn-360.png`, `chapter1-learn-1280.png`, `chapter3-locked-1280.png`).

---

## 1. Production Bundle & Asset Baseline

| Metric | Baseline Value |
|---|---|
| Total `.next/static/` | **1,411.5 KB** |
| Total Client JS (`.next/static/**/*.js`) | **1,034.4 KB** (32 chunks) |
| Total CSS (`.next/static/**/*.css`) | **90.4 KB** |
| Total `src/data/chapters/*.json` (12 files) | **749.4 KB** |
| Largest `public/` Asset (`public/logo.png`) | **3,769.3 KB (3.77 MB)** |
| Second Largest `public/` Asset (`public/logo.svg`) | **141.8 KB** |

### Top 12 Client JS Chunks (`.next/static/chunks/`)
| Chunk | Size (KB) |
|---|---|
| `chunks/1mh6a-0e61pyc.js` | 223.8 |
| `chunks/2e_lrwr-bf1eq.js` | 156.2 |
| `chunks/0-nmscf91ximq.js` | 117.2 |
| `chunks/0cz1d0mv5g_q7.js` | 110.0 |
| `chunks/10zzreq8-7asx.js` | 86.9 |
| `chunks/41ytk9ohf3sd4.js` | 60.0 |
| `chunks/40j26qmlkjc3v.js` | 33.9 |
| `chunks/3elf088kvlb35.js` | 33.8 |
| `chunks/24jv6nwrp8mut.js` | 28.7 |
| `chunks/3_txzt0v85e7k.js` | 21.5 |
| `chunks/1--gifr8c8sio.js` | 17.1 |
| `chunks/0h2qsuyze9ds1.js` | 14.0 |

### Public Assets (`public/`)
| File | Size (KB) |
|---|---|
| `logo.png` | 3,769.3 |
| `logo.svg` | 141.8 |
| `next.svg` | 1.3 |
| `globe.svg` | 1.0 |
| `icon.svg` | 0.5 |
| `file.svg` | 0.4 |
| `window.svg` | 0.4 |
| `vercel.svg` | 0.1 |

---

## 2. Live Headless Chrome Runtime Metrics (`next start`)

Measured locally against `next start` using Playwright + Chrome `PerformanceObserver` (Note: `lighthouse` CLI is not installed in this environment; real Chrome FCP, LCP, CLS, TBT, request counts, transfer sizes, and DOM HTML sizes were recorded directly).

| Route | Viewport | Load (ms) | FCP (ms) | LCP (ms) | CLS | TBT (ms) | Requests | Transfer (KB) | DOM HTML (KB) | 4xx/5xx |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | `360x800` | 1968 | 1604 | 1604 | `0.0000` | 54 | 33 | **3,925.8** | **633.9** | 0 |
| `/` | `1280x800` | 1511 | 620 | 620 | `0.0000` | 32 | 33 | **3,925.8** | **633.7** | 0 |
| `/login` | `360x800` | 1644 | 252 | 544 | `0.0147` | 45 | 33 | **3,925.8** | 103.7 | 0 |
| `/login` | `1280x800` | 1408 | 68 | 96 | `0.0003` | 64 | 33 | **3,925.8** | 103.7 | 0 |
| `/chapter/chapter-1` | `360x800` | 1602 | 72 | 456 | `0.0000` | **430** | 32 | **3,925.8** | **459.1** | 0 |
| `/chapter/chapter-1` | `1280x800` | 1514 | 168 | 352 | `0.0005` | 180 | 32 | **3,925.8** | **459.1** | 0 |
| `/chapter/chapter-3` (guest) | `1280x800` | 1469 | 64 | 248 | **`1.5823`** | 112 | 33 | **3,925.8** | 121.6 | 0 |

### Top Bottlenecks Identified
1. **`/logo.png` (3.86 MB) downloaded on every page** because `layout.tsx` registers `/logo.png` as a browser icon alongside `/logo.svg`.
2. **Homepage `/` DOM/RSC payload is `633.9 KB`** because `src/app/page.tsx` passes all 12 full `Chapter` JSON objects (749 KB raw data) to client components `<QuestMap chapters={chapters} />` and `<NextMoveWidget chapters={chapters} />`.
3. **Unused dead files & dependencies:**
   - `lottie-react` in `package.json` (imported only by unused `src/components/ui/GameLottie.tsx`)
   - `src/components/chapter/EditorialStudybook.tsx` (0 references)
   - `src/components/shell/PrototypeTheme.tsx` (0 references)
   - `src/components/ui/ProgressBar.tsx` (0 references)
   - Unused template SVGs in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`, `icon.svg`)
4. **Heavy eager client JS on `/`:** `AlgorithmRaceWidget`, `DailyWarmupWidget`, `BinaryMiniWidget`, `DefuseTrapGame`, and `CommandPalette` are all eagerly bundled into the `/` initial JS graph; `framer-motion` is imported across 18 files without `<LazyMotion>`.
5. **Layout-wide `buildSearchIndex()` in `src/app/layout.tsx`:** Serializes all 12 chapters' topic titles into every route's RSC payload even when the Command Palette is never opened.
6. **Cache headers:** `next.config.ts` has no custom static asset caching/image optimization settings.

---

## 3. Data Integrity Baseline (SHA-256)

All 12 files in `src/data/chapters/` must remain byte-identical throughout every phase:

| File | Bytes | SHA-256 |
|---|---:|---|
| `chapter-1.json` | 87,620 | `17b41b811bc00b3138c9908ffe911269d5e511e8fbc2b59c7c03a8e4d263c216` |
| `Chapter-2.json` | 85,603 | `4ac7f47e1814a18c773867639fb0100fd8dc0e120aa64df508f0a4acc91cc397` |
| `Chapter-3.json` | 59,652 | `9623047994d2d48b6cba509ebc4cb706830c99b2eb04038fa303ca4d9a7c250d` |
| `Chapter-4.json` | 70,901 | `b0f2545a8fb3db1a2a05e6f69d71437613e88a16d9400452d00be069f3880e19` |
| `Chapter-5.json` | 54,997 | `506147b88f7065f9fc15f1911a3eda0ef397cff6b5a62e756ac2ca573c09c2a3` |
| `Chapter-6.json` | 65,231 | `2a47db0097a02c15686ae9c9c771e3e2e1510e5a254fab53f7b127b5af95b40b` |
| `Chapter-7.json` | 63,976 | `12b1c90408e4dcf50a5dfbdc8450b9ecd48411d05b9d60d9006ca24d910e533e` |
| `Chapter-8.json` | 62,530 | `0698b86152907d92d30c96b1bd934c29ed262204f509598923521e63f13c6176` |
| `Chapter-9.json` | 44,042 | `58590f1d5a4939f14b707c73c6278a4226b9d5d694e2456ddad4938620f42d1e` |
| `Chapter-10.json` | 35,791 | `a3c786d6847d5696bbba5c9424c4c244a174685d8aafc4a29f622ab248858702` |
| `Chapter-11.json` | 82,619 | `11cd5509717f3c2eecf32ea7c2bd0dd4dba68a068434b8e9a11cc98c9f822fe4` |
| `Chapter-12.json` | 54,373 | `f580d8c6688655a0fba9ea941d55e7ee4863fc803b15d6baf9abcbf3570c4cb8` |

---

## 4. Issues Found, Not Fixed (Reported per Rule 6)

1. **Locked chapter content serialized to guest clients (Security / Access Control):**
   - `src/app/page.tsx` lines 53 & 69 pass the full 12-chapter `Chapter[]` objects (including all notes, traps, flashcards, and questions for Chapters 3–12) into client components `QuestMap` and `NextMoveWidget`.
   - `src/app/chapter/[id]/page.tsx` lines 36–43 pass the full `chapter` object to `ChapterArena` unconditionally on SSR; gating (`isLockedForGuest`) only runs client-side in `src/components/chapter/ChapterArena.tsx` line 74 after `useSession()` resolves. As a result, Chapters 3–12 content is present in the HTML/RSC Flight stream for unauthenticated guests, and also causes a `1.58` CLS flash on `/chapter/chapter-3` for guests.
   - `src/app/layout.tsx` lines 63–85 (`buildSearchIndex`) expose all topic titles for Chapters 3–12 in the global client search index for guests.
   - *(Note: In Phase 2 we will safely slim the props passed to `QuestMap` and `NextMoveWidget` to only the summary fields they render—improving homepage payload size without changing any UI or access rules—while leaving server-side auth gating in `chapter/[id]/page.tsx` unchanged per Rule 6.)*

---

## 5. Feature Checklist (To Verify in Phase 1 & Phase 4)

### Auth & Session
- [ ] Google sign-in button triggers NextAuth Google provider flow (`/login`)
- [ ] Email/password sign-in flow + invalid credentials error handling (`/login`)
- [ ] Create account registration + password strength meter + email verification notice (`/login`)
- [ ] Unverified email error + Resend Verification Link flow (`/login`)
- [ ] Forgot Password modal + reset link request (`/login`, `/reset-password`)
- [ ] Email verification page (`/verify-email`)
- [ ] Profile page display, sign out, and session persistence after reload (`/profile`)
- [ ] Guest mode entry (`Continue as guest (Chapters 1–2 are free)`)

### Access Control & Monetization
- [ ] Chapters 1–2 accessible to guests in Learn mode (`/chapter/chapter-1`, `/chapter/ch-2`)
- [ ] Chapters 3–12 show locked screen for guests with Sign In to Unlock link
- [ ] Practice & Traps tabs show lock indicator and open Unlock Modal for guests
- [ ] Barqix Academy `৳200` Offline Pack banner & WhatsApp Inbox link (`https://wa.me/8801618620213?...`) work on Home & Footer

### Chapter Learning Experience
- [ ] All 12 chapters load cleanly via `/chapter/[id]` with 100% of topics, TL;DRs, explanations, code snippets, tables, and diagrams
- [ ] Animated `Learn / Practice / Traps` tabs switch cleanly and sync `?mode=` URL param
- [ ] Left sticky outline with circular SVG progress ring, collapsible sections, and live scroll-spy
- [ ] Reading progress bar tracks scroll position along sticky chapter header
- [ ] `A- / A+` font size control adjusts reading copy size
- [ ] Focus Mode toggle hides left outline and centers reading sheet
- [ ] `J` / `K` keyboard shortcuts and bottom `Previous / Next Topic` buttons jump between topics
- [ ] Topic completion (`✓ সম্পন্ন হয়েছে (+১০ XP)`) updates progress ring, badge, and XP
- [ ] Code block copy button copies snippet and shows `Copied` feedback
- [ ] Slim trap callouts expand/collapse answer on tap; `Show more / Show less` toggles long explanations
- [ ] Chapter Complete (`🏆 চ্যাপ্টার সম্পন্ন (+১০০ XP)`) button + celebration toast + confetti

### Practice, Flashcards & Traps Modes
- [ ] Flashcards flip, next/prev, shuffle, and mastery tracking
- [ ] Inline `ConceptCheckQuiz` ("Test This Concept") answering and instant feedback
- [ ] Traps Mode 3D flip cards, defuse action, and XP award

### Gamification & Persistence
- [ ] Header XP bar, level badge (`LV.X`), and streak flame render accurately
- [ ] XP deduplication prevents duplicate rewards on repeated clicks
- [ ] Progress hydrates from `/api/user/progress` and persists across reloads

### Interactive Widgets
- [ ] Hero **"Defuse the Trap"** 3-round bomb mini-game (start, wire cutting, 15s countdown, pause timer, keyboard 1–4, sound toggle, summary screen)
- [ ] **Algorithm Race** (Bubble vs Selection Sort: start, pause, step, reset, randomize, speed slider, real comparison/swap counters)
- [ ] **Daily CSE Warmup** (deterministic daily question from Ch 1–2, answer feedback, explanation, link to chapter)
- [ ] **4-Bit Binary Lab** (bit toggles, live decimal value, new target, clear)
- [ ] Chapter interactive labs (`OopMemoryLab`, `RecursionLab`, `StackQueueLab`, `GraphTraversalLab`, `SortingLab`, `SqlPlaygroundLab`)

### Global UI, Responsiveness & Accessibility
- [ ] Sticky shrinking navbar + `Ctrl/Cmd+K` Command Palette search
- [ ] Light / Dark mode toggle and `localStorage` persistence
- [ ] Multi-column Footer links, social buttons, and Back-to-Top button
- [ ] Responsive layouts at `360px`, `390px`, `768px`, `1280px`, `1920px` with zero horizontal overflow
- [ ] `prefers-reduced-motion` respected; crisp Bangla + English rendering; `/logo.svg` & `/logo.png` load with zero 404s
