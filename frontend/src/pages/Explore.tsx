import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Link } from 'react-router-dom'
import { Monogram } from '@/components/brand/Monogram'
import { BRANCHES, STATUS_LABELS } from '@/config/content'
import { LOCATIONS, nearestLocation, player, WORLD_RADIUS, type RealmLocation } from '@/explore/realm'
import { useAppStore, useEffectiveQuality } from '@/stores/useAppStore'
import type { PortfolioBundle, SkillBranch } from '@/types/portfolio'
import { hasWebGL } from '@/utils/quality'

const RealmScene = lazy(() => import('@/explore/RealmScene'))

const LOCATION_BRANCHES: Record<string, SkillBranch[]> = {
  dojo: ['fullstack', 'programming', 'tools'],
  lab: ['ai'],
  cyber: ['security'],
  hangar: ['engineering'],
}
const LOCATION_PROJECT_MATCH: Record<string, RegExp> = {
  dojo: /react|django|business|health|edtech|hackathon/i,
  lab: /ai|gemini|generative/i,
  cyber: /security|firewall/i,
  hangar: /drone|robot|vision|emerging/i,
}

function LocationContent({ loc, data }: { loc: RealmLocation; data: PortfolioBundle }) {
  if (loc.id === 'hall')
    return (
      <ul className="space-y-3">
        {data.achievements.map((a) => (
          <li key={a.id} className="border-l-2 border-[#c9a96e] pl-3">
            <p className="font-semibold">{a.title}</p>
            {a.organization && <p className="text-sm text-white/60">{a.organization}</p>}
            {a.description && <p className="text-sm">{a.description}</p>}
          </li>
        ))}
      </ul>
    )
  if (loc.id === 'shrine')
    return (
      <div className="space-y-3">
        <p>Open to internships, collaborations and hackathon teams.</p>
        {data.profile?.social_links.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="block border border-white/20 px-3 py-2 hover:border-[#e63946]">
            {l.label || l.platform} ↗
          </a>
        ))}
        <Link to="/contact" className="block border border-[#e63946] bg-[#e63946] px-3 py-2 text-center text-white">
          Open the contact form
        </Link>
      </div>
    )
  const branches = LOCATION_BRANCHES[loc.id] ?? []
  const skills = data.skills.filter((s) => branches.includes(s.branch))
  const re = LOCATION_PROJECT_MATCH[loc.id]
  const projects = data.projects.filter((p) => re?.test(`${p.category} ${p.technologies.join(' ')}`))
  return (
    <div className="space-y-5">
      {projects.length > 0 && (
        <div>
          <h3 className="mono text-[0.6rem] uppercase tracking-[0.25em] text-white/60">Missions</h3>
          <ul className="mt-2 space-y-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <p className="font-semibold">
                  {String(p.mission_number).padStart(2, '0')} · {p.title}
                </p>
                <p className="text-sm text-white/70">{p.summary}</p>
                {p.github_url && (
                  <a className="text-sm text-[#e63946] underline" href={p.github_url} target="_blank" rel="noopener noreferrer">
                    Source ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {loc.id === 'hangar' && projects.length === 0 && <p className="text-sm text-white/70">Robotics, drone technology and computer vision are areas Aryan is actively exploring. Projects will appear here as they are published.</p>}
      {branches.map((b) => (
        <div key={b}>
          <h3 className="mono text-[0.6rem] uppercase tracking-[0.25em] text-white/60">{BRANCHES[b].label}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {skills
              .filter((s) => s.branch === b)
              .map((s) => (
                <li key={s.name} className="border border-white/20 px-2 py-1 text-xs" title={STATUS_LABELS[s.status]}>
                  {s.name} <span className="text-white/50">· {STATUS_LABELS[s.status]}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {loc.id === 'cyber' && <p className="text-xs text-white/60">Focused on defensive security, education and authorized practice (labs and CTFs).</p>}
    </div>
  )
}

function MiniMap({ onTeleport }: { onTeleport: (l: RealmLocation) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current!
    const ctx = c.getContext('2d')!
    const S = 160
    const scale = S / 2 / (WORLD_RADIUS + 4)
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, S, S)
      ctx.fillStyle = 'rgba(10,10,14,.85)'
      ctx.beginPath()
      ctx.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(230,57,70,.6)'
      ctx.stroke()
      for (const l of LOCATIONS) {
        ctx.fillStyle = l.color
        ctx.fillRect(S / 2 + l.position[0] * scale - 4, S / 2 + l.position[1] * scale - 4, 8, 8)
      }
      const px = S / 2 + player.x * scale
      const pz = S / 2 + player.z * scale
      ctx.save()
      ctx.translate(px, pz)
      ctx.rotate(-player.heading + Math.PI)
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.moveTo(0, -6)
      ctx.lineTo(4, 4)
      ctx.lineTo(-4, 4)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])
  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const S = 160
    const scale = S / 2 / (WORLD_RADIUS + 4)
    const x = ((e.clientX - r.left) / r.width) * S
    const y = ((e.clientY - r.top) / r.height) * S
    let best: RealmLocation | null = null
    let d = 18
    for (const l of LOCATIONS) {
      const dd = Math.hypot(S / 2 + l.position[0] * scale - x, S / 2 + l.position[1] * scale - y)
      if (dd < d) {
        d = dd
        best = l
      }
    }
    if (best) onTeleport(best)
  }
  return <canvas ref={canvas} width={160} height={160} onClick={onClick} className="h-32 w-32 cursor-pointer sm:h-40 sm:w-40" aria-label="Mini-map. Use the teleport list for keyboard access." role="img" />
}

function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const active = useRef<number | null>(null)
  const move = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId || !base.current) return
    const r = base.current.getBoundingClientRect()
    let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
    let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    const l = Math.hypot(x, y)
    if (l > 1) {
      x /= l
      y /= l
    }
    setKnob({ x, y })
    player.input.x = x
    player.input.z = y
  }
  const end = () => {
    active.current = null
    setKnob({ x: 0, y: 0 })
    player.input.x = 0
    player.input.z = 0
  }
  return (
    <div
      ref={base}
      className="relative h-28 w-28 touch-none rounded-full border border-white/25 bg-black/40"
      onPointerDown={(e) => {
        active.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="Movement joystick"
      role="application"
    >
      <span className="absolute left-1/2 top-1/2 h-11 w-11 rounded-full bg-[#e63946]/80" style={{ transform: `translate(calc(-50% + ${knob.x * 34}px), calc(-50% + ${knob.y * 34}px))` }} />
    </div>
  )
}

export default function Explore({ data }: { data: PortfolioBundle }) {
  const quality = useEffectiveQuality()
  const unlock = useAppStore((s) => s.unlock)
  const webgl = hasWebGL()
  const [near, setNear] = useState<RealmLocation | null>(null)
  const [panel, setPanel] = useState<RealmLocation | null>(null)
  const [help, setHelp] = useState(true)
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const visited = useRef(new Set<string>())
  const drag = useRef<{ id: number; x: number } | null>(null)

  useEffect(() => {
    document.title = 'The Developer Realm — Aryan Agrawal'
    document.documentElement.dataset.theme = 'midnight'
    unlock('realm', 'Realm Walker', 'You entered the Developer Realm.')
    player.x = 0
    player.z = 10
    player.camYaw = 0
    const onDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
      player.keys.add(e.code)
      if (e.code === 'KeyE' || e.code === 'Enter') {
        const n = nearestLocation()
        if (n) setPanel(n)
      }
      if (e.code === 'Escape') setPanel(null)
      if (e.code === 'KeyQ') player.camYaw += 0.3
      if (e.code === 'KeyR') player.camYaw -= 0.3
      setHelp(false)
    }
    const onUp = (e: KeyboardEvent) => player.keys.delete(e.code)
    const onBlur = () => player.keys.clear()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    const t = window.setInterval(() => {
      const n = nearestLocation()
      setNear(n)
      if (n && !visited.current.has(n.id)) {
        visited.current.add(n.id)
        if (visited.current.size === LOCATIONS.length) unlock('realm-all', 'Cartographer', 'You visited every location in the Developer Realm.')
      }
    }, 150)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
      window.clearInterval(t)
      player.keys.clear()
      document.documentElement.dataset.theme = useAppStore.getState().theme ?? 'midnight'
    }
  }, [unlock])

  const teleport = (l: RealmLocation) => {
    // arrive on the plaza side of the location
    const r = Math.hypot(l.position[0], l.position[1])
    player.teleport = [l.position[0] * ((r - 9) / r), l.position[1] * ((r - 9) / r)]
    player.camYaw = Math.atan2(-l.position[0], -l.position[1]) + Math.PI
    setHelp(false)
  }

  return (
    <main id="main" className="fixed inset-0 overflow-hidden bg-[#07070a] text-[#f5f5f5]" data-theme="midnight">
      <h1 className="sr-only">The Developer Realm — an optional 3D world exploring Aryan Agrawal&rsquo;s interests</h1>
      {webgl ? (
        <div
          className="absolute inset-0"
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return
            drag.current = { id: e.pointerId, x: e.clientX }
          }}
          onPointerMove={(e) => {
            if (!drag.current || drag.current.id !== e.pointerId) return
            player.camYaw -= (e.clientX - drag.current.x) * 0.006
            drag.current.x = e.clientX
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerLeave={() => (drag.current = null)}
          style={{ cursor: 'grab', touchAction: 'none' }}
        >
          <ErrorBoundary
            fallback={(retry) => (
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <p className="mono text-xs uppercase tracking-[0.3em] text-[#e63946]">The realm could not load</p>
                  <p className="mt-3 text-sm text-white/70">Check your connection, or use the teleport list to read each location.</p>
                  <button type="button" onClick={retry} className="btn btn-primary mt-5">
                    Try again
                  </button>
                </div>
              </div>
            )}
          >
            <Suspense fallback={<p className="mono caret absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.3em]">Building the realm</p>}>
              <RealmScene quality={quality} achievementCount={data.achievements.length} />
            </Suspense>
          </ErrorBoundary>
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <p className="max-w-md text-white/70">This device cannot render WebGL, so the 3D realm is unavailable. Every location is still reachable from the list.</p>
        </div>
      )}

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-5">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 border border-white/25 bg-black/60 px-3 py-2 backdrop-blur hover:border-[#e63946]">
            <Monogram size={22} title="" />
            <span className="mono text-[0.65rem] uppercase tracking-[0.2em]">Return to portfolio</span>
          </Link>
        </div>
        <div className="pointer-events-auto">{webgl && <MiniMap onTeleport={teleport} />}</div>
      </div>

      {/* teleport list (also the accessible location index) */}
      <nav aria-label="Teleport to location" className="absolute left-3 top-16 w-[min(16rem,calc(100vw-1.5rem))] sm:left-5 sm:top-20">
        <details className="border border-white/20 bg-black/60 backdrop-blur" open={!touch}>
          <summary className="mono cursor-pointer px-3 py-2 text-[0.62rem] uppercase tracking-[0.25em] text-[#e63946]">Teleport</summary>
          <ul className="px-2 pb-2">
            {LOCATIONS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => (webgl ? teleport(l) : setPanel(l))}
                  className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-white/10 ${near?.id === l.id ? 'text-[#e63946]' : ''}`}
                >
                  <span className="kanji w-5 text-center" style={{ color: l.color }} aria-hidden="true">
                    {l.kanji}
                  </span>
                  {l.name.replace('The ', '')}
                </button>
              </li>
            ))}
          </ul>
        </details>
      </nav>

      {help && webgl && (
        <div className="mono pointer-events-none absolute bottom-24 left-1/2 w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 border border-white/20 bg-black/70 p-4 text-center text-[0.68rem] uppercase leading-relaxed tracking-[0.15em] backdrop-blur">
          {touch ? 'Joystick to move · drag to look · tap Interact near a location' : 'WASD / arrows to move · Shift to run · drag or Q/R to turn camera · E to interact'}
        </div>
      )}

      {near && !panel && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 sm:bottom-10">
          <button type="button" onClick={() => setPanel(near)} className="mono border border-[#e63946] bg-black/80 px-5 py-3 text-xs uppercase tracking-[0.2em] backdrop-blur hover:bg-[#e63946]">
            {touch ? 'Interact' : '[E] Interact'} — {near.name}
          </button>
        </div>
      )}

      {touch && webgl && (
        <div className="absolute bottom-6 left-6">
          <Joystick />
        </div>
      )}

      {panel && (
        <aside role="dialog" aria-modal="false" aria-labelledby="realm-panel-title" className="absolute bottom-3 right-3 top-auto max-h-[70svh] w-[min(26rem,calc(100vw-1.5rem))] overflow-y-auto border border-white/20 bg-[#0d0d11]/95 p-5 backdrop-blur sm:bottom-auto sm:right-5 sm:top-52">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kanji text-3xl" style={{ color: panel.color }} aria-hidden="true">
                {panel.kanji}
              </p>
              <h2 id="realm-panel-title" className="font-display text-2xl font-semibold">
                {panel.name}
              </h2>
              <p className="mono text-[0.6rem] uppercase tracking-[0.2em] text-white/60">{panel.subtitle}</p>
            </div>
            <button type="button" onClick={() => setPanel(null)} className="px-2 text-xl text-white/60 hover:text-white" aria-label="Close location panel" autoFocus>
              ×
            </button>
          </div>
          <div className="mt-4">
            <LocationContent loc={panel} data={data} />
          </div>
        </aside>
      )}
    </main>
  )
}
