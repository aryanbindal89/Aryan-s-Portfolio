# Deployment

The recommended split is **frontend on Vercel or Netlify** (static, prerendered) and **API on Render or Railway** (Docker + PostgreSQL). A single-host option with Docker Compose is also included.

> Not verified here: Docker is not installed on the development machine, so the Dockerfiles and `docker-compose.yml` were written but **not built or run**. The CI workflow has not run on GitHub yet either. Treat the first deploy as a test.

## 1. Backend on Render

1. Push the repository to GitHub (make sure `backend/.env` and `backend/db.sqlite3` are **not** committed; `.gitignore` excludes them).
2. In Render choose **New → Blueprint** and select the repo. `render.yaml` creates a PostgreSQL database and the `portfolio-api` Docker web service, and generates `DJANGO_SECRET_KEY`.
3. Set the variables marked `sync: false`:
   - `DJANGO_ALLOWED_HOSTS`: `portfolio-api.onrender.com` (your service host)
   - `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`: `https://your-frontend-domain`
   - `GEMINI_API_KEY`: optional; without it RONIN AI uses the built-in FAQ
4. After the first deploy, open the service **Shell** and run:
   ```bash
   python manage.py seed_portfolio
   python manage.py createsuperuser
   ```
5. Sign in at `https://<api-host>/control-room/` (or your `DJANGO_ADMIN_URL`) and fill in the "TO CONFIRM" items (see README).

**Media uploads** (resume, certificates, screenshots) are written to the container's disk, which is ephemeral on most free tiers. For persistent uploads, attach a Render disk mounted at `/app/backend/media` (and set `DJANGO_MEDIA_ROOT` if you change the path), or move media to object storage.

**Railway:** create a project from the repo with a PostgreSQL plugin. Set the service's Dockerfile path to `backend/Dockerfile` with the repository root as build context, and set the same variables (`DATABASE_URL` is provided by the plugin).

## 2. Frontend on Vercel or Netlify

- Root directory: `frontend`
- Build command: `npm run build` (typecheck → Vite build → prerender)
- Output: `dist`
- Environment variables:
  - `VITE_SITE_URL=https://your-domain` (used for canonical URLs, OG tags and the sitemap)
  - `VITE_API_BASE_URL=https://<api-host>` (leave empty only if `/api` is served from the same origin)
  - optional `PRERENDER_API_URL=https://<api-host>` to prerender from live admin content instead of `content/portfolio.json`
- `frontend/vercel.json` and `frontend/netlify.toml` provide SPA rewrites, caching and security headers. **Edit the CSP `connect-src`** and replace `https://YOUR-BACKEND-HOST` with your API origin, or API calls will be blocked (the site then falls back to bundled content).
- `index.html` also uses `%VITE_SITE_URL%` for the canonical URL and `og:image`.

## 3. Single host with Docker Compose

```powershell
$env:DJANGO_SECRET_KEY = (py -c "import secrets; print(secrets.token_urlsafe(50))")
$env:POSTGRES_PASSWORD = (py -c "import secrets; print(secrets.token_urlsafe(24))")
docker compose up --build -d
docker compose exec backend python manage.py seed_portfolio
docker compose exec backend python manage.py createsuperuser
```

Open http://localhost:8080. nginx serves the prerendered frontend and proxies `/api/` and `/media/` to Gunicorn. For a public server, put a TLS-terminating proxy in front and set `DJANGO_SECURE_SSL_REDIRECT=true` and real hostnames.

## Production checklist

- [ ] `DJANGO_DEBUG=false` and a unique `DJANGO_SECRET_KEY`
- [ ] `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` set to real domains only
- [ ] `python manage.py check --deploy` shows only the optional `SECURE_HSTS_PRELOAD` notice. Enable preload deliberately, because it is hard to undo.
- [ ] Admin password is strong; admin path changed from the default if you prefer
- [ ] CSP `connect-src` in `vercel.json` / `netlify.toml` points to the API origin
- [ ] `VITE_SITE_URL` set, so `robots.txt`, `sitemap.xml` and canonical URLs use the real domain
- [ ] Unknown fields filled in the admin, and each `needs_review` project checked and cleared
- [ ] Resume uploaded **and** `resume_visible` on, if a download button is wanted
