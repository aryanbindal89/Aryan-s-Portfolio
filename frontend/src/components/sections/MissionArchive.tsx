import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { trackEvent } from '@/services/api'
import { useReducedMotion } from '@/stores/useAppStore'
import type { Project } from '@/types/portfolio'
import { playSlash } from '@/utils/sound'
import { MissionArt } from './MissionArt'

const SPANS = [
  'md:col-span-4 md:row-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
]

function Cover({ p, big }: { p: Project; big: boolean }) {
  return (
    <div className="absolute inset-0">
      <div className={`art absolute inset-x-0 top-0 ${big ? 'bottom-[22%]' : 'bottom-[42%]'}`}>
        {p.cover_image_url ? <img src={p.cover_image_url} alt="" className="h-full w-full object-cover" loading="lazy" /> : <MissionArt slug={p.slug} category={p.category} />}
      </div>
      <div className="halftone" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--panel-solid) 35%, color-mix(in srgb, var(--panel-solid) 60%, transparent) 60%, transparent 90%)' }} />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <p className="mono text-[0.62rem] uppercase tracking-[0.3em] text-accent">Mission {String(p.mission_number).padStart(2, '0')}</p>
        <h3 className={`mt-2 font-display font-semibold leading-none ${big ? 'text-5xl md:text-6xl' : 'text-3xl'}`}>{p.title}</h3>
        <p className={`mt-3 max-w-xl text-sm text-muted ${big ? 'md:text-base' : 'line-clamp-2'}`}>{p.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="chip !border-accent !text-accent">{p.category}</span>
          {p.development_status_label && <span className="chip">{p.development_status_label}</span>}
          {p.technologies.slice(0, big ? 6 : 3).map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      </div>
      <span className="mono absolute right-4 top-4 text-[0.6rem] uppercase tracking-[0.25em] text-muted">
        {p.github_url ? 'Source ✓' : ''}
      </span>
    </div>
  )
}

function Details({ p, onClose, headingRef }: { p: Project; onClose: () => void; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const implemented = p.features.filter((f) => f.status === 'implemented')
  const planned = p.features.filter((f) => f.status === 'planned')
  return (
    <div className="relative grid gap-8 p-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:p-10">
      <div>
        <p className="mono text-[0.62rem] uppercase tracking-[0.3em] text-accent">
          Mission {String(p.mission_number).padStart(2, '0')} · {p.category}
        </p>
        <h3 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-5xl font-semibold md:text-6xl">
          {p.title}
        </h3>
        <h4 className="mono mt-8 text-[0.62rem] uppercase tracking-[0.25em] text-muted">Overview</h4>
        <p className="mt-2 text-lg">{p.description || p.summary}</p>
        {p.problem && (
          <>
            <h4 className="mono mt-6 text-[0.62rem] uppercase tracking-[0.25em] text-muted">Problem addressed</h4>
            <p className="mt-2">{p.problem}</p>
          </>
        )}
        {implemented.length > 0 && (
          <>
            <h4 className="mono mt-6 text-[0.62rem] uppercase tracking-[0.25em] text-muted">Confirmed features</h4>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {implemented.map((f) => (
                <li key={f.text} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" aria-hidden="true" />
                  {f.text}
                </li>
              ))}
            </ul>
          </>
        )}
        {planned.length > 0 && (
          <>
            <h4 className="mono mt-6 text-[0.62rem] uppercase tracking-[0.25em] text-muted">Planned</h4>
            <ul className="mt-2 space-y-1 text-muted">
              {planned.map((f) => (
                <li key={f.text}>◇ {f.text}</li>
              ))}
            </ul>
          </>
        )}
        {p.screenshots.length > 0 && (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {p.screenshots.map((s) => (
              <figure key={s.url}>
                <img src={s.url} alt={s.alt_text} loading="lazy" className="border border-line" />
                {s.caption && <figcaption className="mt-1 text-xs text-muted">{s.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
      <aside className="space-y-6">
        <div className="bracket p-5">
          <h4 className="mono text-[0.62rem] uppercase tracking-[0.25em] text-muted">Technologies</h4>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.technologies.map((t) => (
              <li key={t} className="chip !text-fg">
                {t}
              </li>
            ))}
          </ul>
          <h4 className="mono mt-5 text-[0.62rem] uppercase tracking-[0.25em] text-muted">Development status</h4>
          <p className="mt-1">{p.development_status_label ?? 'Status being documented'}</p>
        </div>
        <div className="flex flex-col gap-2">
          {p.github_url && (
            <a className="btn btn-primary" href={p.github_url} target="_blank" rel="noopener noreferrer">
              View source on GitHub ↗
            </a>
          )}
          {p.live_url && (
            <a className="btn" href={p.live_url} target="_blank" rel="noopener noreferrer">
              Live demonstration ↗
            </a>
          )}
          {p.case_study_url && (
            <a className="btn" href={p.case_study_url} target="_blank" rel="noopener noreferrer">
              Case study ↗
            </a>
          )}
          <button type="button" className="btn" onClick={onClose}>
            Close mission <span className="text-muted">[Esc]</span>
          </button>
        </div>
      </aside>
    </div>
  )
}

function MissionCard({ p, index, open, onOpen, onClose }: { p: Project; index: number; open: boolean; onOpen: () => void; onClose: () => void }) {
  const reduced = useReducedMotion()
  const fx = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [splitting, setSplitting] = useState(false)
  const wasOpen = useRef(open)
  const onOpenRef = useRef(onOpen)
  onOpenRef.current = onOpen
  const big = index === 0
  const panelId = `mission-${p.slug}-details`

  const start = () => {
    if (splitting) return
    trackEvent('project_open')
    if (reduced) {
      onOpen()
      return
    }
    setSplitting(true)
  }

  useLayoutEffect(() => {
    if (!splitting || !fx.current) return
    const q = gsap.utils.selector(fx)
    const r = fx.current.getBoundingClientRect()
    const angle = (Math.atan2(-0.34 * r.height, r.width) * 180) / Math.PI
    gsap.set(q('.cut, .frag'), { rotation: angle })
    playSlash()
    const tl = gsap.timeline({
      onComplete: () => {
        setSplitting(false)
        onOpenRef.current()
      },
    })
    tl.fromTo(q('.cut'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.2, ease: 'power4.out' })
      .fromTo(q('.flash'), { opacity: 0 }, { opacity: 1, duration: 0.06, yoyo: true, repeat: 1 }, 0.16)
      .to(q('.frag'), {
        opacity: 1,
        x: () => gsap.utils.random(-160, 160),
        y: () => gsap.utils.random(-120, 120),
        rotation: () => gsap.utils.random(-120, 120),
        duration: 0.55,
        ease: 'power2.out',
        stagger: 0.01,
      }, 0.2)
      .to(q('.frag'), { opacity: 0, duration: 0.3 }, 0.55)
      .to(q('.half-a'), { xPercent: -14, yPercent: -10, rotation: -3, opacity: 0, duration: 0.55, ease: 'power3.in' }, 0.26)
      .to(q('.half-b'), { xPercent: 14, yPercent: 10, rotation: 3, opacity: 0, duration: 0.55, ease: 'power3.in' }, 0.26)
      .to(q('.cut'), { opacity: 0, duration: 0.2 }, 0.4)
    return () => {
      tl.kill()
    }
  }, [splitting])

  useEffect(() => {
    if (open && !wasOpen.current) heading.current?.focus({ preventScroll: true })
    if (!open && wasOpen.current) trigger.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

  return (
    <article
      className={`manga-panel ${open ? 'md:col-span-6' : SPANS[index] ?? 'md:col-span-2'} ${big && !open ? 'md:min-h-[540px]' : ''}`}
      aria-labelledby={`mission-${p.slug}-title`}
    >
      <span className="glint" aria-hidden="true" />
      {open ? (
        <div id={panelId} role="region" aria-label={`${p.title} details`} className="detail-in">
          <Details p={p} onClose={onClose} headingRef={heading} />
          <style>{`.detail-in{animation:detail-in .5s ease both}@keyframes detail-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
        </div>
      ) : (
        <>
          <button
            ref={trigger}
            type="button"
            onClick={start}
            aria-expanded={false}
            className="absolute inset-0 z-10 block h-full w-full text-left"
            id={`mission-${p.slug}-title`}
            aria-label={`Open mission ${String(p.mission_number).padStart(2, '0')}: ${p.title}`}
          >
            {!splitting && <Cover p={p} big={big} />}
          </button>
          {splitting && (
            <div ref={fx} className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
              <div className="half-a absolute inset-0" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 38%, 0 72%)' }}>
                <Cover p={p} big={big} />
              </div>
              <div className="half-b absolute inset-0" style={{ clipPath: 'polygon(0 72%, 100% 38%, 100% 100%, 0 100%)' }}>
                <Cover p={p} big={big} />
              </div>
              <div
                className="cut absolute left-0 top-[72%] h-[2px] w-[200%] origin-left"
                style={{
                  background: 'linear-gradient(90deg, transparent, var(--silver) 15%, #fff 50%, var(--silver) 85%, transparent)',
                  boxShadow: '0 0 18px 3px var(--glow), 0 0 2px #fff',
                }}
              />
              <div className="flash absolute inset-0 opacity-0" style={{ background: 'radial-gradient(60% 30% at 50% 55%, rgba(255,255,255,.9), transparent 70%)' }} />
              {Array.from({ length: 9 }, (_, i) => (
                <span
                  key={i}
                  className="frag absolute block opacity-0"
                  style={{
                    left: `${10 + i * 9}%`,
                    top: `${72 - 0.34 * (10 + i * 9)}%`,
                    width: `${14 + (i % 3) * 10}px`,
                    height: '2px',
                    background: i % 2 ? 'var(--fg)' : 'var(--silver)',
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}

export function MissionArchive({ projects }: { projects: Project[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  useEffect(() => {
    if (!openSlug) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenSlug(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openSlug])

  return (
    <section id="missions" aria-labelledby="missions-title" className="section relative z-10">
      <div className="container-x">
        <SectionHeader
          id="missions"
          hud="MISSION.ARCHIVE"
          kanji="任"
          title="The mission archive"
          intro="Real projects, documented honestly. Select a panel to cut it open."
        />
        <div className="manga-grid">
          {projects.map((p, i) => (
            <MissionCard
              key={p.slug}
              p={p}
              index={i}
              open={openSlug === p.slug}
              onOpen={() => setOpenSlug(p.slug)}
              onClose={() => setOpenSlug(null)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
