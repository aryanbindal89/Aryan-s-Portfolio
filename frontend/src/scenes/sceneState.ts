/** Mutable per-frame values shared between DOM and WebGL without React re-renders. */
export const sceneState = {
  /** 0..1 page scroll progress */
  scroll: 0,
  /** 0..1 intro sun-rise progress */
  rise: 0,
  /** 0..1 contact-section sunset progress */
  sunset: 0,
  /** normalized pointer, -1..1 */
  pointer: { x: 0, y: 0 },
  /** 0..1 cinematic flash when the intro slash lands */
  flash: 0,
}

export interface ScenePalette {
  sky: [string, string, string]
  fog: string
  sun: string
  sunGlow: string
  mountains: string[]
  water: string
  ground: string
  ambient: number
  key: string
  rim: string
  particle: string
  petal: string
  toriiRed: string
  toriiTop: string
  lantern: string
}

export const PALETTES: Record<'midnight' | 'celestial', ScenePalette> = {
  midnight: {
    sky: ['#050507', '#16090c', '#3a0d12'],
    fog: '#120709',
    sun: '#e63946',
    sunGlow: '#8b0000',
    mountains: ['#2a0e12', '#1c0a0d', '#130709', '#0b0507'],
    water: '#08080a',
    ground: '#0d0c0e',
    ambient: 0.25,
    key: '#ff6b5e',
    rim: '#c9a96e',
    particle: '#ff4d3d',
    petal: '#d98a95',
    toriiRed: '#9e1b22',
    toriiTop: '#111114',
    lantern: '#ff8a4c',
  },
  celestial: {
    sky: ['#e9dcc4', '#f6e7cc', '#ffe4b8'],
    fog: '#efe2cb',
    sun: '#ffd37e',
    sunGlow: '#fff0d2',
    mountains: ['#d8c5a8', '#c4ae8d', '#a99272', '#8e7a5e'],
    water: '#d9ccb6',
    ground: '#b9a888',
    ambient: 0.7,
    key: '#fff1d6',
    rim: '#b89b5e',
    particle: '#d4a94e',
    petal: '#f2b8c6',
    toriiRed: '#b22222',
    toriiTop: '#171717',
    lantern: '#ffd28a',
  },
}
