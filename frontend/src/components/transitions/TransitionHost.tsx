import { lazy, Suspense, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { ErrorBoundary } from '@/components/ErrorBoundary'

const load = () => import('./ThemeTransition')
const ThemeTransition = lazy(load)

/** Loads the WebGL transition code only when needed (prefetched when the browser is idle). */
export function TransitionHost() {
  const kind = useAppStore((s) => s.transition)
  const setTheme = useAppStore((s) => s.setTheme)
  const endTransition = useAppStore((s) => s.endTransition)
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
    // prefetch; a failure here is retried by the real load when the user switches theme
    const prefetch = () => void load().catch(() => undefined)
    const id = idle ? idle(prefetch) : window.setTimeout(prefetch, 2500)
    return () => {
      if (!idle) window.clearTimeout(id)
    }
  }, [])
  if (!kind) return null
  return (
    <ErrorBoundary
      key={kind}
      fallback={null}
      onError={() => {
        // the animation could not load or crashed: switch the theme anyway
        setTheme(kind === 'dawn' ? 'celestial' : 'midnight')
        endTransition()
      }}
    >
      <Suspense fallback={<div className="fixed inset-0 z-[110]" aria-hidden="true" />}>
        <ThemeTransition />
      </Suspense>
    </ErrorBoundary>
  )
}
