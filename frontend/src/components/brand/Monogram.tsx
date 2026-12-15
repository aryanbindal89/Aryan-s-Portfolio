import { MONOGRAM_PATHS } from './monogramPaths'

/**
 * Original "AA" crest: a kamon-style double ring enclosing two interlocking
 * blade-chevrons (the two A's). Their inner legs cross like drawn katanas and
 * a single torii-like crossbar binds them.
 */
interface Props {
  size?: number
  className?: string
  title?: string
  animated?: boolean
}


export function Monogram({ size = 40, className = '', title = 'Aryan Agrawal crest', animated = false }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      data-animated={animated || undefined}
    >
      <title>{title}</title>
      <g fill="none" stroke="currentColor" strokeLinejoin="miter" strokeLinecap="square">
        <circle cx="50" cy="50" r="46" strokeWidth="2.2" className="mono-ring" />
        <circle cx="50" cy="50" r="40.5" strokeWidth="0.8" opacity="0.55" />
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="4"
            x2="50"
            y2="9.5"
            strokeWidth="2"
            transform={`rotate(${i * 45} 50 50)`}
            opacity={i % 2 ? 0.5 : 1}
          />
        ))}
        <path d={MONOGRAM_PATHS.a1} strokeWidth="5.2" className="mono-a1" />
        <path d={MONOGRAM_PATHS.a2} strokeWidth="5.2" className="mono-a2" />
        <path d={MONOGRAM_PATHS.bar} strokeWidth="3" stroke="var(--accent, #e63946)" className="mono-bar" />
        <path d="M50 30 L53.2 34 L50 38 L46.8 34 Z" fill="var(--accent, #e63946)" stroke="none" />
      </g>
    </svg>
  )
}
