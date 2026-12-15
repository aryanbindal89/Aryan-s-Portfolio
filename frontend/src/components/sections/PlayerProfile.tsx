import { lazy, Suspense, useRef } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useInView } from '@/hooks/useInView'
import { useAppStore, useEffectiveQuality } from '@/stores/useAppStore'
import type { Community, Experience, Profile, SiteSettings } from '@/types/portfolio'
import { hasWebGL } from '@/utils/quality'
import { Monogram } from '@/components/brand/Monogram'

const AvatarStage = lazy(() => import('@/scenes/Avatar'))

interface Props {
  profile: Profile | null
  experience: Experience[]
  community: Community[]
  settings: SiteSettings
}

function StatRow({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-line py-3 last:border-b-0 sm:grid-cols-[10rem_1fr]">
      <dt className="mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">{k}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

export function PlayerProfile({ profile, experience, community, settings }: Props) {
  const theme = useAppStore((s) => s.theme) ?? 'midnight'
  const quality = useEffectiveQuality()
  const stage = useRef<HTMLDivElement>(null)
  const inView = useInView(stage, '200px')
  const show3D = quality !== 'static' && hasWebGL()
  const glb = (settings.feature_toggles?.avatar_glb_url as string | undefined) ?? (import.meta.env.VITE_AVATAR_GLB_URL as string | undefined) ?? null

  return (
    <section id="profile" aria-labelledby="profile-title" className="section relative z-10">
      <div className="container-x">
        <SectionHeader
          id="profile"
          hud="SYS.PROFILE"
          kanji="己"
          title={<>Player profile</>}
          intro="The person behind the interface — and what he is building toward."
        />

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* avatar stage */}
          <figure ref={stage} className="bracket scanlines relative aspect-[4/5] w-full overflow-hidden">
            <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 60% at 50% 40%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%)' }} />
            {show3D && inView ? (
              <ErrorBoundary fallback={<AvatarPlaceholder />}>
                <Suspense fallback={<AvatarPlaceholder />}>
                  <AvatarStage theme={theme} glbUrl={glb} />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <AvatarPlaceholder />
            )}
            <figcaption className="mono absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-line bg-panel px-4 py-2 text-[0.6rem] uppercase tracking-[0.2em] text-muted">
              <span>Digital avatar</span>
              {!glb && <span title="A licensed or original rigged GLB can replace this procedural model.">Temporary procedural model</span>}
            </figcaption>
          </figure>

          <div>
            <dl className="bracket p-5 sm:p-7" aria-label="Player status">
              <p className="mono mb-3 text-[0.65rem] uppercase tracking-[0.3em] text-accent">Player profile</p>
              <StatRow k="Name">{(profile?.full_name ?? 'Aryan Agrawal').toUpperCase()}</StatRow>
              <StatRow k="Class">FULL-STACK DEVELOPER</StatRow>
              <StatRow k="Specializations">
                <ul className="flex flex-wrap gap-2">
                  {['Artificial Intelligence', 'Web Engineering', 'Cybersecurity'].map((s) => (
                    <li key={s} className="chip !text-fg">
                      {s}
                    </li>
                  ))}
                </ul>
              </StatRow>
              <StatRow k="Affiliation">{profile?.university ? profile.university.toUpperCase() : 'GLA UNIVERSITY'}</StatRow>
              {profile?.degree && <StatRow k="Training">{profile.degree}</StatRow>}
              <StatRow k="Status">
                <span className="mono text-sm tracking-[0.2em] text-accent">LEARNING // BUILDING // EXPLORING</span>
              </StatRow>
            </dl>

            <div className="mt-8 space-y-5 text-lg leading-relaxed">
              {(profile?.biography ?? '').split(/\n{2,}/).filter(Boolean).map((p, i) => (
                <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.85] first-letter:text-accent' : ''}>
                  {p}
                </p>
              ))}
            </div>

            {profile?.interests?.length ? (
              <div className="mt-8">
                <h3 className="mono text-[0.68rem] font-normal uppercase tracking-[0.25em] text-muted">Areas of interest</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.interests.map((i) => (
                    <li key={i} className="chip">
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {(settings.show_experience && experience.length > 0) || (settings.show_community && community.length > 0) ? (
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {settings.show_experience && experience.length > 0 && (
                  <div className="bracket p-5">
                    <h3 className="mono text-[0.68rem] font-normal uppercase tracking-[0.25em] text-accent">Experience</h3>
                    <ul className="mt-3 space-y-3">
                      {experience.map((e) => (
                        <li key={e.id}>
                          <p className="font-semibold">{e.role}</p>
                          <p className="text-sm text-muted">{e.organization}</p>
                          {e.description && <p className="mt-1 text-sm">{e.description}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {settings.show_community && community.length > 0 && (
                  <div className="bracket p-5">
                    <h3 className="mono text-[0.68rem] font-normal uppercase tracking-[0.25em] text-accent">Community</h3>
                    <ul className="mt-3 space-y-3">
                      {community.map((c) => (
                        <li key={c.id}>
                          <p className="font-semibold">{c.name}</p>
                          {c.role && <p className="text-sm text-muted">{c.role}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function AvatarPlaceholder() {
  return (
    <div className="absolute inset-0 grid place-items-center text-fg/80" aria-hidden="true">
      <div className="text-center">
        <Monogram size={120} title="" />
        <p className="mono mt-4 text-[0.6rem] uppercase tracking-[0.3em] text-muted">Avatar standby</p>
      </div>
    </div>
  )
}
