import { useEffect, useState } from 'react'
import { useAppStore, useEffectiveQuality, useReducedMotion } from '@/stores/useAppStore'
import { hasWebGL, type Quality } from '@/utils/quality'
import { setAmbient } from '@/utils/sound'

const QUALITIES: { id: Quality; label: string; hint: string }[] = [
  { id: 'ultra', label: 'Ultra', hint: 'Shadows, more particles, full post-processing' },
  { id: 'balanced', label: 'Balanced', hint: 'Default for most devices' },
  { id: 'performance', label: 'Performance', hint: 'Older laptops and phones' },
  { id: 'static', label: 'Static', hint: 'No 3D rendering' },
]

/** Bottom-left system dock: graphics quality, sound, motion, intro replay, terminal & assistant. */
export function ControlDock({ onReplayIntro, terminal, assistant }: { onReplayIntro: () => void; terminal: boolean; assistant: boolean }) {
  const [open, setOpen] = useState(false)
  const quality = useEffectiveQuality()
  const setQuality = useAppStore((s) => s.setQuality)
  const sound = useAppStore((s) => s.soundEnabled)
  const setSound = useAppStore((s) => s.setSound)
  const volume = useAppStore((s) => s.volume)
  const setVolume = useAppStore((s) => s.setVolume)
  const reduced = useReducedMotion()
  const setReduced = useAppStore((s) => s.setReducedMotionOverride)
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen)
  const setAssistantOpen = useAppStore((s) => s.setAssistantOpen)
  const [ambientOn, setAmbientOn] = useState(false)
  const webgl = hasWebGL()

  useEffect(() => {
    if (!sound && ambientOn) {
      setAmbient(false)
      setAmbientOn(false)
    }
  }, [sound, ambientOn])
  useEffect(() => () => setAmbient(false), [])

  return (
    <div className="hide-during-intro fixed bottom-4 left-4 z-50 flex flex-col-reverse items-start gap-2 sm:flex-row sm:items-end">
      {open && (
        <div id="system-dock" className="bracket w-[min(19rem,calc(100vw-2rem))] p-4 text-sm shadow-[var(--shadow)]" role="group" aria-label="System settings">
          <fieldset>
            <legend className="mono mb-2 text-[0.65rem] uppercase tracking-[0.25em] text-accent">Graphics</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {QUALITIES.map((q) => {
                const disabled = q.id !== 'static' && (!webgl || reduced)
                return (
                  <button
                    key={q.id}
                    type="button"
                    title={q.hint}
                    disabled={disabled}
                    aria-pressed={quality === q.id}
                    onClick={() => setQuality(q.id)}
                    className={`mono border px-2 py-2 text-[0.68rem] uppercase tracking-wider transition-colors disabled:opacity-40 ${
                      quality === q.id ? 'border-accent bg-accent text-white' : 'border-line hover:border-accent'
                    }`}
                  >
                    {q.label}
                  </button>
                )
              })}
            </div>
            {!webgl && <p className="mt-2 text-xs text-muted">WebGL is unavailable — showing the static experience.</p>}
          </fieldset>

          <fieldset className="mt-4">
            <legend className="mono mb-2 text-[0.65rem] uppercase tracking-[0.25em] text-accent">Audio</legend>
            <label className="flex items-center justify-between gap-3">
              <span>Sound effects</span>
              <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            </label>
            <label className="mt-2 flex items-center justify-between gap-3">
              <span>Ambient pad</span>
              <input
                type="checkbox"
                disabled={!sound}
                checked={ambientOn}
                onChange={(e) => {
                  setAmbientOn(e.target.checked)
                  setAmbient(e.target.checked)
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="mt-2 grid gap-1">
              <span className="text-xs text-muted">Volume</span>
              <input type="range" min={0} max={1} step={0.05} value={volume} disabled={!sound} onChange={(e) => setVolume(Number(e.target.value))} className="accent-[var(--accent)]" />
            </label>
          </fieldset>

          <fieldset className="mt-4">
            <legend className="mono mb-2 text-[0.65rem] uppercase tracking-[0.25em] text-accent">Motion</legend>
            <label className="flex items-center justify-between gap-3">
              <span>Reduce motion</span>
              <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            </label>
            <button type="button" className="mono mt-3 w-full border border-line py-2 text-[0.68rem] uppercase tracking-wider hover:border-accent" onClick={onReplayIntro}>
              ↺ Replay introduction
            </button>
          </fieldset>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="system-dock"
          className="bracket mono grid h-11 w-11 place-items-center text-[0.6rem] uppercase"
          aria-label="System settings: graphics, sound and motion"
        >
          <span aria-hidden="true">SYS</span>
        </button>
        {terminal && (
          <button type="button" onClick={() => setTerminalOpen(true)} className="bracket mono grid h-11 w-11 place-items-center text-[0.7rem]" aria-label="Open developer terminal">
            <span aria-hidden="true">&gt;_</span>
          </button>
        )}
        {assistant && (
          <button type="button" onClick={() => setAssistantOpen(true)} className="bracket mono grid h-11 w-11 place-items-center text-[0.7rem]" aria-label="Open RONIN AI assistant">
            <span aria-hidden="true" className="kanji text-base">浪</span>
          </button>
        )}
      </div>
    </div>
  )
}
