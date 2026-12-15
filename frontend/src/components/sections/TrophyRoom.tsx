import { useRef, useState } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Hanko } from '@/components/brand/Hanko'
import { useInView } from '@/hooks/useInView'
import type { Achievement } from '@/types/portfolio'

function formatDate(a: Achievement) {
  if (a.date) return new Date(a.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })
  return a.date_label || null
}

/** Floating metallic medallions (true CSS 3D) with hanko seals on the reverse. */
export function TrophyRoom({ achievements }: { achievements: Achievement[] }) {
  const [selected, setSelected] = useState<number | null>(achievements[0]?.id ?? null)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, '-15%', true)
  const current = achievements.find((a) => a.id === selected) ?? null

  if (!achievements.length) return null
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="section relative z-10">
      <div className="container-x">
        <SectionHeader id="achievements" hud="ACHIEVEMENT.VAULT" kanji="誉" title="The trophy room" intro="Verified milestones only. Select a medallion to inspect it." />
        <div ref={ref} className="grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-12" style={{ perspective: '1000px' }}>
            {achievements.map((a, i) => {
              const active = a.id === selected
              return (
                <li key={a.id} style={{ animation: inView ? `trophy-unlock .9s cubic-bezier(.2,.9,.2,1) ${i * 0.15}s both` : undefined, opacity: inView ? undefined : 0 }}>
                  <button
                    type="button"
                    onClick={() => setSelected(a.id)}
                    aria-pressed={active}
                    aria-label={`${a.title}${a.organization ? `, ${a.organization}` : ''}`}
                    className="group relative block h-48 w-48 [transform-style:preserve-3d] sm:h-52 sm:w-52"
                    style={{ animation: `float-y ${3 + i * 0.4}s ease-in-out ${i * 0.3}s infinite` }}
                  >
                    <span
                      className="absolute inset-0 rounded-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]"
                      style={{ transform: active ? 'rotateY(180deg)' : undefined }}
                    >
                      {/* obverse */}
                      <span
                        className="absolute inset-0 grid place-items-center rounded-full [backface-visibility:hidden]"
                        style={{
                          background: 'conic-gradient(from 210deg, #6d5a33, #e8d3a1, #8f7440, #f3e2b8, #6d5a33, #c9a96e, #6d5a33)',
                          boxShadow: active ? '0 0 0 3px var(--accent), 0 20px 50px -10px var(--glow)' : '0 20px 40px -20px rgba(0,0,0,.6)',
                        }}
                      >
                        <span className="absolute inset-3 rounded-full border-2 border-[#4a3c20]/50" />
                        <span className="absolute inset-6 grid place-items-center rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #2a2a30, #0d0d10)' }}>
                          <span className="kanji text-6xl text-[#e8d3a1] drop-shadow">{a.seal_kanji || '誉'}</span>
                        </span>
                        <span className="mono absolute bottom-[14%] rounded-sm bg-[#0d0d10] px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.2em] text-[#e8d3a1]">{a.kind_label}</span>
                      </span>
                      {/* reverse */}
                      <span
                        className="absolute inset-0 grid place-items-center rounded-full [backface-visibility:hidden] [transform:rotateY(180deg)]"
                        style={{ background: 'radial-gradient(circle at 40% 35%, #f4efe6, #d9ccb3)', boxShadow: 'inset 0 0 0 6px #b89b5e' }}
                      >
                        <span className="px-6 text-center">
                          <Hanko size={54} char={a.seal_kanji || '誉'} stampOnView={false} label="" />
                          <span className="mt-2 block font-display text-base font-semibold leading-tight text-[#171717]">{a.title}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="bracket scanlines min-h-[18rem] p-7" aria-live="polite">
            {current && (
              <>
                <p className="mono text-[0.62rem] uppercase tracking-[0.3em] text-accent">Achievement unlocked · {current.kind_label}</p>
                <h3 className="mt-3 font-display text-4xl font-semibold">{current.title}</h3>
                <dl className="mt-5 grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
                  {current.organization && (
                    <>
                      <dt className="mono uppercase tracking-wider text-muted">Organizer</dt>
                      <dd>{current.organization}</dd>
                    </>
                  )}
                  {formatDate(current) && (
                    <>
                      <dt className="mono uppercase tracking-wider text-muted">Date</dt>
                      <dd>{formatDate(current)}</dd>
                    </>
                  )}
                </dl>
                {current.description && <p className="mt-5 text-lg">{current.description}</p>}
                <div className="mt-6 flex flex-wrap gap-2">
                  {current.certificate_url && (
                    <a href={current.certificate_url} target="_blank" rel="noopener noreferrer" className="btn">
                      View certificate ↗
                    </a>
                  )}
                  {current.verification_url && (
                    <a href={current.verification_url} target="_blank" rel="noopener noreferrer" className="btn">
                      Verify ↗
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes trophy-unlock{0%{opacity:0;transform:translateY(30px) scale(.7);filter:brightness(3) blur(6px)}60%{opacity:1;filter:brightness(1.6) blur(0)}100%{opacity:1;transform:none;filter:none}}`}</style>
    </section>
  )
}
