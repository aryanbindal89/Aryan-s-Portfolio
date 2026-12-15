<div align="center">

<img src="docs/assets/banner.jpg" alt="Aryan Agrawal — Beyond the Code: the hero scene split by a katana cut into the dark and light themes" width="100%" />

<br />

<img src="frontend/public/favicon.svg" width="64" alt="AA crest" />

# Beyond the Code

**The interactive 3D portfolio of Aryan Agrawal**<br />
<sub>Full-Stack Developer · AI Explorer · Cybersecurity Learner · B.Tech CSE, GLA University</sub>

<br />

[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
<br />
[![Django](https://img.shields.io/badge/Django_6-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com)
[![DRF](https://img.shields.io/badge/REST_Framework-A30000?style=for-the-badge&logo=django&logoColor=white)](https://www.django-rest-framework.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![GSAP](https://img.shields.io/badge/GSAP-0AE448?style=for-the-badge&logo=greensock&logoColor=black)](https://gsap.com)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)

![Django tests](https://img.shields.io/badge/Django_tests-28_passing-2ea44f?style=flat-square)
![Vitest](https://img.shields.io/badge/Vitest-20_passing-2ea44f?style=flat-square&logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright_e2e-30_passing-2ea44f?style=flat-square&logo=playwright&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0_problems-2ea44f?style=flat-square&logo=eslint&logoColor=white)
![npm audit](https://img.shields.io/badge/npm_audit-0_vulnerabilities-2ea44f?style=flat-square&logo=npm&logoColor=white)
![pip-audit](https://img.shields.io/badge/pip--audit-0_vulnerabilities-2ea44f?style=flat-square&logo=python&logoColor=white)

[**Features**](#-features) · [**Screenshots**](#-gallery) · [**Architecture**](#-architecture) · [**Quick start**](#-quick-start) · [**Testing**](#-testing) · [**Deploy**](#-deployment) · [**Docs**](#-documentation)

</div>

---

## 🗡️ What is this?

A portfolio that feels like the opening of an anime. A real-time **three.js** world sits behind the page: a torii gate at sunrise, a katana, reflective water, drifting embers and sakura. You scroll through it into an **RPG-style skill tree**, a **manga-panel mission archive**, a trophy room and a sword-shaped timeline.

Switching the theme isn't a toggle; it's a scene. A swordswoman cuts the night and it **shatters like glass**. A shrine maiden pulls a **silk cloth of night** across the world, and it burns away into embers.

<div align="center">
  <img src="docs/assets/theme-transitions.gif" alt="Animated: dark theme, the Dawn Swordswoman shatters the screen into light, then the Shadow Maiden pulls dark silk back over it" width="80%" />
  <br /><sub><i>Theme transitions: Dawn Swordswoman (dark → light) and Shadow Maiden (light → dark)</i></sub>
</div>

> **Honest by design:** every skill, project and achievement shown is confirmed information. There are no invented metrics, no skill percentages, no fake links; empty fields are simply hidden. Content is managed in a Django admin.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🎬 Cinematic intro
"System Awakening": real loading steps → AA crest → 3D crimson sun rises → one katana slash splits the screen. Skippable with <kbd>Esc</kbd>, shown once per session, off with reduced motion, and it always finishes on time even on slow devices.

</td>
<td width="50%" valign="top">

### 🌅 Live 3D world
A procedural torii, lanterns, ridged mountains, a reflective water plane, a hand-modelled katana with a moving glint, GPU embers, instanced petals and bloom. The camera follows scroll and pointer, and the sun sets as you reach the contact section.

</td>
</tr>
<tr>
<td valign="top">

### 🌳 RPG skill tree
**38 skills** across six branches, each with an honest status: *Practiced · Used in Projects · Currently Learning · Exploring*. A radial tree on desktop, tabs on mobile, and a full text view for screen readers.

</td>
<td valign="top">

### 🗂️ Mission Archive
A manga-style bento grid of projects with halftone art. Each card **splits open along a blade cut**, only one at a time; <kbd>Esc</kbd> closes it.

</td>
</tr>
<tr>
<td valign="top">

### 🗺️ Explore mode: *The Developer Realm*
An optional, lazy-loaded 3D world with six locations. Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or a touch joystick, with a mini-map and teleport list. Nothing locks your mouse.

</td>
<td valign="top">

### ⌨️ Terminal
Open with <kbd>`</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd>. Predefined commands only: `help` `about` `skills` `projects` `achievements` `contact` `github` `theme` `resume` `explore` `clear`, plus a few hidden ones 🥚.

</td>
</tr>
<tr>
<td valign="top">

### 🤖 RONIN AI
A portfolio assistant grounded **only** in public data. The API key stays server-side, input is validated and rate-limited, and it resists prompt injection. A built-in FAQ mode means no paid API is required.

</td>
<td valign="top">

### ⚙️ Adaptive graphics
**Ultra · Balanced · Performance · Static.** Auto-detected, then stepped down by a frame-time watchdog when the device struggles. There's a WebGL-free fallback, and a lost GPU context never breaks the page.

</td>
</tr>
<tr>
<td valign="top">

### ♿ Accessible
Keyboard-first, with visible focus, a skip link, labelled dialogs, live regions, `prefers-reduced-motion` support plus a manual toggle, and sound **off by default** (all sounds synthesised, no audio files).

</td>
<td valign="top">

### 🔎 SEO-ready
Prerendered HTML for every route, per-route titles and canonical URLs, Open Graph and Twitter cards, `sitemap.xml`, `robots.txt`, and Person + SoftwareSourceCode JSON-LD.

</td>
</tr>
</table>

---

## 🖼️ Gallery

<table>
<tr>
<td width="50%"><img src="docs/screenshots/hero-midnight.jpg" alt="Hero, Midnight Ascension theme" /><p align="center"><sub><b>Midnight Ascension</b>: dark hero</sub></p></td>
<td width="50%"><img src="docs/screenshots/hero-celestial.jpg" alt="Hero, Celestial Ronin theme" /><p align="center"><sub><b>Celestial Ronin</b>: light hero</sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/intro.jpg" alt="Intro sequence: the katana slash" /><p align="center"><sub>Intro: the katana slash</sub></p></td>
<td><img src="docs/screenshots/profile.jpg" alt="Player profile with avatar" /><p align="center"><sub><code>SYS.PROFILE</code>: player profile</sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/skill-tree.jpg" alt="Skill tree" /><p align="center"><sub><code>SYS.LOADOUT</code>: skill tree</sub></p></td>
<td><img src="docs/screenshots/skill-tree-light.jpg" alt="Skill tree in light theme" /><p align="center"><sub>Skill tree in the light theme</sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/mission-archive.jpg" alt="Mission archive" /><p align="center"><sub><code>MISSION.ARCHIVE</code>: manga bento grid</sub></p></td>
<td><img src="docs/screenshots/mission-open.jpg" alt="Mission card split open" /><p align="center"><sub>A mission card cut open</sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/journey.jpg" alt="Journey timeline" /><p align="center"><sub><code>JOURNEY.LOG</code>: sword timeline</sub></p></td>
<td><img src="docs/screenshots/contact.jpg" alt="Contact section at sunset" /><p align="center"><sub><code>COMMUNICATION.CHANNEL</code>: contact at sunset</sub></p></td>
</tr>
<tr>
<td><img src="docs/screenshots/terminal.jpg" alt="Developer terminal" /><p align="center"><sub>Developer terminal</sub></p></td>
<td><img src="docs/screenshots/explore-mode.jpg" alt="Explore mode" /><p align="center"><sub>Explore mode: <i>The Developer Realm</i></sub></p></td>
</tr>
</table>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser["🌐 Browser"]
        UI["React 19 + TypeScript<br/>sections · terminal · RONIN UI"]
        GL["Three.js / R3F<br/>3D world · shaders"]
        TR["GSAP<br/>intro · theme transitions"]
        ST[("Zustand<br/>theme · quality · sound")]
        UI --- GL
        UI --- TR
        UI --- ST
    end

    subgraph Static["☁️ Vercel / Netlify"]
        PR["Prerendered HTML<br/>per route + sitemap"]
        JS["Code-split bundles<br/>3D loaded lazily"]
    end

    subgraph API["🐍 Django on Render / Railway"]
        DRF["REST API /api/v1"]
        ADM["Admin panel<br/>(content management)"]
        AI["RONIN AI service<br/>FAQ + optional Gemini"]
        DB[("PostgreSQL")]
        DRF --> DB
        ADM --> DB
        AI --> DB
    end

    CF["content/portfolio.json<br/>confirmed content"]

    PR --> UI
    JS --> UI
    UI -- "GET /portfolio/" --> DRF
    UI -- "POST /contact/ · /assistant/" --> DRF
    DRF --> AI
    AI -. "server-side key" .-> GEM["Google Gemini<br/>(optional)"]
    CF -- "seed_portfolio" --> DB
    CF -- "offline fallback" --> UI
```

<details>
<summary><b>🧬 Data model</b> (click to expand)</summary>

```mermaid
erDiagram
    PROFILE ||--o{ SOCIAL_LINK : has
    PROJECT }o--o{ TECHNOLOGY : "built with"
    PROJECT ||--o{ SCREENSHOT : shows
    SKILL }o--o{ PROJECT : "used in"

    PROFILE {
        string full_name
        text biography
        file resume "optional"
        text admin_notes "private"
    }
    PROJECT {
        int mission_number
        string title
        json features "implemented or planned"
        url github_url "hidden if empty"
        bool is_published
        bool needs_review "private"
    }
    SKILL {
        string name
        enum branch "6 branches"
        enum status "practiced, used, learning, exploring"
    }
    ACHIEVEMENT {
        string title
        date date "optional"
        file certificate "optional"
    }
    CONTACT_MESSAGE {
        string name
        email email
        text message "admin-only"
    }
    SITE_SETTINGS {
        bool intro_enabled
        bool explore_mode_enabled
        bool assistant_enabled
        bool resume_visible
    }
```

</details>

<details>
<summary><b>🤖 How RONIN AI answers a question</b> (click to expand)</summary>

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant F as Frontend
    participant A as Django /assistant/
    participant K as Knowledge (public data only)
    participant G as Gemini (optional)

    V->>F: "Tell me about AIChat"
    F->>A: POST {message}
    A->>A: throttle (30/h) · validate 2–500 chars · strip control chars
    A->>K: build context from published content
    alt GEMINI_API_KEY set
        A->>G: system rules + context + visitor text (delimited as untrusted)
        G-->>A: grounded answer
    else no key / error / timeout
        A->>A: deterministic FAQ match
    end
    A-->>F: {answer, source}
    F-->>V: answer
    Note over F: If the API is unreachable,<br/>the same FAQ runs in the browser.
```

</details>

---

## 🎞️ Motion design

Real timings from the code. Both transitions lock the theme control, can be skipped with <kbd>Esc</kbd>, keep your scroll position, and clean up every GPU resource afterwards.

```mermaid
gantt
    title Dawn Swordswoman — dark → light (seconds)
    dateFormat x
    axisFormat %S.%L s
    section Cover
    Dark glass pane       : 0, 700
    section Character
    Steps out of shadow   : 450, 1450
    Blade glint           : 1900, 2350
    Katana cut            : crit, 2450, 2600
    section World
    Theme switches        : milestone, 2600, 2600
    Glass cracks open     : 2620, 2900
    Shards fly and fade   : 3150, 4300
    Light settles         : 3900, 4800
```

```mermaid
gantt
    title Shadow Maiden — light → dark (seconds)
    dateFormat x
    axisFormat %S.%L s
    section Character
    Glides in             : 0, 900
    Grips the silk        : 750, 1200
    Walks across pulling  : crit, 1150, 3150
    section World
    Theme switches        : milestone, 3150, 3150
    Silk settles          : 3150, 3650
    Burns into embers     : 3350, 4450
```

Full storyboards and character concepts: [docs/animation-storyboard.md](docs/animation-storyboard.md).

---

## 🌳 Skill map

The live site shows these as an interactive tree. Statuses come from the admin and are never shown as percentages.

```mermaid
mindmap
  root((Aryan's<br/>Loadout))
    Full-Stack
      React ✦
      Django ✦
      TypeScript
      REST APIs
      Tailwind CSS
    Programming
      Python ✦
      C / C++
      Java
      DSA
    AI
      Generative AI ✦
      Gemini API ✦
      Prompt Engineering
      Machine Learning ◔
      Agentic AI ◔
    Cybersecurity
      Kali Linux
      CTF Participation
      Web App Security ◔
      Network Security ◔
      OSINT ◔
    Engineering
      Robotics ◌
      Drone Technology ◌
      Computer Vision ◌
      MATLAB
    Tools
      Git & GitHub
      VS Code
      PowerShell
```

<sub>✦ Used in projects · ◔ Currently learning · ◌ Exploring · unmarked = Practiced</sub>

```mermaid
pie showData
    title Skill statuses (38 skills)
    "Practiced" : 23
    "Used in Projects" : 6
    "Currently Learning" : 6
    "Exploring" : 3
```

---

## 🧱 Tech stack

| Layer | Technologies |
| --- | --- |
| **UI** | React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4 · React Router 7 |
| **State & data** | Zustand (persisted preferences) · TanStack Query |
| **3D & motion** | Three.js · React Three Fiber · Drei · Postprocessing · custom GLSL · GSAP · Motion · Canvas 2D · SVG |
| **Backend** | Django 6 · Django REST Framework · django-filter · drf-spectacular (OpenAPI) · WhiteNoise · Gunicorn |
| **Database** | SQLite (development) · PostgreSQL (production) |
| **Quality** | ESLint · Vitest · React Testing Library · Playwright · Django test runner · npm audit · pip-audit |
| **Ops** | Docker · Docker Compose · nginx · GitHub Actions · Vercel / Netlify · Render / Railway |

```mermaid
pie showData
    title Codebase by language (non-blank lines)
    "React components (TSX)" : 5725
    "Python / Django" : 1756
    "TypeScript (logic, shaders)" : 1484
    "CSS" : 454
    "Build scripts" : 128
```

<details>
<summary><b>📁 Project structure</b></summary>

```
.
├── backend/                  Django API + admin
│   ├── apps/
│   │   ├── core/             site settings, portfolio bundle, seed command, security helpers
│   │   ├── profiles/         profile + social links
│   │   ├── projects/         projects, technologies, screenshots
│   │   ├── skills/           skill tree
│   │   ├── achievements/     trophies
│   │   ├── experience/       experience, communities, timeline
│   │   ├── contact/          contact form (create-only, throttled, honeypot)
│   │   ├── analytics/        privacy-friendly daily counters
│   │   └── assistant/        RONIN AI
│   ├── config/               settings, urls, wsgi/asgi
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       sections · intro · transitions · terminal · assistant · layout
│   │   ├── scenes/           3D world: sky, sun, water, torii, katana, particles, avatar
│   │   ├── explore/          Explore mode
│   │   ├── shaders/ animations/ stores/ hooks/ services/ utils/
│   │   └── test/             Vitest + Testing Library
│   ├── e2e/                  Playwright specs
│   ├── scripts/              prerender + OG image generator
│   └── .env.example
├── content/portfolio.json    confirmed content (seed + offline fallback)
├── docs/                     architecture · design · storyboard · licences · deployment
├── docker-compose.yml
└── .github/workflows/ci.yml
```

</details>

---

## 🚀 Quick start

> **Requirements:** Python 3.12+ and Node.js 20+

<details open>
<summary><b>1 · Backend (Django)</b></summary>

```bash
cd backend
python -m venv .venv
# Windows PowerShell:  .\.venv\Scripts\Activate.ps1
# macOS / Linux:       source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env              # Windows: Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(50))"   # paste into DJANGO_SECRET_KEY

python manage.py migrate
python manage.py seed_portfolio   # load confirmed content (safe to re-run)
python manage.py createsuperuser
python manage.py runserver
```

| URL | What |
| --- | --- |
| http://127.0.0.1:8000/control-room/ | 🛠️ Admin (path set by `DJANGO_ADMIN_URL`) |
| http://127.0.0.1:8000/api/v1/docs/ | 📖 API documentation (ReDoc) |
| http://127.0.0.1:8000/health/ | 💓 Health check |

</details>

<details open>
<summary><b>2 · Frontend (React)</b></summary>

```bash
cd frontend
npm install
npm run dev        # → http://localhost:5173
```

The dev server proxies `/api` and `/media` to Django. **No backend? No problem:** the site runs on bundled content, and only the contact form and online AI need the API.

</details>

<details>
<summary><b>3 · Everything in Docker</b></summary>

```bash
# set DJANGO_SECRET_KEY (and optionally POSTGRES_PASSWORD) in your shell or a root .env first
docker compose up --build
docker compose exec backend python manage.py seed_portfolio
docker compose exec backend python manage.py createsuperuser
# → http://localhost:8080  (PostgreSQL + Gunicorn + nginx)
```

</details>

### 🔐 Environment variables

Real values live only in `.env` files, which are **git-ignored**. Templates: [`backend/.env.example`](backend/.env.example) · [`frontend/.env.example`](frontend/.env.example)

| Variable | Side | Purpose |
| --- | :---: | --- |
| `DJANGO_SECRET_KEY` | 🐍 | **Required** in production |
| `DJANGO_DEBUG` | 🐍 | `true` only for local development |
| `DJANGO_ALLOWED_HOSTS` · `CORS_ALLOWED_ORIGINS` · `CSRF_TRUSTED_ORIGINS` | 🐍 | Allowed domains |
| `DATABASE_URL` | 🐍 | PostgreSQL URL (empty → SQLite) |
| `DJANGO_ADMIN_URL` | 🐍 | Admin path (default `control-room/`) |
| `GEMINI_API_KEY` | 🐍 | Optional: AI answers in RONIN (FAQ mode without it) |
| `EMAIL_*` · `CONTACT_NOTIFY_EMAIL` | 🐍 | Optional contact notifications |
| `VITE_SITE_URL` | ⚛️ | Public URL for canonical links, OG tags and sitemap |
| `VITE_API_BASE_URL` | ⚛️ | API origin, if different from the site |
| `VITE_AVATAR_GLB_URL` | ⚛️ | Optional rigged avatar (`.glb`) |

---

## 🧪 Testing

```bash
# frontend
npm run typecheck && npm run lint
npm test                           # Vitest: unit + component
npm run build                      # production build + prerender
npx playwright install chromium    # first run only
npm run test:e2e                   # Playwright: desktop + mobile

# backend
python manage.py test apps
```

| Suite | What it covers | Result |
| --- | --- | :---: |
| **Django** | Public API exposes no private data, contact validation, honeypot, throttling, assistant grounding, upload validation, seeding | ✅ 28 / 28 |
| **Vitest** | Terminal never evaluates input, shatter geometry, offline FAQ, skill tree, contact form, error boundary | ✅ 20 / 20 |
| **Playwright** | Intro and skip, deep links, mission cards, theme persistence, terminal, assistant, mobile menu, 404, prerender, lazy chunks that fail to load | ✅ 30 passed · 2 skipped by design |
| **Static analysis** | `tsc -b`, ESLint, `manage.py check --deploy` | ✅ clean |
| **Dependencies** | `npm audit`, `pip-audit` | ✅ 0 known vulnerabilities |

GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs all of this on every push and pull request.

---

## ☁️ Deployment

```mermaid
flowchart LR
    GH["GitHub repo"] -->|push| CI["GitHub Actions<br/>tests · lint · build"]
    GH --> V["Vercel / Netlify<br/>frontend/ → dist/"]
    GH --> R["Render / Railway<br/>backend/Dockerfile"]
    R --> PG[("PostgreSQL")]
    V -- "/api/v1" --> R
```

| Target | Config | Notes |
| --- | --- | --- |
| **Frontend** → Vercel or Netlify | [`vercel.json`](frontend/vercel.json) · [`netlify.toml`](frontend/netlify.toml) | Set `VITE_SITE_URL`, `VITE_API_BASE_URL`, and your API origin in the CSP |
| **API** → Render | [`render.yaml`](render.yaml) | Blueprint creates the web service + PostgreSQL |
| **API** → Railway | [`backend/Dockerfile`](backend/Dockerfile) | Add the PostgreSQL plugin |
| **Single server** | [`docker-compose.yml`](docker-compose.yml) | nginx + Gunicorn + PostgreSQL |

Step-by-step guide and production checklist: **[docs/deployment.md](docs/deployment.md)**

---

## 🛡️ Security

| | |
| --- | --- |
| 🔑 **Secrets** | Environment variables only; production refuses to start without a secret key |
| 🚪 **API surface** | Read-only, except contact / assistant / analytics, which are validated and throttled (5 / 30 / 120 per hour) |
| 🙈 **Private data** | Contact messages, admin notes, drafts and review flags are never serialized |
| 🍯 **Spam** | A honeypot that silently discards bots, length and link limits, rate limiting |
| ⌨️ **Terminal** | A fixed command table; visitor input is never evaluated or sent anywhere |
| 🤖 **AI** | Public data only, no tools, visitor text delimited as untrusted, FAQ fallback |
| 🧱 **Headers** | HSTS, secure cookies, nonce-based CSP, `X-Frame-Options: DENY`, non-default admin path |

Found a vulnerability? Please open a **private security advisory** on GitHub rather than a public issue.

---

## 📚 Documentation

| Doc | Contents |
| --- | --- |
| [🏗️ Architecture](docs/architecture.md) | Data flow, API, security model, rendering strategy |
| [🎨 Design system](docs/design-system.md) | Themes, colour tokens, typography, motifs, accessibility |
| [🎞️ Animation storyboard](docs/animation-storyboard.md) | Intro and transition beats, character concepts |
| [📝 Content guide](docs/content-guide.md) | Managing content in the admin, what is still to confirm |
| [☁️ Deployment](docs/deployment.md) | Render, Railway, Vercel, Netlify, Docker; production checklist |
| [📜 Asset licences](docs/asset-licenses.md) | Every asset is original or openly licensed |

---

## 🎨 Credits

<table>
<tr>
<td>

**Aryan Agrawal**<br />
B.Tech Computer Science & Engineering · GLA University, Mathura<br />
[![GitHub](https://img.shields.io/badge/GitHub-aryanbindal89-181717?style=flat-square&logo=github)](https://github.com/aryanbindal89)

</td>
<td>

All 3D scenes, characters, icons and sounds are **original and generated in code**. No copyrighted characters or assets are used.<br />
Fonts: Cormorant Garamond · Inter · JetBrains Mono (SIL OFL).

</td>
</tr>
</table>

## 📄 License

© Aryan Agrawal. All rights reserved. The source is public for viewing and learning. Please don't republish the site, its content or its artwork as your own. *(Swap in an open-source licence such as MIT if you prefer.)*

<div align="center">
<br />
<img src="frontend/public/favicon.svg" width="32" alt="" />
<br />
<sub><i>"Every challenge is another level to unlock."</i></sub>
</div>
