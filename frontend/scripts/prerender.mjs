/**
 * Post-build prerender for SEO and no-JS visitors.
 *
 * For every public route it writes dist/<route>/index.html containing route
 * specific <title>, description and canonical, plus the full portfolio content
 * as semantic HTML inside #root (React replaces it on load). It also writes
 * sitemap.xml and robots.txt.
 *
 * Content source: PRERENDER_API_URL (live Django API) when set, otherwise the
 * confirmed content file ../content/portfolio.json.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dist = resolve(here, '../dist')
const SITE = (process.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '')

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function loadContent() {
  const api = process.env.PRERENDER_API_URL
  if (api) {
    try {
      const res = await fetch(`${api.replace(/\/$/, '')}/api/v1/portfolio/`)
      if (res.ok) {
        const data = await res.json()
        if (data?.settings && Array.isArray(data.projects)) return data
      }
    } catch {
      /* fall back to the content file */
    }
  }
  return JSON.parse(await readFile(resolve(here, '../../content/portfolio.json'), 'utf8'))
}

const STATUS = { practiced: 'Practiced', used_in_projects: 'Used in Projects', learning: 'Currently Learning', exploring: 'Exploring' }
const BRANCH = { fullstack: 'Full-Stack Development', programming: 'Programming', ai: 'Artificial Intelligence', security: 'Cybersecurity', engineering: 'Engineering & Emerging Technology', tools: 'Developer Tools' }

function body(d) {
  const p = d.profile
  const links = (p?.social_links ?? []).map((l) => `<li><a href="${esc(l.url)}" rel="me">${esc(l.label || l.platform)}</a></li>`).join('')
  const projects = d.projects
    .map(
      (x) => `<article id="mission-${esc(x.slug)}"><h3>${esc(x.title)}</h3><p><strong>${esc(x.category)}</strong> — ${esc(x.summary)}</p>${x.description ? `<p>${esc(x.description)}</p>` : ''}<p>Technologies: ${x.technologies.map(esc).join(', ')}</p>${
        x.features?.length ? `<ul>${x.features.map((f) => `<li>${esc(f.text)}${f.status === 'planned' ? ' (planned)' : ''}</li>`).join('')}</ul>` : ''
      }${x.github_url ? `<p><a href="${esc(x.github_url)}">Source code</a></p>` : ''}${x.live_url ? `<p><a href="${esc(x.live_url)}">Live demo</a></p>` : ''}</article>`,
    )
    .join('')
  const skills = Object.entries(BRANCH)
    .map(([k, label]) => {
      const list = d.skills.filter((s) => s.branch === k)
      return list.length ? `<h3>${label}</h3><ul>${list.map((s) => `<li>${esc(s.name)} — ${STATUS[s.status]}</li>`).join('')}</ul>` : ''
    })
    .join('')
  const achievements = d.achievements.map((a) => `<li><strong>${esc(a.title)}</strong>${a.organization ? ` — ${esc(a.organization)}` : ''}. ${esc(a.description)}</li>`).join('')
  const timeline = d.timeline.map((t) => `<li><strong>${esc(t.title)}</strong>${t.description ? ` — ${esc(t.description)}` : ''}</li>`).join('')
  const exp = d.settings.show_experience ? d.experience.map((e) => `<li>${esc(e.role)} — ${esc(e.organization)}</li>`).join('') : ''
  return `<div class="prerender" style="max-width:60rem;margin:0 auto;padding:6rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.6">
<header><h1>${esc(p?.full_name ?? 'Aryan Agrawal')}</h1><p>FULL-STACK DEVELOPER // AI EXPLORER // CYBERSECURITY LEARNER</p><p>${esc(p?.tagline ?? '')}</p></header>
<nav aria-label="Sections"><ul><li><a href="/profile">Profile</a></li><li><a href="/skills">Skills</a></li><li><a href="/projects">Projects</a></li><li><a href="/achievements">Achievements</a></li><li><a href="/journey">Journey</a></li><li><a href="/contact">Contact</a></li></ul></nav>
<section id="profile"><h2>Player profile</h2><p>${esc(p?.degree ?? '')}, ${esc(p?.university ?? '')}</p><p>${esc(p?.biography ?? '')}</p>${exp ? `<h3>Experience</h3><ul>${exp}</ul>` : ''}</section>
<section id="loadout"><h2>Skills</h2>${skills}</section>
<section id="missions"><h2>Projects</h2>${projects}</section>
<section id="achievements"><h2>Achievements</h2><ul>${achievements}</ul></section>
<section id="journey"><h2>Journey</h2><ol>${timeline}</ol></section>
<section id="contact"><h2>Contact</h2><ul>${p?.public_email ? `<li>Email: <a href="mailto:${esc(p.public_email)}">${esc(p.public_email)}</a></li>` : ''}${p?.public_phone ? `<li>Phone: <a href="tel:${esc(p.public_phone.replace(/[^\d+]/g, ''))}">${esc(p.public_phone)}</a></li>` : ''}${links}</ul></section>
</div>`
}

const ROUTES = [
  { path: '/', title: 'Aryan Agrawal — Full-Stack Developer | AI & Cybersecurity', desc: 'Aryan Agrawal — B.Tech CSE student at GLA University, Mathura. Full-stack developer (React, Django) exploring Generative AI, machine learning and cybersecurity.' },
  { path: '/profile', title: 'Profile — Aryan Agrawal', desc: 'About Aryan Agrawal: Computer Science undergraduate, full-stack developer and AI explorer at GLA University.' },
  { path: '/skills', title: 'Skills — Aryan Agrawal', desc: 'Technology skill tree: React, Django, Python, Generative AI with the Gemini API, cybersecurity fundamentals and more — with honest learning statuses.' },
  { path: '/projects', title: 'Projects — Aryan Agrawal', desc: 'Projects including AIChat, CodeMentor AI, CareLoop, SkillShare, Windows Active Firewall and SBCA.' },
  { path: '/achievements', title: 'Achievements — Aryan Agrawal', desc: 'Ideathon 2026 Runner-Up and Campus Ambassador for E-Summit ’27, IIT Roorkee.' },
  { path: '/journey', title: 'Journey — Aryan Agrawal', desc: 'Milestones in Aryan Agrawal’s journey through computer science, full-stack development and AI.' },
  { path: '/contact', title: 'Contact — Aryan Agrawal', desc: 'Get in touch with Aryan Agrawal for internships, collaborations and hackathon teams.' },
  { path: '/explore', title: 'The Developer Realm — Aryan Agrawal', desc: 'An optional interactive 3D world exploring Aryan Agrawal’s technical interests.' },
]

const data = await loadContent()
const template = await readFile(join(dist, 'index.html'), 'utf8')
const content = body(data)

const projectLd = data.projects.map((x) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: x.title,
  description: x.summary,
  programmingLanguage: x.technologies,
  ...(x.github_url ? { codeRepository: x.github_url } : {}),
  author: { '@type': 'Person', name: data.profile?.full_name ?? 'Aryan Agrawal' },
}))

for (const r of ROUTES) {
  const url = `${SITE}${r.path === '/' ? '/' : r.path}`
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(r.desc)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`)
    .replace('<div id="root"></div>', `<div id="root">${r.path === '/explore' ? '' : content}</div>`)
  if (r.path === '/projects') html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(projectLd)}</script></head>`)
  const file = r.path === '/' ? join(dist, 'index.html') : join(dist, r.path.slice(1), 'index.html')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map((r) => `  <url><loc>${SITE}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
)
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`prerendered ${ROUTES.length} routes for ${SITE} (${process.env.PRERENDER_API_URL ? 'API' : 'content file'})`)
