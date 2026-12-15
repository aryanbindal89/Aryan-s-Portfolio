import type { ReactNode } from 'react'

export function SectionHeader({ hud, kanji, title, intro, id }: { hud: string; kanji: string; title: ReactNode; intro?: ReactNode; id: string }) {
  return (
    <header className="relative mb-12 md:mb-16">
      <span aria-hidden="true" className="kanji pointer-events-none absolute -top-10 right-0 select-none text-[clamp(6rem,16vw,11rem)] leading-none text-fg opacity-[0.05]">
        {kanji}
      </span>
      <p className="hud-label">{hud}</p>
      <h2 id={`${id}-title`} className="ink-title mt-4 max-w-3xl">
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-2xl text-lg text-muted">{intro}</p>}
    </header>
  )
}
