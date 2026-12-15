# Architecture

```
D:\My portfolio
├─ content/portfolio.json      ← single source of confirmed content (seed + frontend fallback)
├─ backend/                    ← Django 6 + DRF API, admin, SQLite (dev) / PostgreSQL (prod)
├─ frontend/                   ← React 19 + TypeScript + Vite 8 + Tailwind 4 + three.js (R3F)
├─ docs/                       ← this folder
├─ docker-compose.yml          ← postgres + gunicorn API + nginx static frontend
├─ render.yaml                 ← Render blueprint for the API
└─ .github/workflows/ci.yml    ← backend + frontend checks
```

## Data flow

1. `content/portfolio.json` holds only confirmed information. `python manage.py seed_portfolio` loads it into the database idempotently (re-running updates rows; it never deletes edits made only in the admin to fields it does not manage).
2. Everything is then edited in the Django admin (`/control-room/` by default; change with `DJANGO_ADMIN_URL`).
3. The frontend calls `GET /api/v1/portfolio/`: one response with settings, profile, published projects, skills, visible achievements, experience, community and timeline.
4. If the API is unreachable, slow (>10 s) or returns a malformed payload, the frontend uses the same JSON file bundled at build time, so the site never shows an empty shell. The two sources stay in sync because both come from one file.

## Backend apps (`backend/apps/`)

| App | Responsibility |
| --- | --- |
| `core` | `SiteSettings` singleton (feature toggles: intro, explore mode, assistant, resume visibility, terminal, contact form, experience/community), `/health/`, `/api/v1/settings/`, `/api/v1/portfolio/`, upload validators (size and magic-byte checks), safe exception handler, throttles, the `seed_portfolio` command |
| `profiles` | `Profile` (public fields + private `admin_notes`), `SocialLink` |
| `projects` | `Technology`, `Project` (publish flag, `needs_review`, features marked implemented/planned, optional URLs), `ProjectScreenshot`; filter by category/technology/featured |
| `skills` | `Skill` with branch + status (`practiced`, `used_in_projects`, `learning`, `exploring`). There are no percentages anywhere. |
| `achievements` | `Achievement` with optional date, certificate file and verification URL |
| `experience` | `Experience`, `Community`, `TimelineEvent` |
| `contact` | `ContactMessage`. Create-only endpoint: honeypot, length and link limits, throttled. Messages are visible only in the admin. |
| `analytics` | Aggregated daily counters for an allowlist of event names. No IPs, no cookies, no user identifiers. |
| `assistant` | RONIN AI: deterministic FAQ over public data, optionally Gemini via server-side key |

### Public API (`/api/v1/`)

`settings/`, `portfolio/`, `profile/`, `projects/` (+ `projects/<slug>/`), `skills/`, `achievements/`, `experience/`, `community/`, `timeline/`, `contact/` (POST), `assistant/` (POST), `analytics/event/` (POST), `schema/`, `docs/` (ReDoc).

All read endpoints are read-only and return only published/visible rows. Nothing private (contact messages, admin notes, unpublished projects, `needs_review`) is serialized.

### Security

- `SECRET_KEY` is required when `DEBUG` is off; the process refuses to start without it.
- Production: HSTS, SSL redirect, secure cookies, `X-Frame-Options: DENY`, and a strict nonce-based CSP via Django's built-in `ContentSecurityPolicyMiddleware`. ReDoc gets a narrow override.
- CORS applies only to `/api/` and only to configured origins.
- Throttles: anon 300/h, contact 5/h, assistant 30/h, analytics 120/h (configurable).
- Uploads: size limits plus a file-signature check (images, PDF).
- The admin lives at a non-default path. Use a strong password, and put it behind your host's access controls if available.
- **RONIN AI:** the key never leaves the server. Input is limited to 2–500 characters, control characters are stripped, and the visitor's text is passed as clearly delimited untrusted data. The system prompt forbids following instructions inside it. The model sees only public portfolio data and has no tools. If Gemini is missing or fails, it falls back to the FAQ.
- **Terminal:** a fixed table of predefined commands. Input is never evaluated or sent anywhere.

## Frontend (`frontend/src/`)

| Folder | Contents |
| --- | --- |
| `pages/` | `Home` (all sections; deep links `/profile`, `/skills`, `/projects`, `/achievements`, `/journey`, `/contact` scroll to their section), `Explore` (lazy), `NotFound` |
| `components/sections/` | Hero, PlayerProfile, SkillTree, MissionArchive (+MissionArt), TrophyRoom, JourneyLog, Communication |
| `components/intro/` | "System Awakening" sequence (GSAP) |
| `components/transitions/` | Dawn Swordswoman / Shadow Maiden theme transitions (lazy chunk, prefetched on idle) |
| `components/layout/` | Nav, NavWipe (katana wipe between sections), ControlDock, KatanaScrollIndicator, Footer |
| `components/terminal/`, `components/assistant/` | Terminal and RONIN AI |
| `scenes/` | The persistent WebGL world: sky, sun, mountains, water, torii, lanterns, katana, embers, petals, avatar |
| `explore/` | The Developer Realm scene and player state |
| `stores/useAppStore.ts` | Zustand: persisted preferences (theme, quality, sound, volume, reduced motion, found crests) and session UI state |
| `services/api.ts` | Fetch wrapper with timeout and typed errors |
| `utils/quality.ts` | Quality tiers and auto-detection |

### Rendering strategy

- One fixed full-viewport `<Canvas>` sits behind the page. Scroll progress drives camera keyframes and the sunrise/sunset. The page never hijacks scrolling.
- three.js, R3F and postprocessing load **lazily**. The first paint is HTML/CSS plus a static SVG backdrop, which is also the "Static" quality tier and the no-WebGL fallback.
- Quality tiers (`ultra`, `balanced`, `performance`, `static`) set DPR, particle counts, reflections, shadows and post-processing. A frame-time watchdog (`FrameBudget` in `scenes/HeroScene.tsx`) steps quality down one tier when frames stay slower than about 24 fps, and to static if even Performance is unusable. A failed 3D chunk or a lost WebGL context falls back to the static backdrop. Error boundaries keep any failure local.
- Rendering pauses while the tab is hidden.

### SEO

`scripts/prerender.mjs` runs after `vite build`. For each route it writes `dist/<route>/index.html` with its own title, description and canonical URL, plus the full portfolio content as semantic HTML. React replaces that HTML on mount. It also writes `sitemap.xml` and `robots.txt`. `index.html` carries Open Graph/Twitter tags and Person JSON-LD; `/projects` adds `SoftwareSourceCode` JSON-LD. Set `VITE_SITE_URL` at build time.
