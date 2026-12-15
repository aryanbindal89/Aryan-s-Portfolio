import { useEffect, useState } from 'react'

/** Native-scroll progress (0..1) of the page or of an element through the viewport. */
export function useScrollProgress(target?: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      if (target?.current) {
        const r = target.current.getBoundingClientRect()
        const vh = window.innerHeight
        const p = (vh * 0.75 - r.top) / (r.height)
        setProgress(Math.min(1, Math.max(0, p)))
      } else {
        const max = document.documentElement.scrollHeight - window.innerHeight
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [target])
  return progress
}
