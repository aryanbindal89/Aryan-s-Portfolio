import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

/**
 * Original anime-style characters drawn as layered vector art and animated
 * live (hair strands and sleeves are re-computed every frame). They are
 * cinematic silhouettes with rim lighting — a production placeholder until
 * the approved, rigged character models are delivered (see docs/animation-storyboard.md).
 */

export interface CharacterHandle {
  root: SVGSVGElement | null
  weapon: SVGGElement | null
  arm: SVGGElement | null
  glint: SVGLinearGradientElement | null
}

type Strand = { x: number; y: number; len: number; angle: number; width: number; phase: number; curl: number }

function strandPath(s: Strand, t: number, wind: number) {
  // a tapered ribbon following a damped travelling wave
  const pts: [number, number][] = []
  const segs = 10
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    const wave = Math.sin(t * 2.2 + s.phase - u * 4) * 26 * u * wind + Math.sin(t * 3.1 + s.phase * 2 - u * 7) * 8 * u * wind
    const a = s.angle + s.curl * u
    const px = s.x + Math.cos(a) * s.len * u - Math.sin(a) * wave
    const py = s.y + Math.sin(a) * s.len * u + Math.cos(a) * wave
    pts.push([px, py])
  }
  const left: string[] = []
  const right: string[] = []
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]
    const [nx, ny] = pts[Math.min(i + 1, pts.length - 1)]
    const [px, py] = pts[Math.max(i - 1, 0)]
    let dx = nx - px
    let dy = ny - py
    const l = Math.hypot(dx, dy) || 1
    dx /= l
    dy /= l
    const w = s.width * (1 - i / segs) * 0.5 + 0.4
    left.push(`${(x - dy * w).toFixed(1)},${(y + dx * w).toFixed(1)}`)
    right.unshift(`${(x + dy * w).toFixed(1)},${(y - dx * w).toFixed(1)}`)
  }
  return `M${left.join(' L')} L${right.join(' L')} Z`
}

function useStrands(strands: Strand[], wind: () => number) {
  const refs = useRef<(SVGPathElement | null)[]>([])
  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = () => {
      const t = (performance.now() - start) / 1000
      const w = wind()
      strands.forEach((s, i) => refs.current[i]?.setAttribute('d', strandPath(s, t, w)))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [strands, wind])
  return refs
}

function makeHair(seed: number, count: number, origin: [number, number], baseAngle: number, spread: number, len: [number, number], width: [number, number]): Strand[] {
  let a = seed
  const rnd = () => ((a = (a * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: count }, (_, i) => ({
    x: origin[0] + (rnd() - 0.5) * 34,
    y: origin[1] + (rnd() - 0.5) * 40 + i * 1.5,
    len: len[0] + rnd() * (len[1] - len[0]),
    angle: baseAngle + (rnd() - 0.5) * spread,
    width: width[0] + rnd() * (width[1] - width[0]),
    phase: rnd() * Math.PI * 2,
    curl: (rnd() - 0.5) * 0.6,
  }))
}

/* ======================= DAWN SWORDSWOMAN ========================== */
export const DawnSwordswoman = forwardRef<CharacterHandle, { className?: string; style?: React.CSSProperties }>(function DawnSwordswoman(props, ref) {
  const root = useRef<SVGSVGElement>(null)
  const weapon = useRef<SVGGElement>(null)
  const arm = useRef<SVGGElement>(null)
  const glint = useRef<SVGLinearGradientElement>(null)
  useImperativeHandle(ref, () => ({ root: root.current, weapon: weapon.current, arm: arm.current, glint: glint.current }))

  const hair = useRef(makeHair(11, 26, [300, 120], Math.PI * 0.82, 0.55, [260, 420], [10, 22])).current
  const bangs = useRef(makeHair(5, 7, [360, 100], Math.PI * 0.45, 0.4, [60, 95], [8, 12])).current
  const sleeve = useRef(makeHair(3, 5, [262, 300], Math.PI * 0.62, 0.25, [180, 240], [34, 48])).current
  const wind = useRef(() => 1).current
  const hairRefs = useStrands(hair, wind)
  const bangRefs = useStrands(bangs, wind)
  const sleeveRefs = useStrands(sleeve, wind)

  const silhouette = '#0d0d12'
  const rim = 'url(#dawn-rim)'
  return (
    <svg ref={root} viewBox="0 -220 640 1110" className={props.className} style={props.style} aria-hidden="true">
      <defs>
        <linearGradient id="dawn-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#dfe3ea" />
          <stop offset="1" stopColor="#9aa3b2" />
        </linearGradient>
        <linearGradient id="dawn-rim" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="1" stopColor="#c9a96e" />
        </linearGradient>
        <linearGradient ref={glint} id="dawn-blade" x1="0" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#8d9198" />
          <stop offset="0.45" stopColor="#e9ecef" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e9ecef" />
          <stop offset="1" stopColor="#9aa0a7" />
        </linearGradient>
        <filter id="dawn-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* flowing back hair */}
      <g fill="url(#dawn-hair)" opacity="0.95">
        {hair.map((_, i) => (
          <path key={i} ref={(el) => void (hairRefs.current[i] = el)} />
        ))}
      </g>
      {/* trailing furisode sleeve */}
      <g fill={silhouette} stroke="#c9a96e" strokeWidth="1.2" strokeOpacity="0.6">
        {sleeve.map((_, i) => (
          <path key={i} ref={(el) => void (sleeveRefs.current[i] = el)} />
        ))}
      </g>

      {/* body: haori + hakama, rim-lit from the right */}
      <g filter="url(#dawn-glow)">
        <path
          d="M276 236 C300 226 360 226 388 238 L404 330 C406 380 396 420 392 440 C412 560 446 700 478 872 L362 872 L332 640 L302 872 L176 872 C206 700 236 560 268 440 C260 400 258 360 262 320 Z"
          fill={silhouette}
          stroke={rim}
          strokeWidth="3"
        />
        {/* gold obi */}
        <path d="M266 398 L396 398 L394 440 L268 440 Z" fill="#b89b5e" />
        <path d="M300 398 L318 440 M340 398 L322 440" stroke="#fff4d6" strokeWidth="2" />
        {/* collar (eri) */}
        <path d="M312 232 L336 300 L360 232" fill="none" stroke="#f4efe6" strokeWidth="6" />
        {/* neck */}
        <path d="M318 205 L346 205 L350 240 L314 240 Z" fill="#e9d6c8" />
        {/* head — profile facing right */}
        <path
          d="M300 95 C330 80 372 92 382 128 C386 142 384 152 392 166 L384 172 C386 182 382 190 374 194 C368 206 352 214 336 212 C318 210 300 196 292 172 C284 148 284 112 300 95 Z"
          fill="#f1e2d6"
          stroke={rim}
          strokeWidth="2.5"
        />
        {/* eye + lashes */}
        <path d="M352 142 C360 136 372 137 378 143" fill="none" stroke="#141418" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="366" cy="148" rx="5" ry="7" fill="#c9a96e" />
        <circle cx="364.5" cy="145.5" r="1.6" fill="#fff" />
        <path d="M352 128 C360 124 370 124 378 128" fill="none" stroke="#c9ced8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M368 186 L378 184" stroke="#b06a6a" strokeWidth="2" strokeLinecap="round" />
        {/* top hair mass */}
        <path d="M288 150 C276 96 310 66 350 72 C378 76 396 98 392 128 C380 110 360 100 336 104 C316 108 300 124 296 160 Z" fill="url(#dawn-hair)" />
        {/* hair ornament: gold kanzashi */}
        <path d="M300 92 L262 60" stroke="#c9a96e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="260" cy="58" r="6" fill="#e63946" />
      </g>
      <g fill="url(#dawn-hair)">
        {bangs.map((_, i) => (
          <path key={i} ref={(el) => void (bangRefs.current[i] = el)} />
        ))}
      </g>

      {/* arms + katana in hassō stance; the group pivots at the hands for the slash */}
      <g ref={arm}>
        <path d="M384 252 Q446 262 420 206" fill="none" stroke={silhouette} strokeWidth="30" strokeLinecap="round" />
        <path d="M384 252 Q446 262 420 206" fill="none" stroke="#fff4d6" strokeWidth="2" strokeOpacity="0.8" transform="translate(8 2)" />
        <g ref={weapon} style={{ transformOrigin: '412px 204px', transformBox: 'view-box' }}>
          {/* tsuka */}
          <rect x="404" y="204" width="16" height="78" fill="#121214" stroke="#c9a96e" strokeWidth="1.5" />
          {/* tsuba */}
          <ellipse cx="412" cy="202" rx="20" ry="6" fill="#b8924a" />
          {/* curved blade */}
          <path d="M406 198 C404 60 420 -80 452 -196 L456 -192 C432 -70 420 64 418 198 Z" fill="url(#dawn-blade)" stroke="#fff" strokeWidth="0.8" />
          <circle className="tip-flare" cx="454" cy="-194" r="0" fill="#fffbe8" />
        </g>
        <circle cx="412" cy="214" r="14" fill="#f1e2d6" />
      </g>
    </svg>
  )
})

/* ========================= SHADOW MAIDEN =========================== */
export const ShadowMaiden = forwardRef<CharacterHandle, { className?: string; style?: React.CSSProperties }>(function ShadowMaiden(props, ref) {
  const root = useRef<SVGSVGElement>(null)
  const arm = useRef<SVGGElement>(null)
  useImperativeHandle(ref, () => ({ root: root.current, weapon: null, arm: arm.current, glint: null }))

  const hair = useRef(makeHair(23, 30, [292, 120], Math.PI * 0.75, 0.5, [330, 520], [12, 24])).current
  const sleeve = useRef(makeHair(9, 6, [268, 290], Math.PI * 0.7, 0.3, [200, 280], [36, 54])).current
  const wind = useRef(() => 1).current
  const hairRefs = useStrands(hair, wind)
  const sleeveRefs = useStrands(sleeve, wind)
  const kimono = '#09090b'

  return (
    <svg ref={root} viewBox="0 -40 700 930" className={props.className} style={props.style} aria-hidden="true">
      <defs>
        <linearGradient id="sm-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c1c22" />
          <stop offset="0.6" stopColor="#0b0b0e" />
          <stop offset="1" stopColor="#3a0d12" />
        </linearGradient>
        <filter id="sm-rim" x="-30%" y="-30%" width="160%" height="160%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d" />
          <feFlood floodColor="#e63946" />
          <feComposite in2="d" operator="in" result="red" />
          <feGaussianBlur in="red" stdDeviation="5" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#sm-rim)">
        <g fill="url(#sm-hair)">
          {hair.map((_, i) => (
            <path key={i} ref={(el) => void (hairRefs.current[i] = el)} />
          ))}
        </g>
        <g fill={kimono} stroke="#8b0000" strokeWidth="1.2">
          {sleeve.map((_, i) => (
            <path key={i} ref={(el) => void (sleeveRefs.current[i] = el)} />
          ))}
        </g>
        {/* kimono body — long, trailing hem */}
        <path
          d="M276 236 C300 226 360 226 388 238 L402 330 C404 380 398 430 396 470 C420 600 450 720 500 872 L150 872 C196 720 236 600 266 470 C260 410 258 360 262 320 Z"
          fill={kimono}
        />
        {/* crimson embroidery: seigaiha arcs and a branch of plum blossoms */}
        <g fill="none" stroke="#b3141f" strokeWidth="2" opacity="0.9">
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 5 - (r % 2) }, (_, c) => (
              <path key={`${r}-${c}`} d={`M${226 + c * 50 + (r % 2) * 25} ${820 - r * 22} a25 25 0 0 1 50 0`} />
            )),
          )}
          <path d="M300 300 C330 340 320 380 352 420" strokeWidth="2.5" />
        </g>
        {[
          [318, 330], [338, 372], [352, 416], [308, 360],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} fill="#e63946">
            {Array.from({ length: 5 }, (_, k) => (
              <circle key={k} cx={Math.cos((k / 5) * Math.PI * 2) * 5} cy={Math.sin((k / 5) * Math.PI * 2) * 5} r="4" />
            ))}
            <circle r="2.5" fill="#c9a96e" />
          </g>
        ))}
        {/* crimson obi */}
        <path d="M264 404 L398 404 L396 452 L266 452 Z" fill="#8b0000" />
        <path d="M268 428 L396 428" stroke="#c9a96e" strokeWidth="2" />
        <path d="M318 205 L346 205 L350 240 L314 240 Z" fill="#e8d2c4" />
        <path
          d="M300 95 C330 80 372 92 382 128 C386 142 384 152 392 166 L384 172 C386 182 382 190 374 194 C368 206 352 214 336 212 C318 210 300 196 292 172 C284 148 284 112 300 95 Z"
          fill="#efdcd0"
        />
        <path d="M352 146 C360 140 372 141 378 147" fill="none" stroke="#0b0b0e" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="366" cy="151" rx="4.5" ry="5.5" fill="#b3141f" />
        <path d="M368 186 L378 184" stroke="#8b0000" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M286 160 C270 96 306 62 350 70 C380 74 398 98 394 132 C380 108 356 100 334 104 C312 110 298 126 294 166 Z" fill="url(#sm-hair)" />
        <path d="M312 232 L336 300 L360 232" fill="none" stroke="#b3141f" strokeWidth="5" />
      </g>
      {/* reaching arm — pivots at the shoulder */}
      <g ref={arm} style={{ transformOrigin: '386px 250px', transformBox: 'view-box' }}>
        <path d="M386 250 C440 262 500 262 556 250" fill="none" stroke={kimono} strokeWidth="34" strokeLinecap="round" />
        <path d="M386 250 C440 262 500 262 556 250" fill="none" stroke="#e63946" strokeWidth="1.5" transform="translate(0 -16)" opacity="0.8" />
        <circle className="hand" cx="566" cy="250" r="13" fill="#efdcd0" />
      </g>
    </svg>
  )
})
