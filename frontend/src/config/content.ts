import raw from '@content/portfolio.json'
import type { PortfolioBundle, SkillBranch } from '@/types/portfolio'

/** Offline fallback: identical confirmed content the Django seed command loads. */
export const fallbackContent: PortfolioBundle = {
  settings: raw.settings as PortfolioBundle['settings'],
  profile: raw.profile as PortfolioBundle['profile'],
  projects: raw.projects as PortfolioBundle['projects'],
  skills: raw.skills as PortfolioBundle['skills'],
  achievements: raw.achievements as PortfolioBundle['achievements'],
  experience: raw.experience as PortfolioBundle['experience'],
  community: raw.community as PortfolioBundle['community'],
  timeline: raw.timeline as PortfolioBundle['timeline'],
}

export const BRAND = {
  name: 'ARYAN AGRAWAL',
  title: 'BEYOND THE CODE',
  roles: 'FULL-STACK DEVELOPER // AI EXPLORER // CYBERSECURITY LEARNER',
  github: 'https://github.com/aryanbindal89',
}

export const BRANCHES: Record<SkillBranch, { label: string; kanji: string; code: string }> = {
  fullstack: { label: 'Full-Stack Development', kanji: '築', code: 'A' },
  programming: { label: 'Programming', kanji: '術', code: 'B' },
  ai: { label: 'Artificial Intelligence', kanji: '知', code: 'C' },
  security: { label: 'Cybersecurity', kanji: '守', code: 'D' },
  engineering: { label: 'Engineering & Emerging Tech', kanji: '翔', code: 'E' },
  tools: { label: 'Developer Tools', kanji: '具', code: 'F' },
}

export const STATUS_LABELS = {
  practiced: 'Practiced',
  used_in_projects: 'Used in Projects',
  learning: 'Currently Learning',
  exploring: 'Exploring',
} as const

export interface SectionDef {
  id: string
  path: string
  hud: string
  label: string
  kanji: string
  meaning: string
}

export const SECTIONS: SectionDef[] = [
  { id: 'home', path: '/', hud: 'SYS.HOME', label: 'Home', kanji: '始', meaning: 'beginning' },
  { id: 'profile', path: '/profile', hud: 'SYS.PROFILE', label: 'Profile', kanji: '己', meaning: 'self' },
  { id: 'loadout', path: '/skills', hud: 'SYS.LOADOUT', label: 'Skills', kanji: '技', meaning: 'skill' },
  { id: 'missions', path: '/projects', hud: 'MISSION.ARCHIVE', label: 'Projects', kanji: '任', meaning: 'mission' },
  { id: 'achievements', path: '/achievements', hud: 'ACHIEVEMENT.VAULT', label: 'Achievements', kanji: '誉', meaning: 'honour' },
  { id: 'journey', path: '/journey', hud: 'JOURNEY.LOG', label: 'Journey', kanji: '道', meaning: 'path' },
  { id: 'contact', path: '/contact', hud: 'COMMUNICATION.CHANNEL', label: 'Contact', kanji: '縁', meaning: 'connection' },
]
