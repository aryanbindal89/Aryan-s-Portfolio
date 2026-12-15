import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { ThemeName } from '@/types/portfolio'
import { QUALITY_PROFILES, type Quality } from '@/utils/quality'
import { usePageVisible } from '@/hooks/usePageVisible'
import { Katana } from './Katana'
import { Banks, Mountains, Sky, Sun, Water } from './Landscape'
import { Embers, Petals } from './Particles'
import { Lantern, Torii } from './Torii'
import { PALETTES, sceneState } from './sceneState'

const lerp = THREE.MathUtils.lerp
const damp = THREE.MathUtils.damp

/** Camera keyframes along page scroll: approach → pass through the gate → face the sunset. */
const KEYS = [
  { p: 0, pos: [0, 1.7, 10], look: [0, 4.2, -30] },
  { p: 0.35, pos: [0.6, 2.6, 2], look: [0, 4.5, -40] },
  { p: 0.7, pos: [-0.4, 2.2, -12], look: [0, 3.5, -60] },
  { p: 1, pos: [0, 1.3, -20], look: [0, 1.5, -120] },
] as const

function sampleKeys(p: number) {
  let i = 0
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const t = THREE.MathUtils.smoothstep(p, a.p, b.p)
  return {
    pos: a.pos.map((v, k) => lerp(v, b.pos[k], t)),
    look: a.look.map((v, k) => lerp(v, b.look[k], t)),
  }
}

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, 4, -30))
  useFrame((_, delta) => {
    const { pos, look: target } = sampleKeys(sceneState.scroll)
    const px = sceneState.pointer.x * (mobile ? 0.2 : 0.8)
    const py = sceneState.pointer.y * (mobile ? 0.1 : 0.4)
    camera.position.x = damp(camera.position.x, pos[0] + px, 3, delta)
    camera.position.y = damp(camera.position.y, pos[1] + py, 3, delta)
    camera.position.z = damp(camera.position.z, pos[2] + (mobile ? 4 : 0), 3, delta)
    look.current.x = damp(look.current.x, target[0] + px * 2, 3, delta)
    look.current.y = damp(look.current.y, target[1], 3, delta)
    look.current.z = damp(look.current.z, target[2], 3, delta)
    camera.lookAt(look.current)
  })
  return null
}

function HeroKatana({ mobile, theme }: { mobile: boolean; theme: ThemeName }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (!ref.current) return
    const s = sceneState.scroll
    // leaves the frame upward as the visitor scrolls; tilts toward the pointer
    ref.current.position.y = damp(ref.current.position.y, (mobile ? 0.35 : 1.05) + s * 18, 4, delta)
    ref.current.rotation.y = damp(ref.current.rotation.y, -0.35 + sceneState.pointer.x * 0.2, 3, delta)
    ref.current.rotation.z = damp(ref.current.rotation.z, 0.62 + sceneState.pointer.y * 0.08, 3, delta)
  })
  return (
    <group ref={ref} position={mobile ? [-0.6, 0.35, 5.6] : [1.05, 1.05, 5.0]} scale={mobile ? 0.8 : 1.05}>
      <Katana accent={theme === 'midnight' ? '#8b0000' : '#b22222'} glintColor={theme === 'midnight' ? '#ffd9d9' : '#fff4d6'} />
    </group>
  )
}

function FlashLight() {
  const light = useRef<THREE.PointLight>(null)
  useFrame(() => {
    if (light.current) light.current.intensity = sceneState.flash * 80
  })
  return <pointLight ref={light} position={[0, 4, 6]} color="#ffffff" distance={40} />
}

function World({ theme, quality, mobile }: { theme: ThemeName; quality: Quality; mobile: boolean }) {
  const palette = PALETTES[theme]
  const q = QUALITY_PROFILES[quality]
  const { scene } = useThree()

  useEffect(() => {
    scene.fog = new THREE.FogExp2(palette.fog, theme === 'midnight' ? 0.016 : 0.012)
    scene.background = new THREE.Color(palette.sky[1])
  }, [scene, palette, theme])

  const lanterns = useMemo(
    () => [
      [-6.5, 0.2, -2],
      [6.8, 0.2, -3],
      [-8.5, 0.4, -14],
      [9, 0.5, -16],
    ] as [number, number, number][],
    [],
  )

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight
        position={[-8, 14, -20]}
        intensity={theme === 'midnight' ? 1.4 : 2.4}
        color={palette.key}
        castShadow={q.shadows}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[10, 4, 10]} intensity={0.6} color={palette.rim} />
      <FlashLight />
      {/* studio key light that keeps the hero blade readable */}
      <spotLight position={[4, 6, 9]} angle={0.35} penumbra={0.8} intensity={theme === 'midnight' ? 60 : 30} color="#ffffff" distance={20} />
      <Environment key={theme} resolution={64} frames={1}>
        <color attach="background" args={[theme === 'midnight' ? '#3a1a1e' : '#e6d8bf']} />
        <Lightformer form="rect" intensity={theme === 'midnight' ? 2.5 : 4} color={palette.sun} position={[0, 4, -10]} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[6, 6, 6]} rotation={[0, -Math.PI / 4, 0]} scale={[6, 1, 1]} />
        <Lightformer form="ring" intensity={1} color={palette.rim} position={[-6, 2, 4]} scale={3} />
      </Environment>

      <Sky palette={palette} />
      <Sun palette={palette} />
      <Mountains palette={palette} />
      <Water palette={palette} reflections={q.reflections} />
      {q.terrainSegments > 0 && <Banks palette={palette} segments={q.terrainSegments} />}
      <Torii red={palette.toriiRed} top={palette.toriiTop} position={[0, -0.2, -8]} />
      <Torii red={palette.toriiRed} top={palette.toriiTop} position={[0, -0.2, -30]} scale={0.7} />
      {lanterns.map((p, i) => (
        <Lantern key={i} position={p} glow={palette.lantern} stone={theme === 'midnight' ? '#1e1e22' : '#8f846f'} />
      ))}
      <HeroKatana mobile={mobile} theme={theme} />
      <Embers count={q.particles} color={palette.particle} rise={theme === 'midnight' ? 1 : 0.35} />
      <Petals count={q.petals} color={palette.petal} />
      <CameraRig mobile={mobile} />

      {q.postprocessing && (
        <EffectComposer multisampling={0}>
          {q.bloom ? <Bloom mipmapBlur intensity={theme === 'midnight' ? 0.9 : 0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} /> : <></>}
          <Vignette eskil={false} offset={0.25} darkness={theme === 'midnight' ? 0.75 : 0.35} />
        </EffectComposer>
      )}
    </>
  )
}

interface Props {
  theme: ThemeName
  quality: Quality
  onContextLost?: () => void
  onDegrade?: (avgFrameMs: number) => void
}

/** Fixed full-viewport WebGL world behind the portfolio. */
/**
 * Measures real frame time and reports when it stays above budget (under ~24 fps)
 * over a 2 s window. A warm-up period after start and after each report lets
 * shader compilation and the new quality tier settle before measuring again.
 */
function FrameBudget({ onSlow }: { onSlow: (avgMs: number) => void }) {
  const acc = useRef({ time: 0, frames: 0, warmup: 2 })
  useFrame((_, dt) => {
    const a = acc.current
    if (dt > 1) return // tab switch or a one-off stall, not a sustained slowdown
    if (a.warmup > 0) {
      a.warmup -= dt
      return
    }
    a.time += dt
    a.frames++
    if (a.time >= 2) {
      const avg = (a.time / a.frames) * 1000
      a.time = 0
      a.frames = 0
      if (avg > 42) {
        a.warmup = 2
        onSlow(avg)
      }
    }
  })
  return null
}

export default function HeroScene({ theme, quality, onContextLost, onDegrade }: Props) {
  const visible = usePageVisible()
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const q = QUALITY_PROFILES[quality]

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <Canvas
      className="!fixed inset-0 !h-[100lvh] !w-full"
      style={{ position: 'fixed' }}
      dpr={q.dpr}
      shadows={q.shadows ? "percentage" : false}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: quality !== 'performance', powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: mobile ? 62 : 45, near: 0.1, far: 400, position: [0, 1.7, 10] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = theme === 'midnight' ? 1 : 1.1
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
      }}
      aria-hidden="true"
      tabIndex={-1}
    >
      <FrameBudget onSlow={(ms) => onDegrade?.(ms)} />
      <AdaptiveDpr pixelated={false} />
      <Suspense fallback={null}>
        <World theme={theme} quality={quality} mobile={mobile} />
      </Suspense>
    </Canvas>
  )
}
