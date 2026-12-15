import { useEffect, useId, useRef, useState } from 'react'
import { playStamp } from '@/utils/sound'

interface Props {
  size?: number
  char?: string
  label?: string
  className?: string
  stampOnView?: boolean
}

/** Square vermilion seal with irregular ink edges. 創 = "create". */
export function Hanko({ size = 64, char = '創', label = 'Seal: 創 (create)', className = '', stampOnView = true }: Props) {
  const id = useId().replace(/:/g, '')
  const ref = useRef<HTMLSpanElement>(null)
  const [stamped, setStamped] = useState(!stampOnView)

  useEffect(() => {
    if (!stampOnView || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStamped(true)
          playStamp()
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [stampOnView])

  return (
    <span
      ref={ref}
      className={`relative inline-block align-middle ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        style={{
          opacity: stamped ? 1 : 0,
          transform: 'rotate(-6deg)',
          animation: stamped && stampOnView ? 'stamp-in 0.55s cubic-bezier(.3,1.6,.5,1) both' : undefined,
        }}
        aria-hidden="true"
      >
        <defs>
          <filter id={`ink-${id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed="3" result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="speck" />
            <feComposite in="d" in2="speck" operator="in" />
          </filter>
        </defs>
        <g filter={`url(#ink-${id})`}>
          <rect x="6" y="6" width="88" height="88" rx="7" fill="#b3191f" />
          <rect x="13" y="13" width="74" height="74" rx="3" fill="none" stroke="#f4efe6" strokeWidth="3" />
          <text
            x="50"
            y="53"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="58"
            fill="#f4efe6"
            style={{ fontFamily: 'var(--font-kanji)', fontWeight: 700 }}
          >
            {char}
          </text>
        </g>
      </svg>
      {stamped && stampOnView && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Array.from({ length: 7 }, (_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 block h-1 w-1 rounded-full bg-[#b3191f]"
              style={{
                animation: `hanko-p 0.6s ease-out ${0.25 + i * 0.01}s both`,
                ['--dx' as string]: `${Math.cos((i / 7) * Math.PI * 2) * size * 0.75}px`,
                ['--dy' as string]: `${Math.sin((i / 7) * Math.PI * 2) * size * 0.75}px`,
              }}
            />
          ))}
        </span>
      )}
      <style>{`@keyframes hanko-p{0%{transform:translate(-50%,-50%) scale(1);opacity:.9}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2);opacity:0}}`}</style>
    </span>
  )
}
