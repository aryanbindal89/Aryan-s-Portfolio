import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Nav } from '@/components/layout/Nav'
import { NavWipe } from '@/components/layout/NavWipe'
import { Footer } from '@/components/layout/Footer'
import { ControlDock } from '@/components/layout/ControlDock'
import { KatanaScrollIndicator } from '@/components/layout/KatanaScrollIndicator'
import { Cursor } from '@/components/effects/Cursor'
import { AchievementToast } from '@/components/ui/AchievementToast'
import { IntroSequence } from '@/components/intro/IntroSequence'
import { TransitionHost } from '@/components/transitions/TransitionHost'
import { Terminal } from '@/components/terminal/Terminal'
import { RoninAI } from '@/components/assistant/RoninAI'
import { SceneLayer } from '@/scenes/SceneLayer'
import { sceneState } from '@/scenes/sceneState'
import { usePortfolio } from '@/hooks/usePortfolio'
import { fetchPortfolio, trackEvent } from '@/services/api'
import { useAppStore, useEffectiveQuality, useReducedMotion } from '@/stores/useAppStore'
import { hasWebGL } from '@/utils/quality'
import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'

const Explore = lazy(() => import('@/pages/Explore'))

function shouldPlayIntro(enabled: boolean, reduced: boolean, path: string) {
  if (!enabled || reduced || path.startsWith('/explore')) return false
  try {
    return sessionStorage.getItem('btc-intro-seen') !== '1'
  } catch {
    return false
  }
}

export default function App() {
  const data = usePortfolio()
  const location = useLocation()
  const queryClient = useQueryClient()
  const storedTheme = useAppStore((s) => s.theme)
  const theme = storedTheme ?? data.settings.default_theme ?? 'midnight'
  const reduced = useReducedMotion()
  const quality = useEffectiveQuality()
  const setIntroDone = useAppStore((s) => s.setIntroDone)
  const [intro, setIntro] = useState(() => shouldPlayIntro(data.settings.intro_enabled, reduced, location.pathname))
  const isExplore = location.pathname.startsWith('/explore')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'midnight' ? '#0a0a0c' : '#f4efe6')
  }, [theme])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced)
  }, [reduced])

  // the page content stays hidden behind the title sequence (the 3D world does not)
  useEffect(() => {
    document.documentElement.toggleAttribute('data-intro', intro)
  }, [intro])

  useEffect(() => {
    if (!intro) {
      sceneState.rise = 1
      setIntroDone(true)
    }
    document.documentElement.setAttribute('data-app-ready', '')
    trackEvent('visit')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onIntroDone = useCallback(() => {
    setIntro(false)
    setIntroDone(true)
  }, [setIntroDone])

  const replayIntro = () => {
    window.scrollTo({ top: 0 })
    sceneState.rise = 0
    setIntroDone(false)
    setIntro(true)
  }

  const tasks = [
    { label: 'LOADING DEVELOPER PROFILE', run: () => queryClient.fetchQuery({ queryKey: ['portfolio'], queryFn: fetchPortfolio }) },
    {
      label: 'SYNCHRONIZING EXPERIENCE',
      run: () => Promise.all([document.fonts?.ready ?? Promise.resolve(), quality !== 'static' && hasWebGL() ? import('@/scenes/HeroScene') : Promise.resolve()]),
    },
  ]

  return (
    <>
      {!isExplore && <SceneLayer />}
      {!isExplore && <Nav exploreEnabled={data.settings.explore_mode_enabled} />}
      <ErrorBoundary
        key={location.pathname}
        fallback={
          <div className="grid min-h-[100svh] place-items-center p-6 text-center">
            <div>
              <p className="mono text-xs uppercase tracking-[0.3em] text-accent">This page could not load</p>
              <p className="mt-3 text-sm text-muted">Check your connection and try again.</p>
              <button type="button" onClick={() => window.location.reload()} className="btn btn-primary mt-6">
                Reload
              </button>
            </div>
          </div>
        }
      >
      <Suspense
        fallback={
          <div className="grid min-h-[100svh] place-items-center">
            <p className="mono caret text-xs uppercase tracking-[0.3em] text-muted">Loading the Developer Realm</p>
          </div>
        }
      >
        <Routes>
          <Route path="/explore" element={data.settings.explore_mode_enabled ? <Explore data={data} /> : <NotFound />} />
          {['/', '/profile', '/skills', '/projects', '/achievements', '/journey', '/contact'].map((p) => (
            <Route key={p} path={p} element={<Home data={data} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
      {!isExplore && <Footer profile={data.profile} />}
      {!isExplore && <KatanaScrollIndicator />}
      {!isExplore && <ControlDock onReplayIntro={replayIntro} terminal={data.settings.terminal_enabled} assistant={data.settings.assistant_enabled} />}
      {data.settings.terminal_enabled && <Terminal data={data} />}
      {data.settings.assistant_enabled && <RoninAI data={data} />}
      <NavWipe />
      <TransitionHost />
      <AchievementToast />
      <Cursor />
      {intro && <IntroSequence onDone={onIntroDone} tasks={tasks} />}
    </>
  )
}
