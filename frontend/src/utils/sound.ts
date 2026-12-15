/**
 * Original, fully synthesized sound effects (Web Audio API). No audio files,
 * no third-party recordings. Silent unless the visitor enables sound.
 */
import { useAppStore } from '@/stores/useAppStore'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let ambient: { stop: () => void } | null = null

function audio(): { ctx: AudioContext; out: GainNode } | null {
  const { soundEnabled, volume } = useAppStore.getState()
  if (!soundEnabled || typeof window === 'undefined') return null
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    ctx = new AC()
    master = ctx.createGain()
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  master!.gain.value = volume * 0.6
  return { ctx, out: master! }
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

export function playSlash() {
  const a = audio()
  if (!a) return
  const { ctx: c, out } = a
  const t = c.currentTime
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 0.35)
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 6
  bp.frequency.setValueAtTime(5200, t)
  bp.frequency.exponentialRampToValueAtTime(700, t + 0.28)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
  src.connect(bp).connect(g).connect(out)
  src.start(t)
  src.stop(t + 0.36)
  playGlint(0.06)
}

export function playGlint(delay = 0) {
  const a = audio()
  if (!a) return
  const { ctx: c, out } = a
  const t = c.currentTime + delay
  for (const [f, v] of [[2637, 0.18], [3951, 0.1], [5274, 0.06]] as const) {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(v, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 1)
  }
}

export function playActivate() {
  const a = audio()
  if (!a) return
  const { ctx: c, out } = a
  const t = c.currentTime
  const o = c.createOscillator()
  o.type = 'triangle'
  o.frequency.setValueAtTime(110, t)
  o.frequency.exponentialRampToValueAtTime(440, t + 0.5)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.08)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.75)
}

/** Japanese "in" scale arpeggio (E F A B C). */
export function playUnlock() {
  const a = audio()
  if (!a) return
  const { ctx: c, out } = a
  const notes = [659.25, 698.46, 880, 987.77, 1046.5]
  notes.forEach((f, i) => {
    const t = c.currentTime + i * 0.07
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 1.3)
  })
}

export function playStamp() {
  const a = audio()
  if (!a) return
  const { ctx: c, out } = a
  const t = c.currentTime
  const o = c.createOscillator()
  o.type = 'sine'
  o.frequency.setValueAtTime(160, t)
  o.frequency.exponentialRampToValueAtTime(50, t + 0.15)
  const g = c.createGain()
  g.gain.setValueAtTime(0.5, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.22)
}

/** Very quiet pentatonic pad. Started only from an explicit user toggle. */
export function setAmbient(on: boolean) {
  if (!on) {
    ambient?.stop()
    ambient = null
    return
  }
  const a = audio()
  if (!a || ambient) return
  const { ctx: c, out } = a
  const g = c.createGain()
  g.gain.value = 0.0001
  g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 3)
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900
  g.connect(lp).connect(out)
  const oscs = [164.81, 220, 246.94].map((f, i) => {
    const o = c.createOscillator()
    o.type = i === 0 ? 'sine' : 'triangle'
    o.frequency.value = f
    o.detune.value = (i - 1) * 6
    o.connect(g)
    o.start()
    return o
  })
  ambient = {
    stop: () => {
      const t = c.currentTime
      g.gain.cancelScheduledValues(t)
      g.gain.setValueAtTime(g.gain.value, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8)
      oscs.forEach((o) => o.stop(t + 0.9))
    },
  }
}
