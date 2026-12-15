import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MONOGRAM_PATHS } from '@/components/brand/monogramPaths'
import { sceneState } from '@/scenes/sceneState'
import { trackEvent } from '@/services/api'
import { playActivate, playSlash } from '@/utils/sound'

interface Task {
  label: string
  run: () => Promise<unknown>
}

/**
 * SYSTEM AWAKENING — a short, skippable title sequence.
 * Status lines resolve on real work (fonts, 3D engine chunk, content); the
 * cinematic beats that follow are short and can be skipped at any time.
 */
export function IntroSequence({ onDone, tasks }: { onDone: () => void; tasks: Task[] }) {
  const root = useRef<HTMLDivElement>(null)
  const skipBtn = useRef<HTMLButtonElement>(null)
  const [lines, setLines] = useState<{ label: string; done: boolean }[]>([])
  const [ready, setReady] = useState(false)
  const finished = useRef(false)
  const tl = useRef<gsap.core.Timeline | null>(null)
  // slash angle that matches the diagonal clip of the two halves at any aspect ratio
  const angle = (Math.atan2(-0.4 * window.innerHeight, window.innerWidth) * 180) / Math.PI

  const finish = () => {
    if (finished.current) return
    finished.current = true
    tl.current?.kill()
    sceneState.rise = 1
    sceneState.flash = 0
    sessionStorage.setItem('btc-intro-seen', '1')
    onDone()
  }

  // Phase 1: real loading work, reported line by line
  useEffect(() => {
    let cancelled = false
    setLines([])
    sceneState.rise = 0
    skipBtn.current?.focus()
    playActivate()
    ;(async () => {
      const all = [{ label: 'INITIALIZING ENVIRONMENT', run: () => Promise.resolve() }, ...tasks]
      for (const t of all) {
        if (cancelled) return
        setLines((l) => [...l, { label: t.label, done: false }])
        const started = performance.now()
        // a slow network must never trap the visitor in the intro: cap every step
        await Promise.race([t.run().catch(() => undefined), new Promise((r) => setTimeout(r, 4000))])
        // keep each line on screen long enough to read, but never wait on fake work
        const wait = Math.max(0, 260 - (performance.now() - started))
        await new Promise((r) => setTimeout(r, wait))
        if (cancelled) return
        setLines((l) => l.map((x) => (x.label === t.label ? { ...x, done: true } : x)))
      }
      if (cancelled) return
      setLines((l) => [...l, { label: 'SYSTEM ONLINE', done: true }])
      setReady(true)
    })()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (trackEvent('intro_skipped'), finish())
    window.addEventListener('keydown', onKey)
    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Phase 2: crest → sun rise → katana → name → single slash → halves part
  useLayoutEffect(() => {
    if (!ready || !root.current) return
    const q = gsap.utils.selector(root)
    const rise = { v: 0 }
    const flash = { v: 0 }
    const t = gsap.timeline({ onComplete: finish })
    tl.current = t
    gsap.set(q('.slash, .frag'), { rotation: angle })
    t.to(q('.sys'), { opacity: 0, y: -10, duration: 0.35, delay: 0.25 })
      .fromTo(q('.crest path, .crest circle'), { strokeDashoffset: 320 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.06 }, '<0.1')
      .fromTo(q('.crest'), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }, '<')
      .to(q('.crest'), { opacity: 0, scale: 1.08, duration: 0.4 }, '+=0.25')
      // the veil thins and the 3D sun rises behind it
      .to(q('.half'), { '--veil': 0.55, duration: 1.2, ease: 'power1.out' }, '<')
      .to(rise, { v: 0.85, duration: 1.6, ease: 'power2.out', onUpdate: () => (sceneState.rise = rise.v) }, '<')
      .fromTo(q('.blade'), { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.7, ease: 'power3.out' }, '<0.3')
      .fromTo(q('.name span'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05 }, '<0.2')
      .add(() => playSlash(), '+=0.2')
      .fromTo(q('.slash'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.18, ease: 'power4.out' }, '<')
      .to(flash, { v: 1, duration: 0.06, yoyo: true, repeat: 1, onUpdate: () => (sceneState.flash = flash.v) }, '<0.15')
      .fromTo(q('.white'), { opacity: 0 }, { opacity: 0.85, duration: 0.06, yoyo: true, repeat: 1 }, '<')
      .to(q('.frag'), { opacity: 1, x: () => gsap.utils.random(-220, 220), y: () => gsap.utils.random(-160, 160), rotation: () => gsap.utils.random(-180, 180), duration: 0.8, ease: 'power2.out' }, '<')
      .to(q('.frag'), { opacity: 0, duration: 0.4 }, '>-0.4')
      .to(q('.content'), { opacity: 0, duration: 0.25 }, '<-0.5')
      .to(q('.half-a'), { xPercent: -6, yPercent: -100, duration: 0.9, ease: 'power3.in' }, '<')
      .to(q('.half-b'), { xPercent: 6, yPercent: 100, duration: 0.9, ease: 'power3.in' }, '<')
      .to(rise, { v: 1, duration: 0.9, onUpdate: () => (sceneState.rise = rise.v) }, '<')
    // hard deadline: whatever happens to frame timing, the intro ends
    const deadline = window.setTimeout(finish, (t.duration() + 3) * 1000)
    return () => {
      window.clearTimeout(deadline)
      t.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" role="dialog" aria-modal="true" aria-label="Introduction">
      <div className="half half-a absolute inset-0" style={{ background: 'rgb(5 5 7 / var(--veil, 1))', clipPath: 'polygon(0 0, 100% 0, 100% 35%, 0 75%)' }} />
      <div className="half half-b absolute inset-0" style={{ background: 'rgb(5 5 7 / var(--veil, 1))', clipPath: 'polygon(0 75%, 100% 35%, 100% 100%, 0 100%)' }} />
      <div className="white pointer-events-none absolute inset-0 bg-white opacity-0" />

      <div className="content absolute inset-0 grid place-items-center text-[#f5f5f5]">
        <ul className="sys mono absolute left-6 top-6 space-y-1 text-[0.68rem] uppercase tracking-[0.25em] sm:left-10 sm:top-10" aria-live="polite">
          {lines.map((l) => (
            <li key={l.label} className="flex gap-3">
              <span className="text-[#e63946]">{l.done ? '■' : '□'}</span>
              <span className={l.done ? 'opacity-100' : 'caret opacity-70'}>{l.label}</span>
            </li>
          ))}
        </ul>

        <svg viewBox="0 0 100 100" className="crest absolute h-40 w-40 opacity-0" aria-hidden="true">
          <g fill="none" stroke="#f5f5f5" strokeDasharray="320" strokeDashoffset="320">
            <circle cx="50" cy="50" r="46" strokeWidth="2" />
            <path d={MONOGRAM_PATHS.a1} strokeWidth="5" />
            <path d={MONOGRAM_PATHS.a2} strokeWidth="5" />
            <path d={MONOGRAM_PATHS.bar} strokeWidth="3" stroke="#e63946" />
          </g>
        </svg>

        <div className="absolute left-1/2 top-1/2 w-[min(90vw,64rem)] -translate-x-1/2 -translate-y-1/2 text-center">
          <div
            className="blade mx-auto mb-8 h-[3px] w-[min(70vw,36rem)] origin-left opacity-0"
            style={{ background: 'linear-gradient(90deg, #1a1a1d 0 14%, #b8924a 14% 16%, #8d9198 16%, #f4f6f8 70%, #c7cbd1 96%, transparent)', clipPath: 'polygon(0 0, 100% 50%, 0 100%)', boxShadow: '0 0 20px rgba(230,57,70,.6)' }}
          />
          <h2 className="name overflow-hidden whitespace-nowrap font-display text-[clamp(2.2rem,7.5vw,6.5rem)] font-semibold leading-none tracking-[0.05em]" aria-label="Aryan Agrawal">
            {'ARYAN AGRAWAL'.split('').map((c, i) => (
              <span key={i} className="inline-block opacity-0" aria-hidden="true">
                {c === ' ' ? ' ' : c}
              </span>
            ))}
          </h2>
        </div>
      </div>

      <div
        className="slash pointer-events-none absolute left-0 top-[75%] h-[3px] w-[200%] origin-left opacity-0"
        style={{ transform: 'scaleX(0)', background: 'linear-gradient(90deg, transparent, #c7cbd1 10%, #fff 50%, #c7cbd1 90%, transparent)', boxShadow: '0 0 30px 6px rgba(230,57,70,.8), 0 0 3px #fff' }}
      />
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="frag pointer-events-none absolute block opacity-0"
          style={{ left: `${6 + i * 6.5}%`, top: `${75 - 0.4 * (6 + i * 6.5)}%`, width: `${18 + (i % 4) * 12}px`, height: '2px', background: i % 3 ? '#c7cbd1' : '#e63946' }}
        />
      ))}

      <button
        ref={skipBtn}
        type="button"
        onClick={() => (trackEvent('intro_skipped'), finish())}
        className="mono absolute bottom-6 right-6 z-10 border border-white/30 px-4 py-2 text-[0.68rem] uppercase tracking-[0.25em] text-white/80 hover:border-[#e63946] hover:text-white"
      >
        Skip intro [Esc]
      </button>
    </div>
  )
}
