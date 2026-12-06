# Ayush Anil Singh — Portfolio

Component-based React + TypeScript + Vite migration of the original single-file portfolio (`reference/original-portfolio.html`), preserving the exact visual design, typography, animations, and Three.js WebGL background, paired with private PostHog analytics.

---

## Project Structure

```text
Portfolio/
├── reference/
│   └── original-portfolio.html       # Exact SHA-256 preserved backup of the original HTML
├── public/
│   └── assets/
│       ├── portrait.webp             # Extracted hero portrait (597×911 WebP)
│       └── project-images/
│           ├── tpo-connect.jpg       # Extracted TPO Connect screenshot (1100×619 JPEG)
│           └── rmos.jpg              # Extracted RMOS screenshot (1100×619 JPEG)
├── src/
│   ├── components/
│   │   ├── Footer.tsx
│   │   ├── Marquee.tsx
│   │   ├── Navbar.tsx
│   │   ├── ProjectCard.tsx
│   │   └── SectionHeading.tsx
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Skills.tsx
│   │   ├── Projects.tsx
│   │   ├── Leadership.tsx
│   │   ├── Education.tsx
│   │   └── Contact.tsx
│   ├── hooks/
│   │   ├── useScrollAnimations.ts
│   │   ├── useSectionEngagement.ts
│   │   └── useThreeBackground.ts
│   ├── lib/
│   │   ├── analytics.ts
│   │   ├── analytics.test.ts
│   │   ├── sectionEngagement.ts
│   │   ├── sectionEngagement.test.ts
│   │   └── sections.ts
│   ├── styles/
│   │   └── global.css
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .gitignore
├── ANALYTICS_SETUP.md
├── MIGRATION_NOTES.md
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vercel.json
└── vite.config.ts
```

---

## Technologies Used

- **React 19** + **React DOM 19**
- **TypeScript 6.0** (`strict: true`)
- **Vite 8** + `@vitejs/plugin-react`
- **Three.js** (`three` + `@types/three`) for the fixed WebGL studio-lit 3D geometry background
- **PostHog** (`posthog-js` + `@posthog/react`) for private web/product analytics, heatmaps, and privacy-masked session replay
- **Vitest** + **jsdom** for unit testing analytics and engagement tracking logic
- **ESLint** + **typescript-eslint** for static linting

---

## Installation

```bash
npm install
```

---

## Environment Configuration

Copy `.env.example` to `.env.local` (which is gitignored and must never be committed):

```env
VITE_POSTHOG_PROJECT_TOKEN=
VITE_POSTHOG_HOST=
VITE_POSTHOG_ENABLE_DEV=false
VITE_POSTHOG_REPLAY_SAMPLE_RATE=1.0
```

- **Local development default:** Analytics is **disabled** during `npm run dev` unless `VITE_POSTHOG_ENABLE_DEV=true` is explicitly set AND valid token + host values are provided.
- **Missing credentials:** The portfolio renders and operates normally with zero PostHog network requests if `VITE_POSTHOG_PROJECT_TOKEN` or `VITE_POSTHOG_HOST` is omitted.
- **Security:** `VITE_POSTHOG_PROJECT_TOKEN` is PostHog's public client ingestion token. Never place private PostHog Personal API Keys or service secrets in frontend `.env` files.

---

## Local Development, Verification & Build

```bash
# Start dev server
npm run dev

# TypeScript type checking
npm run typecheck

# ESLint check
npm run lint

# Run unit tests
npm test

# Create production build in dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Analytics Event Architecture

1. **Pageviews & Sessions (SPA-configured):**
   - `capture_pageview: { path: true, search: true, hash: false }` ensures hash anchor navigation (`#about`, `#projects`, etc.) does not create duplicate `$pageview` events on this single-page portfolio.
   - `capture_pageleave: 'if_capture_pageview'` records `$pageleave` and scroll depth metrics when visitors exit.
2. **Click Analytics (`$autocapture` + stable identifiers):**
   - Important interactive elements carry `data-analytics-id` and `data-ph-capture-attribute-*` attributes (`analytics-id`, `section`, `channel`, `project`, `role`, `target-section`).
   - PostHog autocapture records clicks without firing duplicate custom click events.
3. **Section Engagement & Dwell Time:**
   - Tracked via `IntersectionObserver` across all 7 sections (`hero`, `about`, `skills`, `projects`, `leadership`, `education`, `contact`).
   - Uses a `0.5` visibility threshold with tall-section resilience (`viewportShare >= 0.5` when `sectionHeight > viewportHeight`, such as `Projects` on mobile viewports), selecting only a single active section at a time.
   - Pauses on `document.hidden` (`visibilitychange`), resumes when returning, and flushes on section change, tab hide, or `pagehide` without duplicate emissions or per-second polling.
   - Emits:
     - `portfolio_section_reached` (once per section per page load, with `time_to_reach_seconds`).
     - `portfolio_section_dwell` (`section_id`, `section_name`, `section_index`, `duration_seconds`, `duration_ms`, `visibility_threshold`, `visit_number`, `time_since_session_start_seconds`, `flush_reason`).
   - **Important distinction:** Section dwell reflects *foreground viewport visibility* while the tab is active, not guaranteed human reading attention.
4. **Heatmaps & Session Recordings:**
   - Configured with `capture_heatmaps: true`, `person_profiles: 'identified_only'` (never calling `identify()`), `mask_personal_data_properties: true`, `session_recording.maskAllInputs: true`, password/email/tel input masking, and `ph-no-capture` / `ph-mask` / `ph-ignore-input` exclusion classes.

---

## Where to Access Analytics

Analytics are **private** and separate from the portfolio website. There is no public analytics page or admin UI on this site. Log in directly to your personal PostHog account (`https://us.posthog.com` or `https://eu.posthog.com`) to view dashboards, heatmaps, and session recordings. See [ANALYTICS_SETUP.md](./ANALYTICS_SETUP.md) for full configuration and report recipes.

---

## Deployment on Vercel

1. Push the repository to your Git provider (only when ready and approved).
2. Import the project in Vercel:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Production** Environment Variables in **Vercel Project Settings → Environment Variables**:
   - `VITE_POSTHOG_PROJECT_TOKEN`: your PostHog project token (`phc_...`)
   - `VITE_POSTHOG_HOST`: `https://us.i.posthog.com` (or `https://eu.i.posthog.com`)
   - `VITE_POSTHOG_REPLAY_SAMPLE_RATE`: `1.0` (or lower, e.g. `0.5`)
   *(Keep `VITE_POSTHOG_ENABLE_DEV` unset or `false`.)*
4. `vercel.json` is pre-configured to route SPA fallback requests to `/index.html` while preserving static `/assets/*` files.
