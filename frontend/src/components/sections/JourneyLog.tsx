import { useRef } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import type { TimelineEvent } from '@/types/portfolio'

/** Sword timeline: the blade extends down the page as the visitor reads. */
export function JourneyLog({ events }: { events: TimelineEvent[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const progress = useScrollProgress(ref)
  if (!events.length) return null
  return (
    <section id="journey" aria-labelledby="journey-title" className="section relative z-10">
      <div className="container-x">
        <SectionHeader id="journey" hud="JOURNEY.LOG" kanji="道" title="The path so far" intro="Milestones in order. Dates appear only where they are confirmed." />
        <ol ref={ref} className="relative mx-auto max-w-4xl">
          {/* the blade */}
          <div className="absolute bottom-0 left-5 top-0 w-[3px] md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
            <div className="absolute -top-14 left-1/2 h-10 w-[7px] -translate-x-1/2" style={{ background: 'repeating-linear-gradient(45deg, var(--fg) 0 3px, var(--accent-deep) 3px 6px)' }} />
            <div className="absolute -top-4 left-1/2 h-1.5 w-8 -translate-x-1/2 rounded-full bg-gold" />
            <div className="absolute inset-0 bg-line" />
            <div
              className="absolute inset-x-0 top-0 origin-top"
              style={{
                height: '100%',
                transform: `scaleY(${progress})`,
                background: 'linear-gradient(90deg, #8d9198, #f4f6f8 55%, #a9adb3)',
                boxShadow: '0 0 14px var(--glow)',
                clipPath: 'polygon(0 0, 100% 0, 100% 98.5%, 0 100%)',
              }}
            />
          </div>
          {events.map((e, i) => {
            const reached = progress >= (i + 0.5) / events.length
            const left = i % 2 === 0
            return (
              <li key={e.id} className={`relative mb-12 pl-16 md:w-1/2 md:pl-0 ${left ? 'md:pr-14 md:text-right' : 'md:ml-auto md:pl-14'}`}>
                <span
                  aria-hidden="true"
                  className={`kanji absolute left-0 top-0 grid h-11 w-11 place-items-center border text-lg transition-all duration-500 md:top-1 ${
                    left ? 'md:left-auto md:-right-[22px]' : 'md:-left-[22px]'
                  } ${reached ? 'border-accent bg-accent text-white shadow-[0_0_20px_var(--glow)]' : 'border-line text-muted'}`}
                  style={{ background: reached ? undefined : 'var(--panel-solid)' }}
                >
                  {e.kanji || '・'}
                </span>
                <div className={`transition-all duration-700 ${reached ? 'opacity-100' : 'opacity-50'}`}>
                  {(e.date_label || e.date) && <p className="mono text-[0.65rem] uppercase tracking-[0.3em] text-accent">{e.date ? new Date(e.date).getFullYear() : e.date_label}</p>}
                  <h3 className="mt-1 font-display text-2xl font-semibold md:text-3xl">{e.title}</h3>
                  {e.description && <p className="mt-2 text-muted">{e.description}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
