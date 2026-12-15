/**
 * Original abstract technical illustrations in a manga ink style — deliberately
 * NOT fake product screenshots. One motif per project category.
 */
interface Props {
  slug: string
  category: string
}

function SpeedLines({ cx = 300, cy = 200 }: { cx?: number; cy?: number }) {
  return (
    <g stroke="currentColor" strokeWidth="1" opacity="0.18">
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2
        const r1 = 150 + (i % 3) * 25
        return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * 520} y2={cy + Math.sin(a) * 520} />
      })}
    </g>
  )
}

function Motif({ kind }: { kind: string }) {
  switch (kind) {
    case 'ai-chat':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M150 110 h170 a18 18 0 0 1 18 18 v60 a18 18 0 0 1 -18 18 h-120 l-34 28 v-28 h-16 a18 18 0 0 1 -18 -18 v-60 a18 18 0 0 1 18 -18z" />
          <path d="M290 200 h150 a18 18 0 0 1 18 18 v50 a18 18 0 0 1 -18 18 h-16 v26 l-30 -26 h-104 a18 18 0 0 1 -18 -18 v-50 a18 18 0 0 1 18 -18z" fill="var(--accent)" fillOpacity="0.85" stroke="var(--accent)" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1="175" y1={140 + i * 20} x2={300 - i * 30} y2={140 + i * 20} strokeWidth="5" strokeLinecap="round" />
          ))}
          <g stroke="#fff">
            <circle cx="345" cy="245" r="6" />
            <circle cx="375" cy="235" r="6" />
            <circle cx="405" cy="250" r="6" />
            <path d="M351 244 L369 236 M381 237 L399 248" />
          </g>
        </g>
      )
    case 'code':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square">
          <path d="M200 110 L140 200 L200 290" />
          <path d="M400 110 L460 200 L400 290" />
          <path d="M330 95 L270 305" stroke="var(--accent)" strokeWidth="6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="225" y={140 + i * 32} width={60 + ((i * 37) % 80)} height="10" fill="currentColor" opacity="0.5" stroke="none" />
          ))}
          <circle cx="430" cy="320" r="26" stroke="var(--accent)" />
          <path d="M418 320 l9 9 l17 -19" stroke="var(--accent)" />
        </g>
      )
    case 'health':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3.5">
          <circle cx="300" cy="200" r="120" strokeDasharray="6 10" />
          <path d="M120 210 H220 L245 150 L275 270 L305 120 L330 230 L350 210 H480" stroke="var(--accent)" strokeWidth="5" strokeLinejoin="round" />
          <path d="M300 60 v36 M282 78 h36" strokeWidth="8" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={180 + i * 120} cy="330" r="14" fill="currentColor" fillOpacity="0.15" />
          ))}
        </g>
      )
    case 'peer':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3">
          {[
            [180, 130], [420, 120], [300, 200], [170, 290], [430, 290], [300, 330],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i === 2 ? 30 : 20} fill={i === 2 ? 'var(--accent)' : 'none'} stroke={i === 2 ? 'var(--accent)' : 'currentColor'} />
            </g>
          ))}
          <path d="M180 130 L300 200 L420 120 M170 290 L300 200 L430 290 M300 200 L300 330 M180 130 L170 290 M420 120 L430 290" opacity="0.6" />
          <path d="M288 190 l12 -12 l12 12 M300 178 v26" stroke="#fff" />
        </g>
      )
    case 'shield':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3.5">
          <path d="M300 80 L410 120 V210 C410 280 360 320 300 345 C240 320 190 280 190 210 V120 Z" />
          <path d="M300 110 L385 140 V210 C385 265 345 295 300 315" stroke="var(--accent)" strokeWidth="6" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={80 + i * 18} y={190 + (i % 2) * 18} width="10" height="10" fill="currentColor" stroke="none" opacity={1 - i * 0.12} />
          ))}
          <path d="M175 200 L150 200" strokeWidth="4" />
          <path d="M270 210 l22 22 l40 -46" strokeWidth="7" stroke="var(--accent)" />
        </g>
      )
    case 'docs':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="150" y="90" width="170" height="220" />
          <rect x="175" y="115" width="170" height="220" fill="var(--panel-solid)" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="195" y1={150 + i * 28} x2={315 - (i % 2) * 40} y2={150 + i * 28} strokeWidth="5" opacity="0.6" />
          ))}
          <rect x="360" y="140" width="110" height="110" />
          <path d="M360 170 H470" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={372 + (i % 3) * 32} y={182 + Math.floor(i / 3) * 22} width="18" height="12" fill={i === 5 ? 'var(--accent)' : 'currentColor'} opacity={i === 5 ? 1 : 0.35} stroke="none" />
          ))}
          <circle cx="440" cy="300" r="24" stroke="var(--accent)" />
          <path d="M440 286 v14 l10 8" stroke="var(--accent)" />
        </g>
      )
    default:
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="190" y="110" width="220" height="180" />
          <path d="M190 150 H410" />
          <circle cx="300" cy="225" r="40" stroke="var(--accent)" />
        </g>
      )
  }
}

function kindFor(slug: string, category: string) {
  if (slug === 'aichat') return 'ai-chat'
  if (slug.includes('codementor')) return 'code'
  if (/health/i.test(category)) return 'health'
  if (/edtech|education|hackathon/i.test(category)) return 'peer'
  if (/security|firewall/i.test(category)) return 'shield'
  if (/business|compliance/i.test(category)) return 'docs'
  return 'generic'
}

export function MissionArt({ slug, category }: Props) {
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-fg" aria-hidden="true">
      <SpeedLines />
      <Motif kind={kindFor(slug, category)} />
    </svg>
  )
}
