import { useAppStore, useReducedMotion } from '@/stores/useAppStore'
import { trackEvent } from '@/services/api'

/** Circular crest: crescent moon in Midnight Ascension, rayed sun in Celestial Ronin. */
export function KamonToggle({ size = 44 }: { size?: number }) {
  const theme = useAppStore((s) => s.theme) ?? 'midnight'
  const transition = useAppStore((s) => s.transition)
  const startTransition = useAppStore((s) => s.startTransition)
  const setTheme = useAppStore((s) => s.setTheme)
  const reduced = useReducedMotion()
  const dark = theme === 'midnight'
  const next = dark ? 'Celestial Ronin (light)' : 'Midnight Ascension (dark)'

  const onClick = () => {
    if (transition) return
    trackEvent('theme_switch')
    if (reduced) {
      setTheme(dark ? 'celestial' : 'midnight')
      return
    }
    startTransition(dark ? 'dawn' : 'shadow')
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Switch theme to ${next}`}
      title={`Switch to ${next}`}
      aria-busy={!!transition}
      className="group relative grid place-items-center rounded-full transition-transform hover:rotate-[30deg] focus-visible:rotate-[30deg]"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        {dark ? (
          <g>
            <path d="M62 24a28 28 0 1 0 0 52a24 24 0 1 1 0-52z" fill="var(--silver)" />
            <circle cx="66" cy="38" r="2.2" fill="var(--accent)" />
            <circle cx="72" cy="56" r="1.4" fill="var(--accent)" />
          </g>
        ) : (
          <g>
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M50 14 L53 26 L47 26 Z" fill="var(--gold)" transform={`rotate(${i * 30} 50 50)`} />
            ))}
            <circle cx="50" cy="50" r="18" fill="var(--accent)" />
          </g>
        )}
      </svg>
    </button>
  )
}
