import { ErrorBoundary } from '@/components/ErrorBoundary'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useAppStore, useEffectiveQuality } from '@/stores/useAppStore'
import { hasWebGL } from '@/utils/quality'
import { sceneState } from './sceneState'
import { StaticBackdrop } from './StaticBackdrop'

const HeroScene = lazy(() => import('./HeroScene'))

/**
 * Owns the fixed background world: decides 3D vs static, feeds scroll/pointer
 * into the scene, and drives a readability veil so text always stays legible.
 */
export function SceneLayer() {
  const theme = useAppStore((s) => s.theme) ?? 'midnight'
  const quality = useEffectiveQuality()
  const setQuality = useAppStore((s) => s.setQuality)
  const [lost, setLost] = useState(false)
  const veil = useRef<HTMLDivElement>(null)
  const use3D = quality !== 'static' && hasWebGL() && !lost

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      sceneState.scroll = p
      const contact = document.getElementById('contact')
      if (contact) {
        const r = contact.getBoundingClientRect()
        sceneState.sunset = Math.min(1, Math.max(0, 1 - r.top / window.innerHeight))
      }
      // veil: clear on hero, dense mid-page, thinner again at the sunset
      const vh = window.innerHeight
      const heroOut = Math.min(1, window.scrollY / (vh * 0.8))
      const op = heroOut * (0.86 - sceneState.sunset * 0.5)
      if (veil.current) veil.current.style.opacity = String(op)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onPointer = (e: PointerEvent) => {
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      sceneState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      {use3D ? (
        <ErrorBoundary fallback={<StaticBackdrop theme={theme} />}>
        <Suspense fallback={<StaticBackdrop theme={theme} />}>
          <HeroScene
            theme={theme}
            quality={quality}
            onContextLost={() => setLost(true)}
            onDegrade={(frameMs) => {
              // step down one tier at a time; drop to the static scene only if even 'performance' is unusable
              const next = quality === 'ultra' ? 'balanced' : quality === 'balanced' ? 'performance' : frameMs > 80 ? 'static' : null
              if (next) setQuality(next)
            }}
          />
        </Suspense>
        </ErrorBoundary>
      ) : (
        <StaticBackdrop theme={theme} />
      )}
      <div
        ref={veil}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-[background-color] duration-500"
        style={{ backgroundColor: 'var(--bg)', opacity: 0 }}
      />
    </>
  )
}
