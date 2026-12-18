import type { PortfolioBundle } from '@/types/portfolio'
import { STATUS_LABELS } from '@/config/content'

export interface CommandContext {
  data: PortfolioBundle
  go: (section: string) => void
  toggleTheme: () => void
  openExplore: () => void
  close: () => void
  unlock: (id: string, title: string, body: string) => void
}

export interface CommandResult {
  lines: string[]
  clear?: boolean
}

type Handler = (args: string[], ctx: CommandContext) => CommandResult

/** Only these predefined commands exist. Nothing typed here is ever evaluated or sent anywhere. */
export const COMMANDS: Record<string, { help: string; run: Handler; hidden?: boolean }> = {
  help: {
    help: 'List available commands',
    run: () => ({
      lines: [
        'Available commands:',
        ...Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([k, c]) => `  ${k.padEnd(13)} ${c.help}`),
        '',
        'Tip: ↑/↓ for history, Tab to autocomplete. Some commands are not listed…',
      ],
    }),
  },
  about: {
    help: 'Who is Aryan?',
    run: (_, { data }) => {
      const p = data.profile
      return { lines: p ? [p.full_name, p.headline, `${p.degree} — ${p.university}`, '', p.biography] : ['Profile unavailable.'] }
    },
  },
  skills: {
    help: 'Print the skill loadout',
    run: (_, { data }) => {
      const branches = new Map<string, string[]>()
      data.skills.forEach((s) => branches.set(s.branch, [...(branches.get(s.branch) ?? []), `${s.name} (${STATUS_LABELS[s.status]})`]))
      return { lines: [...branches.entries()].flatMap(([b, list]) => [`[${b.toUpperCase()}]`, ...list.map((l) => `  · ${l}`)]) }
    },
  },
  projects: {
    help: 'List missions (use: projects open)',
    run: (args, ctx) => {
      if (args[0] === 'open') {
        ctx.go('missions')
        ctx.close()
        return { lines: ['Opening the mission archive…'] }
      }
      return {
        lines: ctx.data.projects.map((p) => `  ${String(p.mission_number).padStart(2, '0')}  ${p.title.padEnd(24)} ${p.category}`).concat(['', "Type 'projects open' to jump there."]),
      }
    },
  },
  achievements: {
    help: 'Show verified achievements',
    run: (_, { data }) => ({ lines: data.achievements.map((a) => `  ★ ${a.title}${a.organization ? ` — ${a.organization}` : ''}`) }),
  },
  contact: {
    help: 'Show contact details',
    run: (_, ctx) => {
      const p = ctx.data.profile
      const lines = [p?.public_email && `  Email    ${p.public_email}`, p?.public_phone && `  Phone    ${p.public_phone}`, ...(p?.social_links ?? []).map((l) => `  ${(l.label || l.platform).padEnd(8)} ${l.url}`)].filter(Boolean) as string[]
      ctx.go('contact')
      return { lines: lines.length ? lines : ['Opening communication channel…'] }
    },
  },
  github: {
    help: 'Open GitHub profile',
    run: (_, { data }) => {
      const gh = data.profile?.social_links.find((l) => l.platform === 'github')
      if (!gh) return { lines: ['GitHub link not published.'] }
      window.open(gh.url, '_blank', 'noopener,noreferrer')
      return { lines: [`Opening ${gh.url}`] }
    },
  },
  theme: {
    help: 'Switch between Midnight Ascension and Celestial Ronin',
    run: (_, ctx) => {
      ctx.close()
      ctx.toggleTheme()
      return { lines: ['Summoning…'] }
    },
  },
  resume: {
    help: 'Download the résumé (when available)',
    run: (_, { data }) => {
      const url = data.settings.resume_visible ? data.profile?.resume_url : null
      if (!url) return { lines: ['A résumé has not been published yet.'] }
      window.open(url, '_blank', 'noopener,noreferrer')
      return { lines: ['Downloading résumé…'] }
    },
  },
  explore: {
    help: 'Enter the Developer Realm (3D world)',
    run: (_, ctx) => {
      if (!ctx.data.settings.explore_mode_enabled) return { lines: ['Explore mode is currently disabled.'] }
      ctx.close()
      ctx.openExplore()
      return { lines: ['Entering the Developer Realm…'] }
    },
  },
  clear: { help: 'Clear the screen', run: () => ({ lines: [], clear: true }) },
  whoami: { help: '', hidden: true, run: () => ({ lines: ['guest@beyond-the-code — a curious visitor. Welcome.'] }) },
  sudo: { help: '', hidden: true, run: () => ({ lines: ['Nice try. This terminal only knows predefined commands. 🔒'] }) },
  konnichiwa: {
    help: '',
    hidden: true,
    run: (_, ctx) => {
      ctx.unlock('egg-konnichiwa', 'Polite Ronin', 'You greeted the terminal properly.')
      return { lines: ['こんにちは — Konnichiwa, traveller.'] }
    },
  },
  crest: {
    help: '',
    hidden: true,
    run: () => ({ lines: ['Three hidden AA crests are scattered across the site. Look closely at the quiet corners.'] }),
  },
  hire: {
    help: '',
    hidden: true,
    run: (_, ctx) => {
      ctx.go('contact')
      ctx.close()
      return { lines: ['Excellent choice. Opening the communication channel…'] }
    },
  },
}

export function complete(input: string): string | null {
  const matches = Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden && c.startsWith(input.trim().toLowerCase()))
  return matches.length === 1 ? matches[0] : null
}

export function execute(raw: string, ctx: CommandContext): CommandResult {
  const input = raw.trim().slice(0, 80)
  if (!input) return { lines: [] }
  const [name, ...args] = input.toLowerCase().split(/\s+/)
  const cmd = COMMANDS[name]
  if (!cmd) return { lines: [`command not found: ${name}. Type 'help'.`] }
  return cmd.run(args, ctx)
}
