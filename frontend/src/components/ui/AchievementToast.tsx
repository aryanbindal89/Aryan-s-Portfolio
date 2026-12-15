import { useEffect } from 'react'
import { Monogram } from '@/components/brand/Monogram'
import { useAppStore } from '@/stores/useAppStore'
import { playUnlock } from '@/utils/sound'

/** Original exploration "achievement unlocked" banner. Purely cosmetic; no rewards. */
export function AchievementToast() {
  const toast = useAppStore((s) => s.toast)
  const dismiss = useAppStore((s) => s.dismissToast)
  useEffect(() => {
    if (!toast) return
    playUnlock()
    const t = window.setTimeout(dismiss, 4200)
    return () => window.clearTimeout(t)
  }, [toast, dismiss])
  if (!toast) return null
  return (
    <div role="status" aria-live="polite" className="fixed left-1/2 top-20 z-[90] w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2">
      <div className="bracket scanlines flex items-center gap-4 p-4 shadow-[var(--shadow)]" style={{ animation: 'toast-in .5s cubic-bezier(.2,.9,.2,1) both' }}>
        <span className="text-gold" style={{ animation: 'float-y 2s ease-in-out infinite' }}>
          <Monogram size={44} title="" />
        </span>
        <div className="min-w-0">
          <p className="mono text-[0.62rem] uppercase tracking-[0.3em] text-accent">Exploration unlocked</p>
          <p className="font-display text-xl font-semibold">{toast.title}</p>
          <p className="text-sm text-muted">{toast.body}</p>
        </div>
        <button type="button" onClick={dismiss} className="ml-auto self-start px-1 text-muted hover:text-fg" aria-label="Dismiss notification">
          ×
        </button>
      </div>
      <style>{`@keyframes toast-in{from{opacity:0;transform:translateY(-16px) scale(.96)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}
