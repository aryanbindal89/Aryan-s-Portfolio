import { useEffect, useRef } from 'react'
import { useAppStore, useReducedMotion } from '@/stores/useAppStore'
import { isTouchDevice } from '@/utils/quality'

interface Pt {
  x: number
  y: number
  t: number
}

/**
 * Minimal crosshair cursor. Only fast flicks draw a thin katana-slash trail:
 * crimson glow in Midnight Ascension, sumi ink in Celestial Ronin.
 */
export function Cursor() {
  const reduced = useReducedMotion()
  const theme = useAppStore((s) => s.theme) ?? 'midnight'
  const canvas = useRef<HTMLCanvasElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const enabled = !reduced && !isTouchDevice()

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-custom-cursor')
    const c = canvas.current!
    const ctx = c.getContext('2d')!
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      c.width = w * dpr
      c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    let trail: Pt[] = []
    let last: Pt | null = null
    let raf = 0
    let hoverInteractive = false

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const now = performance.now()
      const p = { x: e.clientX, y: e.clientY, t: now }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${hoverInteractive ? 1.8 : 1})`
        ring.current.style.opacity = '1'
      }
      if (last) {
        const dt = Math.max(1, now - last.t)
        const speed = Math.hypot(p.x - last.x, p.y - last.y) / dt
        if (speed > 2.2) trail.push(p) // only fast flicks
      }
      last = p
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const onOver = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      hoverInteractive = !!el?.closest('a, button, [role="button"], summary, label, select')
      const text = !!el?.closest('input, textarea, [contenteditable]')
      if (ring.current) ring.current.style.visibility = text ? 'hidden' : 'visible'
    }
    const onLeave = () => {
      if (ring.current) ring.current.style.opacity = '0'
    }

    const draw = () => {
      raf = 0
      const now = performance.now()
      trail = trail.filter((p) => now - p.t < 180)
      ctx.clearRect(0, 0, w, h)
      if (trail.length > 1) {
        const dark = themeRef.current === 'midnight'
        ctx.lineCap = 'round'
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1]
          const b = trail[i]
          const life = 1 - (now - b.t) / 180
          const taper = i / trail.length
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.lineWidth = 0.5 + taper * 2.6 * life
          if (dark) {
            ctx.strokeStyle = `rgba(255, 90, 100, ${life * 0.95})`
            ctx.shadowColor = 'rgba(230, 57, 70, 0.9)'
            ctx.shadowBlur = 12
          } else {
            ctx.strokeStyle = `rgba(23, 23, 23, ${life * 0.85})`
            ctx.shadowBlur = 0
          }
          ctx.stroke()
        }
        raf = requestAnimationFrame(draw)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', resize)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[95] h-full w-full" aria-hidden="true" />
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[96] -ml-3 -mt-3 h-6 w-6 opacity-0 transition-[transform] duration-75 ease-out"
      >
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="var(--accent)" strokeWidth="1.2">
          <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
          <circle cx="12" cy="12" r="1.4" fill="var(--accent)" stroke="none" />
          <rect x="7" y="7" width="10" height="10" transform="rotate(45 12 12)" opacity="0.6" />
        </svg>
      </div>
    </>
  )
}
