import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Hero } from '@/components/sections/Hero'
import { PlayerProfile } from '@/components/sections/PlayerProfile'
import { SkillTree } from '@/components/sections/SkillTree'
import { MissionArchive } from '@/components/sections/MissionArchive'
import { TrophyRoom } from '@/components/sections/TrophyRoom'
import { JourneyLog } from '@/components/sections/JourneyLog'
import { Communication } from '@/components/sections/Communication'
import { HiddenCrest } from '@/components/effects/HiddenCrest'
import { SECTIONS } from '@/config/content'
import { scrollToSection } from '@/hooks/useSectionNav'
import { useAppStore } from '@/stores/useAppStore'
import type { PortfolioBundle } from '@/types/portfolio'

const TITLES: Record<string, string> = {
  home: 'Aryan Agrawal — Full-Stack Developer | AI & Cybersecurity',
  profile: 'Profile — Aryan Agrawal',
  loadout: 'Skills — Aryan Agrawal',
  missions: 'Projects — Aryan Agrawal',
  achievements: 'Achievements — Aryan Agrawal',
  journey: 'Journey — Aryan Agrawal',
  contact: 'Contact — Aryan Agrawal',
}

export default function Home({ data }: { data: PortfolioBundle }) {
  const location = useLocation()
  const introDone = useAppStore((s) => s.introDone)

  // direct URL access: /projects, /skills … scroll to the matching section
  useEffect(() => {
    const def = SECTIONS.find((s) => s.path === location.pathname)
    if (!def) return
    document.title = TITLES[def.id] ?? TITLES.home
    if (def.id !== 'home' && introDone) requestAnimationFrame(() => scrollToSection(def.id))
  }, [location.pathname, introDone])

  return (
    <main id="main" className="relative">
      <Hero profile={data.profile} settings={data.settings} />
      <PlayerProfile profile={data.profile} experience={data.experience} community={data.community} settings={data.settings} />
      <div className="container-x relative z-10 -mt-16 flex justify-end">
        <HiddenCrest id="crest-profile" />
      </div>
      <SkillTree skills={data.skills} projects={data.projects} />
      <MissionArchive projects={data.projects} />
      <TrophyRoom achievements={data.achievements} />
      <JourneyLog events={data.timeline} />
      <div className="container-x relative z-10 -mt-20 flex justify-center">
        <HiddenCrest id="crest-journey" />
      </div>
      <Communication profile={data.profile} settings={data.settings} />
      <div className="container-x relative z-10 -mt-24 pb-6">
        <HiddenCrest id="crest-footer" />
      </div>
    </main>
  )
}
