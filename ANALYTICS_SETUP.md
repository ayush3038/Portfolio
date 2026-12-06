# Private PostHog Analytics Setup Guide

This guide explains how to configure your private PostHog project and build the 9 saved reports for your portfolio.

> **Important:** The portfolio code already contains the client instrumentation (`src/lib/analytics.ts`, `src/hooks/useSectionEngagement.ts`, and `data-ph-capture-attribute-*` tags). Nothing is sent until you add your PostHog project token and host in production environment variables.

---

## 1. Create & Configure Your PostHog Project

1. Sign in to your private PostHog account (`https://us.posthog.com` for US Cloud or `https://eu.posthog.com` for EU Cloud) and create a dedicated project (e.g., `Portfolio`).
2. Copy your **Project API Key / Token** (`phc_...`) and **Ingest Host** (`https://us.i.posthog.com` or `https://eu.i.posthog.com`) from **Project Settings → Project Variables**.
3. Under **Project Settings → Authorized URLs (Toolbar & Heatmaps)**, add:
   - Your production domain (e.g., `https://your-domain.vercel.app`)
   - Optional local preview URL (`http://localhost:4173`) if testing locally
4. Enable features in **Project Settings**:
   - **Web Analytics:** Enabled by default with `$pageview` and `$pageleave`.
   - **Autocapture:** Ensure **Autocapture** is enabled.
   - **Heatmaps:** Enable **Capture heatmaps** in Project Settings → Heatmaps (and Toolbar).
   - **Session Replay:** Enable **Record user sessions** in Project Settings → Replay if desired. Keep input masking enabled (`maskAllInputs: true` is enforced by `src/lib/analytics.ts`).
5. **Plan & Feature Notes (PostHog Cloud):**
   - PostHog's free tier includes generous monthly quotas for Product/Web Analytics events, Session Replay recordings, and Heatmaps, though high-traffic sites exceeding free monthly limits require a paid plan or lower `VITE_POSTHOG_REPLAY_SAMPLE_RATE` (e.g., `0.25`).
   - **Verification rule:** Heatmaps and Session Recordings can only be confirmed as active once your site is deployed with real credentials, the project settings above are enabled, and at least one live session is ingested into PostHog.

---

## 2. Environment Variables (Local vs Production)

Never commit `.env.local` or secret API keys.

- **Local testing (optional):** Create `.env.local`:
  ```env
  VITE_POSTHOG_PROJECT_TOKEN=phc_your_token
  VITE_POSTHOG_HOST=https://us.i.posthog.com
  VITE_POSTHOG_ENABLE_DEV=true
  VITE_POSTHOG_REPLAY_SAMPLE_RATE=1.0
  ```
- **Production (Vercel → Project Settings → Environment Variables):**
  - `VITE_POSTHOG_PROJECT_TOKEN=phc_your_token`
  - `VITE_POSTHOG_HOST=https://us.i.posthog.com` (or `https://eu.i.posthog.com`)
  - `VITE_POSTHOG_REPLAY_SAMPLE_RATE=1.0`

---

## 3. Event Reference Emitted by the Portfolio

| Event | Trigger | Key Properties |
| --- | --- | --- |
| `$pageview` | Initial visit (hash changes ignored) | `$current_url`, `$referrer`, `$referring_domain`, `$device_type`, `$browser`, `$geoip_country_name` |
| `$pageleave` | Leaving page / closing tab | `$prev_pageview_max_scroll_percentage`, `$prev_pageview_duration` |
| `$autocapture` | Clicks on links/buttons | Element attributes: `analytics-id`, `section`, `channel`, `project`, `role`, `target-section` |
| `portfolio_section_reached` | First time a section reaches `>= 50%` visibility in a visit | `section_id`, `section_name`, `section_index`, `time_to_reach_seconds`, `sections_reached_count` |
| `portfolio_section_dwell` | Leaving a section, hiding tab, or `pagehide` (`>= 250ms`) | `section_id`, `section_name`, `section_index`, `duration_seconds`, `duration_ms`, `visibility_threshold`, `visit_number`, `time_since_session_start_seconds`, `flush_reason` |

> **Measurement Caveat:** `portfolio_section_dwell` measures active foreground viewport visibility (`!document.hidden`), not guaranteed eye contact or active reading.

---

## 4. Saved Reports to Create in Your PostHog Dashboard

Create a private Dashboard (e.g., **Portfolio Analytics**) and save the following 9 insights/views:

### 1. Traffic Overview
- **Where:** **Web Analytics** tab (built-in) + custom Trends insights.
- **Metrics:** Total Visitors (`$pageview` unique users), Unique Sessions (`$session_id` count distinct), Total Pageviews (`$pageview` total count), Average Session Duration (`$session_duration`), Returning vs New visitors (cohort or first-seen breakdown), Device (`$device_type`), Browser (`$browser`), Country (`$geoip_country_name`).

### 2. Visitor Trends by Day and Hour
- **Insight 2a (Daily):** **Trends** → Series: `$pageview` (Unique users & Total count) → Interval: **Day**.
- **Insight 2b (Hourly):** **Trends** → Series: `$pageview` → Interval: **Hour** (or SQL/HogQL breakdown by `toHour(timestamp)` and `toDayOfWeek(timestamp)` for hour-of-day and day-of-week heat patterns).

### 3. Click Performance
- **Insight:** **Trends** → Series: `$autocapture` where `$event_type = 'click'` and `analytics-id` is set.
- **Breakdown:** By `analytics-id` (or `attr__data-analytics-id`) and `section` (PostHog promotes `data-ph-capture-attribute-analytics-id` and `data-ph-capture-attribute-section` onto `$autocapture` event properties automatically). You can also create PostHog **Actions** per `analytics-id`.
- **Aggregations:** Add both **Total count** (total clicks) and **Unique users** (or formula `unique_users_clicking / total_unique_visitors` for interaction percentage).

### 4. Section-Wise Dwell Time
- **Insight:** **Trends** → Series: `portfolio_section_dwell`.
- **Math:** **Property value → Average** of `duration_seconds` (for average dwell time) and **Property value → Sum** of `duration_seconds` (for total engagement time).
- **Breakdown:** By `section_name` (or `section_id`).
- **Tip:** Filter or compare `Projects` vs `About` directly on the same chart.

### 5. Section Views and Engagement
- **Insight 5a (Views & Skips):** **Trends** → Series: `portfolio_section_reached` → **Unique users** → Breakdown by `section_name`. Sections with the lowest unique reach are skipped most frequently.
- **Insight 5b (Contact Reach Funnel):** **Funnel** → Step 1: `portfolio_section_reached` (`section_id = hero`) → Step 2: `portfolio_section_reached` (`section_id = contact`). Shows the exact percentage of visitors reaching Contact.
- **Insight 5c (Time Before Reaching Contact):** **Trends** → Series: `portfolio_section_reached` where `section_id = 'contact'` → Math: **Median / Average** of `time_to_reach_seconds`.

### 6. Traffic Sources
- **Insight:** **Trends** → Series: `$pageview` (Unique users).
- **Breakdown:** `$referring_domain` (and secondary insights for `utm_source` / `utm_medium` / `$referrer`).

### 7. Session Recordings
- **Where:** **Session Replay** tab in PostHog.
- **Filters:** Filter by recordings containing `portfolio_section_reached` (`section_id = projects`), rage clicks, or specific referrers. All `<input>` values are masked client-side.

### 8. Scroll and Click Heatmaps
- **Where:** **Heatmaps** tab in PostHog (or launch the **PostHog Toolbar** on your deployed URL).
- **Views:**
  - **Clickmap:** Displays clicks on hero CTAs, navbar, project cards, and contact buttons.
  - **Scrollmap:** Powered by `$pageleave` scroll depth (`$prev_pageview_max_scroll_percentage`) to show how far down visitors scroll.

### 9. Contact Link Engagement
- **Insight:** **Trends** → Series: `$autocapture` filtered to `section = 'contact'` (or `analytics-id` in `['contact-email-primary', 'contact-github-link', 'contact-linkedin-link', 'contact-email-button', 'hero-contact-me']`).
- **Breakdown:** By `analytics-id` and `channel`, showing both **Total count** and **Unique users**.
