import { useScrollProgress } from '@/hooks/useScrollProgress'

/** Thin vertical blade on the right edge that extends with native scroll progress. */
export function KatanaScrollIndicator() {
  const p = useScrollProgress()
  return (
    <div
      className="hide-during-intro pointer-events-none fixed right-3 top-1/2 z-40 hidden h-[60vh] w-4 -translate-y-1/2 md:block"
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
    >
      {/* handle + tsuba at the top */}
      <div className="absolute left-1/2 top-0 h-10 w-[5px] -translate-x-1/2" style={{ background: 'repeating-linear-gradient(45deg, var(--fg) 0 3px, var(--accent-deep) 3px 6px)' }} />
      <div className="absolute left-1/2 top-10 h-[5px] w-4 -translate-x-1/2 rounded-full" style={{ background: 'var(--gold)' }} />
      <div className="absolute left-1/2 top-[46px] w-px -translate-x-1/2 bg-line" style={{ height: 'calc(100% - 46px)' }} />
      <div
        className="absolute left-1/2 top-[46px] w-[3px] -translate-x-1/2 origin-top"
        style={{
          height: 'calc(100% - 46px)',
          transform: `scaleY(${p})`,
          background: 'linear-gradient(90deg, #8d9198, #f4f6f8 60%, #b8bcc2)',
          boxShadow: '1px 0 8px var(--glow)',
          clipPath: 'polygon(0 0, 100% 0, 100% 97%, 0 100%)',
        }}
      />
    </div>
  )
}
