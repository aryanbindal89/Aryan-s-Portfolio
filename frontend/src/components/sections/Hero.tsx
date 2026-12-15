import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Hanko } from '@/components/brand/Hanko'
import { BRAND } from '@/config/content'
import { useSectionNav } from '@/hooks/useSectionNav'
import { trackEvent } from '@/services/api'
import { useAppStore, useReducedMotion } from '@/stores/useAppStore'
import type { Profile, SiteSettings } from '@/types/portfolio'

export function Hero({ profile, settings }: { profile: Profile | null; settings: SiteSettings }) {
  const go = useSectionNav()
  const reduced = useReducedMotion()
  const introDone = useAppStore((s) => s.introDone)
  const taglines = [profile?.tagline, ...(profile?.alt_taglines ?? [])].filter(Boolean) as string[]
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduced || taglines.length < 2) return
    const t = window.setInterval(() => setI((v) => (v + 1) % taglines.length), 4800)
    return () => window.clearInterval(t)
  }, [reduced, taglines.length])

  const resumeUrl = settings.resume_visible ? profile?.resume_url : null
  const name = (profile?.full_name ?? 'Aryan Agrawal').toUpperCase().split(' ')

  return (
    <section id="home" aria-labelledby="home-title" className="relative flex min-h-[100svh] items-end pb-24 pt-28 md:items-center md:pb-0">
      {/* readability scrim: keeps the copy legible over any frame of the 3D scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(90deg, color-mix(in srgb, var(--bg) 78%, transparent) 0%, color-mix(in srgb, var(--bg) 45%, transparent) 38%, transparent 62%), linear-gradient(0deg, color-mix(in srgb, var(--bg) 55%, transparent), transparent 35%)' }}
      />
      <div className="container-x relative">
        <div className="max-w-3xl">
          <p className="hud-label">SYS.ONLINE // {BRAND.title}</p>
          <div className="relative mt-6 inline-block pr-2">
            <h1 id="home-title" className="font-display font-semibold leading-[0.88] tracking-[0.02em] text-[clamp(3.3rem,11vw,8.5rem)]">
              {name.map((word, w) => (
                <span key={word} className="block overflow-hidden pb-2">
                  <span className={`hero-word block text-glow ${introDone ? 'play' : 'opacity-0'}`} style={{ animationDelay: `${0.15 + w * 0.18}s` }}>
                    {word}
                  </span>
                </span>
              ))}
            </h1>
            <Hanko size={64} className="!absolute -right-14 top-1 hidden sm:inline-block md:-right-20" />
          </div>
          <p className="mono mt-6 text-[0.72rem] uppercase leading-relaxed tracking-[0.28em] text-gold-text md:text-sm">{BRAND.roles}</p>
          <p className="mt-6 min-h-[3.5em] max-w-xl font-display text-2xl italic leading-snug md:text-3xl" aria-live="polite">
            <span key={i} className="tagline-swap inline-block">
              {taglines[i] ?? BRAND.title}
            </span>
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href="/projects" className="btn btn-primary" onClick={(e) => (e.preventDefault(), go('missions'))}>
              Explore my work
            </a>
            {settings.explore_mode_enabled && (
              <Link to="/explore" className="btn" onClick={() => trackEvent('explore_enter')}>
                Enter 3D world
              </Link>
            )}
            {resumeUrl ? (
              <a href={resumeUrl} className="btn" download onClick={() => trackEvent('resume_download')}>
                Download résumé
              </a>
            ) : null}
            <a href="/contact" className="btn" onClick={(e) => (e.preventDefault(), go('contact'))}>
              Contact me
            </a>
          </div>
        </div>
      </div>

      <a
        href="/profile"
        onClick={(e) => (e.preventDefault(), go('profile'))}
        className="mono absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.6rem] uppercase tracking-[0.35em] text-muted md:flex"
      >
        Scroll
        <span className="block h-10 w-px bg-gradient-to-b from-accent to-transparent" aria-hidden="true" />
      </a>
      <style>{`
        .hero-word.play{animation:hero-rise 1.1s cubic-bezier(.2,.9,.1,1) both}
        @keyframes hero-rise{from{transform:translateY(105%);opacity:0}to{transform:none;opacity:1}}
        .tagline-swap{animation:tag-in .8s ease both}
        @keyframes tag-in{from{opacity:0;filter:blur(6px);transform:translateY(6px)}to{opacity:1;filter:none;transform:none}}
      `}</style>
    </section>
  )
}
