import { useCallback } from 'react'
import { SECTIONS } from '@/config/content'
import { useAppStore, useReducedMotion } from '@/stores/useAppStore'

export function scrollToSection(id: string, smooth = false) {
  const el = id === 'home' ? document.body : document.getElementById(id)
  if (!el) return
  if (id === 'home') window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
  else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  const heading = el.querySelector<HTMLElement>('h2, h1')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

/** Navigate to a section with the katana-wipe transition (or instantly under reduced motion). */
export function useSectionNav() {
  const reduced = useReducedMotion()
  const setNavWipe = useAppStore((s) => s.setNavWipe)
  return useCallback(
    (id: string) => {
      const def = SECTIONS.find((s) => s.id === id)
      if (!def) return
      if (window.location.pathname !== def.path) window.history.pushState({}, '', def.path)
      if (reduced || useAppStore.getState().navWipe) {
        scrollToSection(id)
        return
      }
      setNavWipe({ kanji: def.kanji, meaning: def.meaning, target: id })
    },
    [reduced, setNavWipe],
  )
}
