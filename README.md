# CSRecall — Interactive CSE Learning & Interview Prep

**CSRecall** ([www.csrecall.xyz](https://www.csrecall.xyz)) is a free, interactive Computer Science & Engineering (CSE) learning and technical interview preparation platform built for Bangladeshi university students and fresh graduates.

It pairs concise **English technical terminology** with natural **Bangla explanations**, turning 12 core CSE subjects into visual study notes, flashcards, interview traps, quick challenges, and boss fights.

---

## Live Site

- **Website:** [https://www.csrecall.xyz](https://www.csrecall.xyz)
- **Access:** All **12 chapters are 100% free** — Chapters 1–2 are open immediately for guests, and a free sign-in unlocks Chapters 3–12, Boss Fights, and cloud progress sync.

---

## Key Features

- **12 Core CSE Chapters** — **246 topics**, **221 flashcards**, and **241 interview traps** in bilingual Bangla + English format.
- **Three Study Modes per Chapter**
  - **Learn (`শিখুন`):** Visual diagrams, memory maps, syntax-highlighted code blocks, comparison tables, and quick `এক নজরে` summaries.
  - **Practice (`প্র্যাকটিস`):** 3D tap-to-flip rapid revision flashcard decks with shuffle and mastery tracking.
  - **Traps (`ট্র্যাপস`):** Common misconceptions, tricky edge cases, and interview mistakes to defuse.
- **Quick Challenges & Chapter Boss Fights**
  - Auto-graded, untimed **Quick Challenges** with instant feedback and explanations to mark topics complete.
  - **Chapter Boss Fights** (10 questions, pass mark 7/10) that award **+100 XP** once per chapter on first win.
- **Interactive Learning Labs & Widgets**
  - **Defuse the Trap** hero mini-game
  - **Algorithm Race** (Bubble vs. Selection vs. Insertion Sort visualizer)
  - **Daily CSE Warmup** (date-seeded MCQ practice)
  - **4-Bit Binary Lab** (interactive bit-to-decimal explorer)
- **Progress, XP & Trophies** — Track XP, levels, mastered flashcards, defused traps, completed chapters, and trophies synced to MongoDB.
- **Fast Search & Navigation** — Command palette (`Ctrl+K` / `Cmd+K`), reading progress bar, and adjustable font size (`A-` / `A+`).
- **Authentication & Email Flows** — NextAuth.js v5 with **Google OAuth** and **Email/Password**, including email verification and password reset via Nodemailer SMTP.

---

## Curriculum (12 Chapters)

| # | Chapter | Route | Topics | Flashcards | Traps |
| :-: | :--- | :--- | :-: | :-: | :-: |
| 01 | Programming Concepts ও OOP | `/chapter/chapter-1` | 28 | 30 | 26 |
| 02 | Data Structures, Graphs এবং Hashing | `/chapter/ch-2` | 33 | 25 | 27 |
| 03 | Algorithms (অ্যালগরিদম) | `/chapter/chapter-3` | 16 | 15 | 25 |
| 04 | HTML, CSS এবং Tailwind CSS-এর মূল ভিত্তি | `/chapter/ch-4` | 25 | 15 | 25 |
| 05 | Core JavaScript এবং Runtime Fundamentals | `/chapter/chapter-5` | 19 | 15 | 19 |
| 06 | MERN, React, Node.js এবং Next.js | `/chapter/ch-6` | 14 | 15 | 20 |
| 07 | Computer Networks | `/chapter/chapter-7` | 17 | 12 | 15 |
| 08 | AI, Data Science & Machine Learning | `/chapter/chapter-8` | 21 | 20 | 23 |
| 09 | Operating Systems ও Core Architecture | `/chapter/chapter-9` | 10 | 20 | 10 |
| 10 | বেসিক Software Security | `/chapter/chapter-10` | 11 | 9 | 14 |
| 11 | Software Engineering Practices এবং Core Concepts | `/chapter/chapter-11` | 25 | 35 | 26 |
| 12 | Database Management Systems (DBMS) ও SQL | `/chapter/ch-12` | 27 | 10 | 11 |

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack, React 19, TypeScript 5)
- **Styling & Motion:** [Tailwind CSS 4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide Icons](https://lucide.dev/), [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
- **State Management:** [Zustand](https://zustand.docs.pmnd.rs/) (optimistic client state synced with MongoDB)
- **Database:** [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
- **Auth:** [NextAuth.js v5](https://authjs.dev/) (JWT sessions, Google OAuth, Credentials with `bcryptjs`)
- **Email:** [Nodemailer](https://nodemailer.com/) (SMTP email verification & password reset)
- **Validation:** [Zod](https://zod.dev/)
- **Analytics:** `@vercel/analytics`, `@vercel/speed-insights`
- **Testing:** Node.js native test runner (`node --test`)

---

## Getting Started

### 1. Prerequisites

- **Node.js 20+**
- **MongoDB** (local instance or MongoDB Atlas cluster)

### 2. Clone & Install

```bash
git clone https://github.com/JohnAricsson/csrecall.git
cd csrecall
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/csrecall?retryWrites=true&w=majority

# Auth & Canonical App URL
AUTH_SECRET=your_super_secret_min_32_characters_here
AUTH_URL=https://www.csrecall.xyz
NEXTAUTH_URL=https://www.csrecall.xyz
NEXT_PUBLIC_APP_URL=https://www.csrecall.xyz

# Google OAuth (Optional)
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

# SMTP Email (Verification & Password Reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
EMAIL_FROM=CSRecall <your-email@gmail.com>
```

> **Gmail tip:** Enable 2-Step Verification and use a 16-character **App Password** for `SMTP_PASSWORD` (not your regular Gmail password).

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Build the production bundle with Turbopack |
| `npm run start` | Run the compiled production server |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run automated unit tests (`node --test tests/**/*.test.mjs`) |

---

## Project Structure

```text
csrecall/
├── public/                     # Static brand assets (logo.svg, logo.png, icon.svg)
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # Auth & user progress API route handlers
│   │   ├── chapter/[id]/       # Dynamic chapter study arena (SSG for Ch 1–2)
│   │   ├── login/              # Sign in & create account
│   │   ├── profile/            # Profile, XP, level roadmap & trophies
│   │   ├── reset-password/     # Password reset page
│   │   ├── verify-email/       # Email verification status page
│   │   ├── robots.ts           # Dynamic /robots.txt
│   │   ├── sitemap.ts          # Dynamic /sitemap.xml
│   │   ├── layout.tsx          # Root layout & global metadata
│   │   └── page.tsx            # Homepage, hero, labs & chapter map
│   ├── components/
│   │   ├── auth/               # Auth modals & login visuals
│   │   ├── chapter/            # ChapterArena, LearnMode, PracticeMode, TrapsMode
│   │   ├── dashboard/          # HeroSection, QuestMap, DefuseTrapGame, labs
│   │   ├── interactive/        # Topic-specific interactive visual modules
│   │   ├── shell/              # Navbar, Footer, CommandPalette, Providers
│   │   └── ui/                 # Shared UI primitives & motion components
│   ├── data/
│   │   ├── chapters/           # 12 chapter JSON curricula
│   │   └── challenges/         # Per-chapter Quick Challenge & Boss Fight pools
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # DB connector, Zod schemas, SEO/auth/game helpers
│   ├── models/                 # Mongoose User model
│   ├── stores/                 # Zustand progress & XP store
│   ├── auth.ts                 # NextAuth.js v5 configuration
│   └── proxy.ts                # Next.js 16 route proxy (middleware)
├── tests/                      # Unit & data integrity tests
└── package.json
```

---

## Security & Data Integrity

- **Server-Side Protection:** Locked chapter challenge & boss fight pools (Chapters 3–12) are gated on the server and never leaked to unauthenticated guests.
- **Validated Curricula:** Chapter JSON files are validated against Zod schemas and checked for byte-level integrity in `npm test`.
- **Idempotent XP:** Boss Fight and progress rewards are deduplicated so refreshing or double-clicking cannot award duplicate XP.
- **No Secret Exposure:** Password hashing (`bcryptjs`), reset tokens, and email verification run strictly on the server.

---

## License

MIT © 2026 CSRecall
