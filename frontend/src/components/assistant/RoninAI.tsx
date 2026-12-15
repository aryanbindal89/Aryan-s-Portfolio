import { useEffect, useRef, useState } from 'react'
import { askAssistant, ApiError, trackEvent } from '@/services/api'
import { useAppStore } from '@/stores/useAppStore'
import type { PortfolioBundle } from '@/types/portfolio'
import { localAnswer } from './localFaq'

interface Msg {
  role: 'user' | 'ai'
  text: string
  source?: string
}

const SUGGESTIONS = ['What technologies does Aryan use?', 'Tell me about AIChat.', 'What projects has Aryan built?', 'What are his achievements?', 'How can I contact him?']

/** RONIN AI — grounded portfolio assistant. Server-side AI when configured, deterministic FAQ otherwise. */
export function RoninAI({ data }: { data: PortfolioBundle }) {
  const open = useAppStore((s) => s.assistantOpen)
  const setOpen = useAppStore((s) => s.setAssistantOpen)
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'ai', text: "I'm RONIN AI. I answer questions about Aryan's public portfolio — nothing more, nothing invented." }])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      trackEvent('assistant_open')
      setTimeout(() => input.current?.focus(), 30)
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
  }, [open, setOpen])
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [msgs])

  if (!open || !data.settings.assistant_enabled) return null

  const ask = async (q: string) => {
    const question = q.trim().slice(0, 500)
    if (question.length < 2 || busy) return
    setMsgs((m) => [...m, { role: 'user', text: question }])
    setValue('')
    setBusy(true)
    try {
      const res = await askAssistant(question)
      setMsgs((m) => [...m, { role: 'ai', text: res.answer, source: res.source }])
    } catch (err) {
      const text = err instanceof ApiError && err.status === 429 ? 'You are asking quickly — please wait a moment.' : localAnswer(question, data)
      setMsgs((m) => [...m, { role: 'ai', text, source: err instanceof ApiError && err.status === 429 ? undefined : 'offline' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div role="dialog" aria-modal="false" aria-label="RONIN AI portfolio assistant" className="fixed bottom-20 right-3 z-[70] flex max-h-[min(36rem,calc(100svh-7rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col shadow-[var(--shadow)] sm:right-6">
      <div className="bracket flex min-h-0 flex-1 flex-col" style={{ background: 'var(--panel-solid)' }}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div>
            <p className="font-display text-xl font-semibold">
              <span className="kanji text-accent">浪</span> RONIN AI
            </p>
            <p className="mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">{data.settings.ai_provider === 'gemini' ? 'AI-assisted · grounded' : 'Portfolio FAQ mode'}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="px-2 text-xl text-muted hover:text-fg" aria-label="Close assistant">
            ×
          </button>
        </div>
        <div ref={log} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'ml-8 border border-line bg-accent/10 p-3' : 'mr-4 border-l-2 border-accent pl-3'}>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              {m.source === 'offline' && <p className="mono mt-1 text-[0.55rem] uppercase tracking-wider text-muted">offline answer</p>}
            </div>
          ))}
          {busy && <p className="mono caret text-xs text-muted">thinking</p>}
          {msgs.length < 3 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => ask(s)} className="chip hover:!border-accent hover:!text-fg">
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
        <form onSubmit={(e) => (e.preventDefault(), ask(value))} className="flex gap-2 border-t border-line p-3">
          <label htmlFor="ronin-input" className="sr-only">
            Ask about Aryan&rsquo;s portfolio
          </label>
          <input
            id="ronin-input"
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={500}
            placeholder="Ask about projects, skills…"
            className="min-w-0 flex-1 border border-line bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <button type="submit" className="btn btn-primary !min-h-0 !px-4 !py-2" disabled={busy || value.trim().length < 2}>
            Ask
          </button>
        </form>
      </div>
    </div>
  )
}
