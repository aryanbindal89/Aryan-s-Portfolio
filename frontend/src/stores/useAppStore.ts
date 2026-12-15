import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ThemeName } from '@/types/portfolio'
import { detectQuality, prefersReducedMotion, type Quality } from '@/utils/quality'

export type TransitionKind = 'dawn' | 'shadow' | null

interface AppState {
  theme: ThemeName | null
  quality: Quality | null
  soundEnabled: boolean
  volume: number
  reducedMotionOverride: boolean | null
  crests: string[]
  unlocked: string[]
  // session-only (not persisted)
  transition: TransitionKind
  navWipe: { kanji: string; meaning: string; target: string } | null
  introDone: boolean
  terminalOpen: boolean
  assistantOpen: boolean
  toast: { title: string; body: string; id: number } | null
  setTheme: (t: ThemeName) => void
  setQuality: (q: Quality) => void
  setSound: (on: boolean) => void
  setVolume: (v: number) => void
  setReducedMotionOverride: (v: boolean | null) => void
  startTransition: (k: Exclude<TransitionKind, null>) => boolean
  endTransition: () => void
  setNavWipe: (w: AppState['navWipe']) => void
  setIntroDone: (v: boolean) => void
  setTerminalOpen: (v: boolean) => void
  setAssistantOpen: (v: boolean) => void
  findCrest: (id: string) => boolean
  unlock: (id: string, title: string, body: string) => void
  dismissToast: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: null,
      quality: null,
      soundEnabled: false,
      volume: 0.5,
      reducedMotionOverride: null,
      crests: [],
      unlocked: [],
      transition: null,
      navWipe: null,
      introDone: false,
      terminalOpen: false,
      assistantOpen: false,
      toast: null,
      setTheme: (theme) => set({ theme }),
      setQuality: (quality) => set({ quality }),
      setSound: (soundEnabled) => set({ soundEnabled }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setReducedMotionOverride: (reducedMotionOverride) => set({ reducedMotionOverride }),
      startTransition: (k) => {
        if (get().transition) return false // transition lock
        set({ transition: k })
        return true
      },
      endTransition: () => set({ transition: null }),
      setNavWipe: (navWipe) => set({ navWipe }),
      setIntroDone: (introDone) => set({ introDone }),
      setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
      setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
      findCrest: (id) => {
        if (get().crests.includes(id)) return false
        set({ crests: [...get().crests, id] })
        return true
      },
      unlock: (id, title, body) => {
        if (get().unlocked.includes(id)) return
        set({ unlocked: [...get().unlocked, id], toast: { title, body, id: Date.now() } })
      },
      dismissToast: () => set({ toast: null }),
    }),
    {
      name: 'btc-preferences',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        quality: s.quality,
        soundEnabled: s.soundEnabled,
        volume: s.volume,
        reducedMotionOverride: s.reducedMotionOverride,
        crests: s.crests,
        unlocked: s.unlocked,
      }),
    },
  ),
)

export const useEffectiveQuality = (): Quality => {
  const q = useAppStore((s) => s.quality)
  const reduced = useReducedMotion()
  if (reduced) return 'static'
  return q ?? detectQuality()
}

export function useReducedMotion(): boolean {
  const override = useAppStore((s) => s.reducedMotionOverride)
  return override ?? prefersReducedMotion()
}
