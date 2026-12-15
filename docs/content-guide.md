# Content guide

All public content is edited in the Django admin (`/control-room/` by default). `content/portfolio.json` is the initial seed and the offline fallback. `python manage.py seed_portfolio` loads it and is safe to re-run.

## Rules the site follows

- **Empty means hidden.** Missing links, dates, emails, certificates, resume and statuses are not shown publicly; there are no placeholders.
- **Projects** have *Published* and *Needs review* flags. Seeded projects are published with *Needs review* ticked: check the wording, then untick it. Extra project ideas are stored as unpublished drafts.
- **Links** (GitHub, live demo, case study) appear only when filled in.
- **Development status** defaults to "unspecified", which is hidden.
- **Features** are marked *implemented* or *planned*; planned ones are labelled.
- **Skills** use statuses (Practiced, Used in Projects, Currently Learning, Exploring), never percentages.
- **Achievements:** date, certificate and verification URL are optional.
- **Resume:** the download button appears only when a PDF is uploaded *and* "resume visible" is on in Site settings.
- **Site settings** toggle the intro, Explore mode, RONIN AI, terminal, contact form, experience and community.
- **Contact messages** are read-only and visible only in the admin.

Admin edits appear on the live site immediately. The prerendered SEO HTML updates on the next frontend build; set `PRERENDER_API_URL` to build it from the API instead of the JSON file.

## Still to confirm

Fill these in the admin when ready. They stay hidden until then.

- Public email address, LinkedIn and other social profiles
- Profile photo, resume PDF, location
- Dates for the timeline, achievements and internship, and an internship description if wanted
- Development status, live demos and repositories for projects other than AIChat
- The biography, written in the first person from the brief: edit it so it sounds like you
- The accuracy of each skill status

## Known limitations

- The transition characters and the avatar are original procedural concepts awaiting final art (see [animation-storyboard.md](animation-storyboard.md)). A GLB avatar slot is ready.
- RONIN AI answers from a built-in FAQ until `GEMINI_API_KEY` is set.
- Contact email notifications need SMTP settings; without them, messages are stored in the admin only.
- Uploaded media needs persistent storage in production (see [deployment.md](deployment.md)).
- Browsers without WebGL get the static backdrop instead of the 3D world.
