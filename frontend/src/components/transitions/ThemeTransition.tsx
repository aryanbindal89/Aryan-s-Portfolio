import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { shatter } from '@/animations/shatter'
import { silkFragment, silkVertex } from '@/shaders/silk'
import { useAppStore, useEffectiveQuality } from '@/stores/useAppStore'
import type { ThemeName } from '@/types/portfolio'
import { hasWebGL, QUALITY_PROFILES } from '@/utils/quality'
import { playGlint, playSlash } from '@/utils/sound'
import { DawnSwordswoman, ShadowMaiden, type CharacterHandle } from './characters'

/* -------------------------------------------------------------------- */
/* shared helpers                                                       */
/* -------------------------------------------------------------------- */
function useThemeSwitch() {
  const setTheme = useAppStore((s) => s.setTheme)
  return (t: ThemeName) => {
    const y = window.scrollY
    setTheme(t)
    // the theme swap must never move the reader
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }))
  }
}

function lockScroll() {
  const html = document.documentElement
  const prev = html.style.overflow
  const gap = window.innerWidth - html.clientWidth
  html.style.overflow = 'hidden'
  html.style.paddingRight = `${gap}px`
  return () => {
    html.style.overflow = prev
    html.style.paddingRight = ''
  }
}

function useEscape(skip: () => void) {
  const ref = useRef(skip)
  ref.current = skip
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && ref.current()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/* -------------------------------------------------------------------- */
/* DARK → LIGHT: The Dawn Swordswoman                                   */
/* -------------------------------------------------------------------- */
function DawnTransition({ onDone }: { onDone: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const charWrap = useRef<HTMLDivElement>(null)
  const character = useRef<CharacterHandle>(null)
  const slash = useRef<HTMLDivElement>(null)
  const fallback = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const switched = useRef(false)
  const switchTheme = useThemeSwitch()
  const quality = useEffectiveQuality()
  const shardsCount = Math.max(12, QUALITY_PROFILES[quality === 'static' ? 'performance' : quality].shards)
  const webgl = hasWebGL()

  const doSwitch = () => {
    if (switched.current) return
    switched.current = true
    switchTheme('celestial')
  }
  useEscape(() => {
    tl.current?.progress(1)
  })

  useEffect(() => {
    const unlock = lockScroll()
    const w = window.innerWidth
    const h = window.innerHeight
    // slash: from upper-left to lower-right through the screen centre (y-up coords)
    const dir = new THREE.Vector2(1, -0.62).normalize()
    const cssAngle = (Math.atan2(0.62, 1) * 180) / Math.PI

    let renderer: THREE.WebGLRenderer | null = null
    let raf = 0
    const disposables: { dispose: () => void }[] = []
    const shardMeshes: { mesh: THREE.Mesh; edge: THREE.LineSegments; side: number; cx: number; cy: number }[] = []
    let coverMat: THREE.MeshStandardMaterial | null = null
    let lightMat: THREE.MeshBasicMaterial | null = null

    if (webgl && canvasHost.current) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'ultra' ? 2 : 1.25))
      renderer.setSize(w, h)
      canvasHost.current.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const fov = 50
      const camera = new THREE.PerspectiveCamera(fov, w / h, 1, 5000)
      camera.position.z = h / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2))
      scene.add(new THREE.AmbientLight('#ffffff', 0.35))
      const key = new THREE.DirectionalLight('#fff4d6', 2.2)
      key.position.set(-0.4, 0.6, 1)
      scene.add(key)

      lightMat = new THREE.MeshBasicMaterial({ color: '#fff7e6', transparent: true, opacity: 0 })
      const lightPlane = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, h * 3), lightMat)
      lightPlane.position.z = -400
      scene.add(lightPlane)
      disposables.push(lightPlane.geometry, lightMat)

      coverMat = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.18, metalness: 0.75, transparent: true, opacity: 0 })
      disposables.push(coverMat)
      for (const s of shatter(w + 4, h + 4, [0, 0], [dir.x, dir.y], shardsCount, 7)) {
        const shape = new THREE.Shape(s.poly.map(([x, y]) => new THREE.Vector2(x - s.center[0], y - s.center[1])))
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: false })
        const mesh = new THREE.Mesh(geo, coverMat)
        mesh.position.set(s.center[0], s.center[1], 0)
        const edgeMat = new THREE.LineBasicMaterial({ color: '#ffe6a8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)
        edge.position.z = 5.5
        mesh.add(edge)
        scene.add(mesh)
        shardMeshes.push({ mesh, edge, side: s.side, cx: s.center[0], cy: s.center[1] })
        disposables.push(geo, edge.geometry, edgeMat)
      }
      const loop = () => {
        renderer!.render(scene, camera)
        raf = requestAnimationFrame(loop)
      }
      loop()
    }

    const ch = character.current
    const cover = { o: 0 }
    const t = gsap.timeline({
      onComplete: () => {
        doSwitch()
        onDone()
      },
    })
    tl.current = t

    // 1 — darkness gathers over the page
    if (coverMat) t.to(cover, { o: 1, duration: 0.7, ease: 'power2.in', onUpdate: () => void (coverMat!.opacity = cover.o) }, 0)
    else t.to(fallback.current, { opacity: 1, duration: 0.7 }, 0)
    // 2 — she steps out of the shadows
    t.fromTo(charWrap.current, { opacity: 0, x: -60, filter: 'brightness(0) blur(6px)' }, { opacity: 1, x: 0, filter: 'brightness(1) blur(0px)', duration: 1.0, ease: 'power2.out' }, 0.45)
    // 3 — slow cinematic push-in
    t.to(charWrap.current, { scale: 1.07, x: 30, duration: 1.1, ease: 'sine.inOut' }, 1.2)
    // 4 — a single golden glint travels up the blade
    if (ch?.glint) {
      const g = { p: 0 }
      const stops = ch.glint.querySelectorAll('stop')
      t.add(() => playGlint(), 1.9).to(g, {
        p: 1,
        duration: 0.45,
        ease: 'power1.inOut',
        onUpdate: () => {
          stops[1].setAttribute('offset', String(Math.max(0, g.p - 0.06)))
          stops[2].setAttribute('offset', String(g.p))
          stops[3].setAttribute('offset', String(Math.min(1, g.p + 0.06)))
          stops[2].setAttribute('stop-color', '#fff1c2')
        },
      }, 1.9)
      const flare = ch.root?.querySelector('.tip-flare')
      if (flare) t.fromTo(flare, { attr: { r: 0 } }, { attr: { r: 22 }, duration: 0.12, yoyo: true, repeat: 1 }, 2.28)
    }
    // 5 — one decisive diagonal cut
    if (ch?.weapon) t.to(ch.weapon, { rotation: 128, svgOrigin: '412 204', duration: 0.16, ease: 'power4.in' }, 2.45)
    t.add(() => playSlash(), 2.45)
    t.fromTo(slash.current, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.16, ease: 'power4.out' }, 2.52)
    t.add(doSwitch, 2.6)
    // 6 — light pours through the cut, cracks race outward
    if (lightMat) t.to(lightMat, { opacity: 1, duration: 0.2 }, 2.62)
    shardMeshes.forEach((s) => {
      const off = Math.min(0.5, Math.hypot(s.cx, s.cy) / Math.max(w, h))
      t.to(s.mesh.position, { x: s.cx + -dir.y * s.side * 10, y: s.cy + dir.x * s.side * 10, duration: 0.25, ease: 'power2.out' }, 2.62)
      t.to(s.edge.material as THREE.LineBasicMaterial, { opacity: 0.95, duration: 0.18 }, 2.68 + off)
    })
    t.to(slash.current, { opacity: 0, duration: 0.3 }, 2.9)
    // 7 — the darkness shatters into flying fragments
    shardMeshes.forEach((s) => {
      const nx = -dir.y * s.side
      const ny = dir.x * s.side
      const radial = new THREE.Vector2(s.cx, s.cy).normalize()
      const speed = gsap.utils.random(500, 1200)
      const delay = 3.15 + gsap.utils.random(0, 0.18)
      t.to(s.mesh.position, {
        x: s.cx + (nx * 0.6 + radial.x * 0.8) * speed,
        y: s.cy + (ny * 0.6 + radial.y * 0.8) * speed - gsap.utils.random(0, 200),
        z: gsap.utils.random(150, 900),
        duration: 1.15,
        ease: 'power2.in',
      }, delay)
      t.to(s.mesh.rotation, { x: gsap.utils.random(-4, 4), y: gsap.utils.random(-4, 4), z: gsap.utils.random(-2, 2), duration: 1.15, ease: 'power1.in' }, delay)
      t.to(s.edge.material as THREE.LineBasicMaterial, { opacity: 0, duration: 0.6 }, delay + 0.4)
    })
    if (!webgl) {
      t.to(fallback.current!.querySelector('.fa'), { xPercent: -30, yPercent: -40, opacity: 0, duration: 0.9, ease: 'power3.in' }, 3.1)
      t.to(fallback.current!.querySelector('.fb'), { xPercent: 30, yPercent: 40, opacity: 0, duration: 0.9, ease: 'power3.in' }, 3.1)
    }
    // she dissolves into the dawn light
    t.to(charWrap.current, { opacity: 0, filter: 'brightness(2.2) blur(8px)', duration: 0.7 }, 3.25)
    // 8 — golden-white light floods, then settles into Celestial Ronin
    if (lightMat) t.to(lightMat, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, 3.9)
    t.to(wrap.current, { opacity: 0, duration: 0.35 }, 4.45)

    gsap.set(slash.current, { rotation: cssAngle, xPercent: -50, yPercent: -50 })

    return () => {
      t.kill()
      cancelAnimationFrame(raf)
      disposables.forEach((d) => d.dispose())
      renderer?.dispose()
      renderer?.forceContextLoss()
      renderer?.domElement.remove()
      unlock()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={wrap} className="fixed inset-0 z-[110] overflow-hidden" role="status" aria-live="polite">
      <span className="sr-only">Switching to the Celestial Ronin light theme. Press Escape to skip.</span>
      <div ref={canvasHost} className="absolute inset-0" />
      {!webgl && (
        <div ref={fallback} className="absolute inset-0 opacity-0">
          <div className="fa absolute inset-0 bg-[#0b0b0e]" style={{ clipPath: 'polygon(0 0,100% 0,100% 20%,0 81%)' }} />
          <div className="fb absolute inset-0 bg-[#0b0b0e]" style={{ clipPath: 'polygon(0 81%,100% 20%,100% 100%,0 100%)' }} />
        </div>
      )}
      <div ref={charWrap} className="absolute bottom-[-4vh] left-[2vw] h-[96vh] origin-bottom opacity-0 md:left-[8vw]">
        <DawnSwordswoman ref={character} className="h-full w-auto overflow-visible" />
      </div>
      <div
        ref={slash}
        className="absolute left-1/2 top-1/2 h-[3px] w-[180vmax] opacity-0"
        style={{ background: 'linear-gradient(90deg, transparent, #ffe9b0 20%, #fff 50%, #ffe9b0 80%, transparent)', boxShadow: '0 0 40px 10px rgba(255, 220, 150, .85)' }}
      />
      <p className="mono pointer-events-none absolute bottom-5 right-6 text-[0.62rem] uppercase tracking-[0.3em] text-white/60">Esc to skip</p>
    </div>
  )
}

/* -------------------------------------------------------------------- */
/* LIGHT → DARK: The Shadow Maiden                                      */
/* -------------------------------------------------------------------- */
function ShadowTransition({ onDone }: { onDone: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const emberCanvas = useRef<HTMLCanvasElement>(null)
  const charWrap = useRef<HTMLDivElement>(null)
  const character = useRef<CharacterHandle>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const switched = useRef(false)
  const switchTheme = useThemeSwitch()
  const quality = useEffectiveQuality()
  const segs = Math.max(16, QUALITY_PROFILES[quality === 'static' ? 'performance' : quality].clothSegments)
  const webgl = hasWebGL()

  const doSwitch = () => {
    if (switched.current) return
    switched.current = true
    switchTheme('midnight')
  }
  useEscape(() => tl.current?.progress(1))

  useEffect(() => {
    const unlock = lockScroll()
    const w = window.innerWidth
    const h = window.innerHeight
    let renderer: THREE.WebGLRenderer | null = null
    let raf = 0
    let uniforms: Record<string, { value: number }> | null = null
    const disposables: { dispose: () => void }[] = []
    const hand = () => {
      const el = character.current?.root?.querySelector('.hand')
      if (!el) return -w
      const r = el.getBoundingClientRect()
      return r.left + r.width / 2
    }
    const state = { holding: false, settle: 0, dissolve: 0 }

    if (webgl && canvasHost.current) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(w, h)
      canvasHost.current.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -10, 10)
      uniforms = {
        uEdge: { value: -w * 2 },
        uWidth: { value: w * 1.3 },
        uHeight: { value: h * 1.2 },
        uTime: { value: 0 },
        uSettle: { value: 0 },
        uDissolve: { value: 0 },
      }
      const geo = new THREE.PlaneGeometry(1, 1, segs, Math.round(segs / 2))
      const mat = new THREE.ShaderMaterial({ vertexShader: silkVertex, fragmentShader: silkFragment, uniforms, side: THREE.DoubleSide })
      scene.add(new THREE.Mesh(geo, mat))
      disposables.push(geo, mat)
      const start = performance.now()
      const loop = () => {
        uniforms!.uTime.value = (performance.now() - start) / 1000
        if (state.holding) uniforms!.uEdge.value = hand() - w / 2 + 6
        uniforms!.uSettle.value = state.settle
        uniforms!.uDissolve.value = state.dissolve
        renderer!.render(scene, camera)
        raf = requestAnimationFrame(loop)
      }
      loop()
    }

    // ember particles (2D canvas)
    const ctx = emberCanvas.current!.getContext('2d')!
    emberCanvas.current!.width = w
    emberCanvas.current!.height = h
    type P = { x: number; y: number; vx: number; vy: number; life: number; size: number }
    let embers: P[] = []
    let emberRaf = 0
    const emberLoop = () => {
      ctx.clearRect(0, 0, w, h)
      const spawn = state.dissolve > 0 && state.dissolve < 0.95 ? (quality === 'performance' ? 3 : 8) : 0
      for (let i = 0; i < spawn; i++)
        embers.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.3) * 1.2, vy: -0.6 - Math.random() * 1.8, life: 1, size: 1 + Math.random() * 2.6 })
      embers = embers.filter((p) => p.life > 0)
      for (const p of embers) {
        p.x += p.vx
        p.y += p.vy
        p.life -= 0.012
        ctx.fillStyle = `rgba(${230 + Math.random() * 25 | 0}, ${60 + p.life * 60 | 0}, 40, ${p.life})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * p.life + 0.3, 0, Math.PI * 2)
        ctx.fill()
      }
      emberRaf = requestAnimationFrame(emberLoop)
    }
    emberLoop()

    const ch = character.current
    const t = gsap.timeline({
      onComplete: () => {
        doSwitch()
        onDone()
      },
    })
    tl.current = t
    // 1–3 — she enters from the left, hair and sleeves already in motion
    t.fromTo(charWrap.current, { x: -w * 0.35, opacity: 0, filter: 'blur(6px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power2.out' }, 0)
    if (ch?.arm) t.fromTo(ch.arm, { rotation: 62, svgOrigin: '386 250' }, { rotation: 0, svgOrigin: '386 250', duration: 0.45, ease: 'back.out(1.6)' }, 0.75)
    // 4 — she takes hold of the silk
    t.add(() => void (state.holding = true), 1.05)
    if (!webgl) t.to(canvasHost.current, { opacity: 1, duration: 0.1 }, 1.05)
    // 5–7 — and draws it across the whole screen
    t.to(charWrap.current, { x: w + 40, duration: 2.0, ease: 'power2.inOut' }, 1.15)
    if (!webgl) t.fromTo(canvasHost.current!.firstElementChild, { xPercent: -100 }, { xPercent: 0, duration: 2.0, ease: 'power2.inOut' }, 1.15)
    // 8 — fully covered: the theme changes underneath
    t.add(() => {
      state.holding = false
      if (uniforms) uniforms.uEdge.value = w * 0.7
      doSwitch()
    }, 3.15)
    t.to(state, { settle: 1, duration: 0.5 }, 3.15)
    t.to(charWrap.current, { opacity: 0, duration: 0.35 }, 3.0)
    // 9 — the silk dissolves into dark particles and crimson embers
    t.to(state, { dissolve: 1, duration: 1.1, ease: 'power1.in' }, 3.35)
    if (!webgl) t.to(canvasHost.current, { opacity: 0, duration: 1.0 }, 3.35)
    // 10 — Midnight Ascension revealed
    t.to(wrap.current, { opacity: 0, duration: 0.3 }, 4.5)

    return () => {
      t.kill()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(emberRaf)
      disposables.forEach((d) => d.dispose())
      renderer?.dispose()
      renderer?.forceContextLoss()
      renderer?.domElement.remove()
      unlock()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={wrap} className="fixed inset-0 z-[110] overflow-hidden" role="status" aria-live="polite">
      <span className="sr-only">Switching to the Midnight Ascension dark theme. Press Escape to skip.</span>
      <div ref={canvasHost} className={`absolute inset-0 ${webgl ? '' : 'opacity-0'}`}>
        {!webgl && <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #050507 80%, #3a0d12)' }} />}
      </div>
      <canvas ref={emberCanvas} className="pointer-events-none absolute inset-0 h-full w-full" />
      <div ref={charWrap} className="absolute bottom-[-3vh] left-[-4vw] h-[92vh] opacity-0">
        <ShadowMaiden ref={character} className="h-full w-auto overflow-visible" />
      </div>
      <p className="mono pointer-events-none absolute bottom-5 right-6 text-[0.62rem] uppercase tracking-[0.3em] text-[#171717]/60">Esc to skip</p>
    </div>
  )
}

export default function ThemeTransition() {
  const kind = useAppStore((s) => s.transition)
  const end = useAppStore((s) => s.endTransition)
  if (!kind) return null
  return kind === 'dawn' ? <DawnTransition key="dawn" onDone={end} /> : <ShadowTransition key="shadow" onDone={end} />
}
