import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSectionNav } from '@/hooks/useSectionNav'
import { trackEvent } from '@/services/api'
import { useAppStore, useReducedMotion } from '@/stores/useAppStore'
import type { PortfolioBundle } from '@/types/portfolio'
import { complete, execute } from './commands'

interface Line {
  kind: 'in' | 'out'
  text: string
}

export function Terminal({ data }: { data: PortfolioBundle }) {
  const open = useAppStore((s) => s.terminalOpen)
  const setOpen = useAppStore((s) => s.setTerminalOpen)
  const unlock = useAppStore((s) => s.unlock)
  const startTransition = useAppStore((s) => s.startTransition)
  const setTheme = useAppStore((s) => s.setTheme)
  const reduced = useReducedMotion()
  const go = useSectionNav()
  const navigate = useNavigate()
  const [lines, setLines] = useState<Line[]>([
    { kind: 'out', text: 'BEYOND THE CODE — developer terminal v1.0' },
    { kind: 'out', text: "Type 'help' to list commands." },
  ])
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [hIndex, setHIndex] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  // global shortcut: backtick or Ctrl+K opens the terminal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable]')
      if (!typing && (e.key === '`' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement
      trackEvent('terminal_open')
      unlock('terminal', 'Shell Access', 'You found the developer terminal.')
      setTimeout(() => input.current?.focus(), 30)
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus()
    }
  }, [open, unlock])

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight })
  }, [lines])

  if (!open) return null

  const ctx = {
    data,
    go,
    close: () => setOpen(false),
    unlock,
    openExplore: () => navigate('/explore'),
    toggleTheme: () => {
      const theme = useAppStore.getState().theme ?? 'midnight'
      if (reduced) setTheme(theme === 'midnight' ? 'celestial' : 'midnight')
      else startTransition(theme === 'midnight' ? 'dawn' : 'shadow')
    },
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = execute(value, ctx)
    setLines((l) => (res.clear ? [] : [...l, { kind: 'in', text: value }, ...res.lines.map((text) => ({ kind: 'out' as const, text }))]))
    if (value.trim()) setHistory((h) => [value, ...h].slice(0, 50))
    setHIndex(-1)
    setValue('')
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'Tab') {
      e.preventDefault()
      const c = complete(value)
      if (c) setValue(c)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const i = Math.min(history.length - 1, hIndex + 1)
      if (history[i] !== undefined) {
        setHIndex(i)
        setValue(history[i])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const i = hIndex - 1
      setHIndex(Math.max(-1, i))
      setValue(i >= 0 ? history[i] : '')
    }
  }

  return (
    <div className="fixed inset-0 z-[85] grid place-items-end bg-black/40 p-3 backdrop-blur-sm sm:place-items-center" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Developer terminal" className="bracket scanlines w-full max-w-2xl overflow-hidden shadow-[var(--shadow)]" style={{ background: '#0a0a0c', color: '#e9e9ea' }}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
          <span className="mono text-[0.65rem] uppercase tracking-[0.25em] text-[#e63946]">guest@beyond-the-code: ~</span>
          <button type="button" onClick={() => setOpen(false)} className="mono px-2 text-xs text-white/60 hover:text-white" aria-label="Close terminal">
            ESC ×
          </button>
        </div>
        <div ref={body} className="mono h-[50vh] max-h-[26rem] overflow-y-auto whitespace-pre-wrap break-words px-4 py-3 text-[0.8rem] leading-relaxed" aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className={l.kind === 'in' ? 'text-[#c9a96e]' : ''}>
              {l.kind === 'in' ? `❯ ${l.text}` : l.text}
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="flex items-center gap-2 border-t border-white/10 px-4 py-3">
          <label htmlFor="term-input" className="mono text-[#e63946]">
            ❯<span className="sr-only">Command</span>
          </label>
          <input
            id="term-input"
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={80}
            className="mono flex-1 bg-transparent text-[0.85rem] outline-none"
          />
        </form>
      </div>
    </div>
  )
}
