import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Monogram } from '@/components/brand/Monogram'
import { KamonToggle } from '@/components/brand/KamonToggle'
import { SECTIONS } from '@/config/content'
import { useSectionNav } from '@/hooks/useSectionNav'

export function Nav({ exploreEnabled }: { exploreEnabled: boolean }) {
  const go = useSectionNav()
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const ids = SECTIONS.map((s) => s.id)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const onNav = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    setOpen(false)
    go(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-300 ${
        scrolled ? 'border-b border-line bg-panel backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <a href="#main" className="sr-only-focusable btn btn-primary absolute left-3 top-3 z-[60]">
        Skip to content
      </a>
      <nav className="container-x flex h-16 items-center justify-between gap-3" aria-label="Primary">
        <a href="/" onClick={(e) => onNav(e, 'home')} className="flex items-center gap-3 text-fg" aria-label="Aryan Agrawal — home">
          <Monogram size={36} title="AA crest" />
          <span className="mono hidden whitespace-nowrap text-xs tracking-[0.3em] sm:inline xl:hidden 2xl:inline">BEYOND THE CODE</span>
        </a>

        <ul className="hidden items-center xl:flex">
          {SECTIONS.slice(1).map((s) => (
            <li key={s.id}>
              <a
                href={s.path}
                onClick={(e) => onNav(e, s.id)}
                aria-current={active === s.id ? 'location' : undefined}
                className={`mono relative block whitespace-nowrap px-2.5 py-2 text-[0.66rem] uppercase tracking-[0.14em] transition-colors hover:text-accent ${
                  active === s.id ? 'text-accent' : 'text-muted'
                }`}
              >
                {s.hud}
                {active === s.id && <span className="absolute inset-x-2.5 -bottom-0.5 h-px bg-accent" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {exploreEnabled && (
            <Link to="/explore" className="mono hidden whitespace-nowrap px-3 py-2 text-[0.66rem] uppercase tracking-[0.16em] text-gold-text hover:text-accent md:block">
              ⟢ Explore
            </Link>
          )}
          <KamonToggle size={40} />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center border border-line xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span className={`absolute left-0 h-px w-full bg-fg transition-transform ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-px w-full bg-fg transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-px w-full bg-fg transition-transform ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-panel-solid xl:hidden" style={{ background: 'var(--panel-solid)' }}>
          <ul className="container-x grid gap-1 py-4">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={s.path} onClick={(e) => onNav(e, s.id)} className="flex items-center justify-between border-b border-line py-3">
                  <span className="mono text-xs uppercase tracking-[0.2em]">{s.hud}</span>
                  <span className="kanji text-xl text-accent" aria-hidden="true">
                    {s.kanji}
                  </span>
                </a>
              </li>
            ))}
            {exploreEnabled && (
              <li>
                <Link to="/explore" className="mono block py-3 text-xs uppercase tracking-[0.2em] text-gold-text">
                  ⟢ Enter the Developer Realm
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  )
}
