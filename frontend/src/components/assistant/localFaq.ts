import type { PortfolioBundle } from '@/types/portfolio'

/** Client-side mirror of the backend's deterministic FAQ, used only when the API is unreachable. */
export function localAnswer(q: string, d: PortfolioBundle): string {
  const text = ` ${q.toLowerCase()} `
  const p = d.profile
  const proj = d.projects.find((x) => text.includes(x.title.toLowerCase()) || text.includes(x.slug.replace(/-/g, ' ')))
  if (proj) {
    const feats = proj.features.filter((f) => f.status === 'implemented').map((f) => f.text)
    return [
      `${proj.title} (${proj.category}): ${proj.summary}`,
      proj.technologies.length ? `Built with ${proj.technologies.join(', ')}.` : '',
      feats.length ? `Confirmed features: ${feats.join('; ')}.` : '',
      proj.github_url ? `Source: ${proj.github_url}` : '',
    ]
      .filter(Boolean)
      .join(' ')
  }
  const has = (...k: string[]) => k.some((x) => text.includes(x))
  if (has('contact', 'email', 'reach', 'hire', 'connect')) return 'Use the Communication Channel form at the bottom of the page, or find Aryan on GitHub: https://github.com/aryanbindal89'
  if (has('achievement', 'award', 'ideathon', 'ambassador', 'summit')) return 'Verified achievements: ' + d.achievements.map((a) => a.title + (a.organization ? ` (${a.organization})` : '')).join('; ') + '.'
  if (has('experience', 'intern', 'gao', 'club', 'community')) return [...d.experience.map((e) => `${e.role} at ${e.organization}`), ...d.community.map((c) => c.name)].join('; ') + '.'
  if (has('skill', 'tech', 'stack', 'language', 'tools', 'use')) {
    const used = d.skills.filter((s) => s.status === 'used_in_projects').map((s) => s.name)
    const learning = d.skills.filter((s) => s.status === 'learning').map((s) => s.name)
    return `Used in projects: ${used.join(', ')}. Currently learning: ${learning.join(', ')}.`
  }
  if (has('project', 'built', 'build', 'mission')) return 'Published missions: ' + d.projects.map((x) => `${x.title} (${x.category})`).join(', ') + '. Ask about any of them by name.'
  if (has('study', 'university', 'college', 'gla', 'degree', 'education')) return `${p?.full_name} is pursuing ${p?.degree} at ${p?.university}.`
  if (has('who', 'about', 'aryan', 'hello', 'hi ')) return `${p?.full_name} — ${p?.headline}. Ask about projects, skills, achievements or contact.`
  return "I can only answer questions about Aryan's public portfolio — try projects, skills, achievements, education or contact."
}
