import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { scrollToSection } from '@/hooks/useSectionNav'
import { playSlash } from '@/utils/sound'

/** Two panels close along one diagonal slash, flash, show the destination kanji, then reopen. */
export function NavWipe() {
  const wipe = useAppStore((s) => s.navWipe)
  const setNavWipe = useAppStore((s) => s.setNavWipe)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!wipe || !root.current) return
    const q = gsap.utils.selector(root)
    playSlash()
    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => setNavWipe(null),
    })
    tl.set(root.current, { autoAlpha: 1 })
      .fromTo(q('.wipe-a'), { xPercent: -110, yPercent: -10 }, { xPercent: 0, yPercent: 0, duration: 0.34 }, 0)
      .fromTo(q('.wipe-b'), { xPercent: 110, yPercent: 10 }, { xPercent: 0, yPercent: 0, duration: 0.34 }, 0)
      .fromTo(q('.wipe-line'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.18, ease: 'power2.out' }, 0.3)
      .fromTo(q('.wipe-kanji'), { opacity: 0, scale: 1.25, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.25 }, 0.36)
      .add(() => scrollToSection(wipe.target), 0.5)
      .to(q('.wipe-line'), { opacity: 0, duration: 0.15 }, 0.62)
      .to(q('.wipe-kanji'), { opacity: 0, duration: 0.15 }, 0.66)
      .to(q('.wipe-a'), { xPercent: -110, yPercent: -10, duration: 0.36 }, 0.7)
      .to(q('.wipe-b'), { xPercent: 110, yPercent: 10, duration: 0.36 }, 0.7)
      .set(root.current, { autoAlpha: 0 })

    const node = root.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tl.progress(1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      tl.kill()
      gsap.set(node, { autoAlpha: 0 })
    }
  }, [wipe, setNavWipe])

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" style={{ visibility: 'hidden' }} aria-hidden="true">
      <div className="wipe-a absolute inset-0 bg-bg-2" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
      <div className="wipe-b absolute inset-0 bg-bg-2" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
      <div
        className="wipe-line absolute left-1/2 top-1/2 h-[2px] w-[160vmax] origin-center"
        style={{
          transform: `translate(-50%,-50%) rotate(${-Math.atan2(1, 1) * (180 / Math.PI)}deg)`,
          background: 'linear-gradient(90deg, transparent, var(--silver), #fff, var(--silver), transparent)',
          boxShadow: '0 0 24px 4px var(--glow)',
        }}
      />
      {wipe && (
        <div className="wipe-kanji absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="kanji text-[clamp(6rem,18vw,12rem)] leading-none text-accent">{wipe.kanji}</div>
            <div className="mono mt-2 text-xs uppercase tracking-[0.4em] text-muted">{wipe.meaning}</div>
          </div>
        </div>
      )}
    </div>
  )
}
