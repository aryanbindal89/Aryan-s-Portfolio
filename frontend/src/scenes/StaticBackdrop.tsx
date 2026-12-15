import type { ThemeName } from '@/types/portfolio'
import { PALETTES } from './sceneState'

/** Lightweight SVG landscape used when WebGL is unavailable or Static mode is selected. */
export function StaticBackdrop({ theme }: { theme: ThemeName }) {
  const p = PALETTES[theme]
  return (
    <div className="fixed inset-0 -z-0" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="0.55" stopColor={p.sky[1]} />
            <stop offset="0.75" stopColor={p.sky[2]} />
          </linearGradient>
          <radialGradient id="sb-glow">
            <stop offset="0" stopColor={p.sunGlow} stopOpacity="0.8" />
            <stop offset="1" stopColor={p.sunGlow} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#sb-sky)" />
        <circle cx="800" cy="520" r="420" fill="url(#sb-glow)" />
        <circle cx="800" cy="500" r="190" fill={p.sun} />
        <path d="M0 640 L180 520 L300 590 L470 450 L640 600 L760 540 L900 610 L1080 470 L1260 590 L1420 500 L1600 600 V900 H0Z" fill={p.mountains[1]} />
        <path d="M0 690 L220 600 L380 660 L560 580 L720 680 L980 610 L1180 690 L1380 620 L1600 680 V900 H0Z" fill={p.mountains[3]} />
        <rect y="700" width="1600" height="200" fill={p.water} />
        <g fill={p.toriiRed}>
          <rect x="668" y="470" width="22" height="260" />
          <rect x="910" y="470" width="22" height="260" />
          <rect x="630" y="520" width="340" height="16" />
          <rect x="640" y="470" width="320" height="18" />
        </g>
        <path d="M600 450 Q800 470 1000 450 L1010 430 Q800 452 590 430Z" fill={p.toriiTop} />
      </svg>
    </div>
  )
}
