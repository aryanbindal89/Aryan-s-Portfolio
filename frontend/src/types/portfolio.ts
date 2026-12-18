export type ThemeName = 'midnight' | 'celestial'
export type SkillStatus = 'practiced' | 'used_in_projects' | 'learning' | 'exploring'
export type SkillBranch = 'fullstack' | 'programming' | 'ai' | 'security' | 'engineering' | 'tools'

export interface SocialLink {
  platform: string
  label: string
  url: string
  display_order: number
}

export interface Profile {
  full_name: string
  headline: string
  tagline: string
  alt_taglines: string[]
  biography: string
  university: string
  degree: string
  location: string
  identities: string[]
  interests: string[]
  public_email: string
  public_phone?: string
  profile_image_url: string | null
  resume_url: string | null
  social_links: SocialLink[]
}

export interface ProjectFeature {
  text: string
  status: 'implemented' | 'planned'
}

export interface Screenshot {
  url: string
  caption: string
  alt_text: string
}

export interface Project {
  mission_number: number
  title: string
  slug: string
  category: string
  summary: string
  description: string
  problem: string
  features: ProjectFeature[]
  technologies: string[]
  cover_image_url: string | null
  screenshots: Screenshot[]
  github_url: string
  live_url: string
  case_study_url: string
  development_status: string | null
  development_status_label: string | null
  is_featured: boolean
}

export interface Skill {
  name: string
  slug?: string
  branch: SkillBranch
  branch_label?: string
  status: SkillStatus
  status_label?: string
  icon?: string
  description: string
  applications: string
  learning_objectives: string
  related_projects: Array<{ slug: string; title: string } | string>
}

export interface Achievement {
  id: number
  title: string
  kind: string
  kind_label: string
  organization: string
  description: string
  date: string | null
  date_label: string
  certificate_url: string | null
  verification_url: string
  seal_kanji: string
}

export interface Experience {
  id: number
  organization: string
  role: string
  description: string
  start_date: string | null
  end_date: string | null
  is_current: boolean
}

export interface Community {
  id: number
  name: string
  role: string
  description: string
}

export interface TimelineEvent {
  id: number
  title: string
  description: string
  date: string | null
  date_label: string
  kanji: string
}

export interface SiteSettings {
  default_theme: ThemeName
  intro_enabled: boolean
  explore_mode_enabled: boolean
  assistant_enabled: boolean
  resume_visible: boolean
  resume_available: boolean
  show_experience: boolean
  show_community: boolean
  terminal_enabled: boolean
  contact_form_enabled: boolean
  feature_toggles: Record<string, unknown>
  ai_provider: string
}

export interface PortfolioBundle {
  settings: SiteSettings
  profile: Profile | null
  projects: Project[]
  skills: Skill[]
  achievements: Achievement[]
  experience: Experience[]
  community: Community[]
  timeline: TimelineEvent[]
}
