import { Monogram } from '@/components/brand/Monogram'
import { Hanko } from '@/components/brand/Hanko'
import type { Profile } from '@/types/portfolio'

export function Footer({ profile }: { profile: Profile | null }) {
  const year = new Date().getFullYear()
  return (
    <footer className="relative z-10 border-t border-line" style={{ background: 'var(--bg)' }}>
      <div className="container-x flex flex-col items-center justify-between gap-6 py-10 md:flex-row">
        <div className="flex items-center gap-4">
          <Monogram size={44} />
          <div>
            <p className="font-display text-xl font-semibold tracking-wide">{profile?.full_name ?? 'Aryan Agrawal'}</p>
            <p className="mono text-[0.65rem] uppercase tracking-[0.25em] text-muted">Beyond the code</p>
          </div>
        </div>
        <p className="text-center text-sm text-muted">
          Designed &amp; engineered with React, Three.js and Django. © {year} {profile?.full_name ?? 'Aryan Agrawal'}.
        </p>
        <Hanko size={52} />
      </div>
      {/* Hidden developer message for the curious (Easter egg) */}
      <p className="sr-only">
        Developer note: there are three hidden crests on this site. The terminal knows more than it admits.
      </p>
    </footer>
  )
}
