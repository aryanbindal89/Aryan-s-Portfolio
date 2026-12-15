export type Quality = 'ultra' | 'balanced' | 'performance' | 'static'

export interface QualityProfile {
  dpr: [number, number]
  particles: number
  petals: number
  postprocessing: boolean
  bloom: boolean
  shadows: boolean
  reflections: boolean
  terrainSegments: number
  shards: number
  clothSegments: number
}

export const QUALITY_PROFILES: Record<Quality, QualityProfile> = {
  ultra: { dpr: [1, 2], particles: 900, petals: 160, postprocessing: true, bloom: true, shadows: true, reflections: true, terrainSegments: 160, shards: 64, clothSegments: 64 },
  balanced: { dpr: [1, 1.5], particles: 420, petals: 80, postprocessing: true, bloom: true, shadows: false, reflections: true, terrainSegments: 96, shards: 36, clothSegments: 40 },
  performance: { dpr: [0.75, 1], particles: 140, petals: 30, postprocessing: false, bloom: false, shadows: false, reflections: false, terrainSegments: 48, shards: 18, clothSegments: 22 },
  static: { dpr: [1, 1], particles: 0, petals: 0, postprocessing: false, bloom: false, shadows: false, reflections: false, terrainSegments: 0, shards: 0, clothSegments: 0 },
}

let webglCache: boolean | null = null

export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    webglCache = !!gl
    const lose = (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')
    lose?.loseContext()
  } catch {
    webglCache = false
  }
  return webglCache
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function isTouchDevice(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false)
}

/** Best-effort, conservative guess. Visitors can always change it in the dock. */
let detected: Quality | null = null

export function detectQuality(): Quality {
  if (detected) return detected
  detected = detectQualityUncached()
  return detected
}

function detectQualityUncached(): Quality {
  if (typeof window === 'undefined' || !hasWebGL()) return 'static'
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 4
  const mobile = isTouchDevice() || window.innerWidth < 768
  if (mobile || cores <= 4 || memory <= 4) return 'performance'
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    const renderer = info && gl ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    if (/swiftshader|llvmpipe|software/i.test(renderer)) return 'performance'
    if (/(rtx|radeon rx|apple m[2-9]|arc a)/i.test(renderer) && cores >= 8) return 'ultra'
  } catch {
    /* ignore */
  }
  return 'balanced'
}
