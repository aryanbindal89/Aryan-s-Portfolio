import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useAnimations, useGLTF } from '@react-three/drei'
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ThemeName } from '@/types/portfolio'
import { usePageVisible } from '@/hooks/usePageVisible'

/* ------------------------------------------------------------------ */
/* Optional rigged GLB: plays its first clip via AnimationMixer.       */
/* ------------------------------------------------------------------ */
function GlbAvatar({ url }: { url: string }) {
  const group = useRef<THREE.Group>(null)
  const { scene, animations } = useGLTF(url, true)
  const { actions, names } = useAnimations(animations, group)
  useEffect(() => {
    const idle = names.find((n) => /idle|breath/i.test(n)) ?? names[0]
    if (idle) actions[idle]?.reset().fadeIn(0.5).play()
  }, [actions, names])
  useFrame(({ pointer }, delta) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.35, 3, delta)
  })
  return <primitive ref={group} object={scene} />
}

class GlbBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/* ------------------------------------------------------------------ */
/* Temporary procedural avatar (clearly labelled in the UI).           */
/* ------------------------------------------------------------------ */
function latheFrom(points: [number, number][], segments = 40) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)
}

function ProceduralAvatar({ theme }: { theme: ThemeName }) {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const hair = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const scarf = useRef<THREE.Mesh>(null)
  const born = useRef(0)
  const nextBlink = useRef(2)

  const geo = useMemo(() => {
    const torsoG = latheFrom([
      [0.0, -1.3], [0.52, -1.3], [0.56, -0.9], [0.6, -0.4], [0.72, 0.05], [0.78, 0.28], [0.66, 0.42], [0.3, 0.52], [0.0, 0.54],
    ])
    torsoG.scale(1, 1, 0.62)
    const headG = latheFrom([
      [0.0, -0.36], [0.1, -0.35], [0.2, -0.27], [0.27, -0.14], [0.3, 0.02], [0.31, 0.16], [0.28, 0.3], [0.2, 0.4], [0.0, 0.44],
    ], 48)
    headG.scale(1, 1, 0.92)
    const scarfG = new THREE.PlaneGeometry(0.34, 1.3, 6, 24)
    scarfG.translate(0, -0.65, 0)
    // hair spikes: anime silhouette made of tapered cones around the crown
    const spikes: { p: THREE.Vector3; r: THREE.Euler; s: number }[] = []
    const rnd = (i: number) => (Math.sin(i * 91.7) * 43758.5) % 1
    for (let i = 0; i < 34; i++) {
      const theta = (i / 34) * Math.PI * 2
      const back = Math.cos(theta) < 0.2 // spikes fall back/down, bangs in front are handled separately
      const y = 0.22 + Math.abs(rnd(i)) * 0.12
      const p = new THREE.Vector3(Math.sin(theta) * 0.27, y, Math.cos(theta) * 0.24)
      const tilt = back ? 1.9 : 2.3
      spikes.push({ p, r: new THREE.Euler(Math.cos(theta) * tilt * 0.6, 0, -Math.sin(theta) * tilt * 0.6), s: 0.8 + Math.abs(rnd(i + 3)) * 0.5 })
    }
    const bangs = [-0.18, -0.09, 0, 0.1, 0.19].map((x, i) => ({
      p: new THREE.Vector3(x, 0.3, 0.24),
      r: new THREE.Euler(2.6, 0, x * -2.2 + (i % 2 ? 0.15 : -0.1)),
      s: i === 2 ? 1.25 : 1,
    }))
    return { torsoG, headG, scarfG, spikes, bangs }
  }, [])

  useEffect(() => () => {
    geo.torsoG.dispose()
    geo.headG.dispose()
    geo.scarfG.dispose()
  }, [geo])

  const scarfBase = useMemo(() => Float32Array.from(geo.scarfG.attributes.position.array as Float32Array), [geo])

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.elapsedTime
    if (born.current === 0) born.current = t
    const enter = Math.min(1, (t - born.current) / 1.4)
    const e = 1 - Math.pow(1 - enter, 3)
    if (root.current) {
      root.current.position.y = -0.6 * (1 - e)
      root.current.scale.setScalar(0.92 + 0.08 * e)
    }
    // breathing
    if (torso.current) torso.current.scale.set(1 + Math.sin(t * 1.6) * 0.008, 1 + Math.sin(t * 1.6) * 0.012, 1)
    // head follows the pointer, subtly
    if (head.current) {
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, pointer.x * 0.45, 4, delta)
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, -pointer.y * 0.18 + Math.sin(t * 1.6) * 0.01, 4, delta)
    }
    if (hair.current) hair.current.rotation.z = Math.sin(t * 1.3) * 0.015
    // natural blink every 2–5 s
    if (eyes.current) {
      if (t > nextBlink.current) nextBlink.current = t + 2 + Math.random() * 3
      const k = nextBlink.current - t
      const closed = k < 0.12 ? Math.abs(k - 0.06) / 0.06 : 1
      eyes.current.scale.y = Math.max(0.08, closed)
    }
    // scarf cloth sway
    if (scarf.current) {
      const pos = scarf.current.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < pos.count; i++) {
        const y = scarfBase[i * 3 + 1]
        const depth = -y
        pos.setZ(i, scarfBase[i * 3 + 2] - depth * depth * 0.2 + Math.sin(t * 2 + depth * 4) * 0.04 * depth)
        pos.setX(i, scarfBase[i * 3] + Math.sin(t * 1.4 + depth * 3) * 0.05 * depth)
      }
      pos.needsUpdate = true
    }
  })

  const dark = theme === 'midnight'
  const skin = '#f1d2bd'
  const cloth = dark ? '#1b1b20' : '#26262b'
  const crimson = dark ? '#b3141f' : '#b22222'
  const hairColor = '#141418'

  return (
    <group ref={root} position={[0, 0, 0]}>
      <group ref={torso} position={[0, -0.3, 0]}>
        {/* techwear jacket */}
        <mesh geometry={geo.torsoG} castShadow>
          <meshStandardMaterial color={cloth} roughness={0.75} metalness={0.05} />
        </mesh>
        {/* crimson inner lining / open collar */}
        <mesh position={[0, 0.3, 0.27]} rotation={[0.35, 0, 0]}>
          <coneGeometry args={[0.22, 0.5, 3, 1, true]} />
          <meshStandardMaterial color={crimson} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
        {/* haori-style trim lines down the front */}
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, -0.4, 0.44]} rotation={[0.06, 0, x > 0 ? -0.08 : 0.08]}>
            <boxGeometry args={[0.035, 1.5, 0.02]} />
            <meshStandardMaterial color={crimson} roughness={0.4} />
          </mesh>
        ))}
        {/* high techwear collar */}
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.2, 0.26, 0.22, 32, 1, true, Math.PI * 0.2, Math.PI * 1.6]} />
          <meshStandardMaterial color={cloth} side={THREE.DoubleSide} roughness={0.7} />
        </mesh>
        {/* samurai-inspired sode shoulder plate (left) with crimson lacing */}
        <group position={[-0.7, 0.2, 0]} rotation={[0, 0, 0.5]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, -i * 0.11, 0]}>
              <boxGeometry args={[0.34, 0.1, 0.5]} />
              <meshStandardMaterial color={dark ? '#26262c' : '#2c2c31'} metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0.0, -0.11, 0.26]}>
            <boxGeometry args={[0.02, 0.34, 0.02]} />
            <meshStandardMaterial color={crimson} />
          </mesh>
        </group>
        {/* headphones resting on the neck */}
        <mesh position={[0, 0.58, 0.02]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
          <torusGeometry args={[0.22, 0.022, 8, 32, Math.PI]} />
          <meshStandardMaterial color="#0f0f12" metalness={0.7} roughness={0.3} />
        </mesh>
        {[-0.23, 0.23].map((x) => (
          <mesh key={x} position={[x, 0.56, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.075, 0.05, 24]} />
            <meshStandardMaterial color="#141418" metalness={0.8} roughness={0.25} emissive={crimson} emissiveIntensity={0.25} />
          </mesh>
        ))}
        {/* katana hilt over the right shoulder (worn on the back) */}
        <group position={[0.36, 0.55, -0.3]} rotation={[-0.25, 0, -0.55]}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.042, 0.62, 12]} />
            <meshStandardMaterial color="#121214" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.33, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 24]} />
            <meshStandardMaterial color="#b8924a" metalness={1} roughness={0.3} />
          </mesh>
        </group>
        {/* scarf tail — lightweight vertex cloth */}
        <mesh ref={scarf} geometry={geo.scarfG} position={[0.15, 0.45, -0.32]} rotation={[0.1, 0.2, 0]}>
          <meshStandardMaterial color={crimson} side={THREE.DoubleSide} roughness={0.6} />
        </mesh>
      </group>

      {/* neck */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.085, 0.1, 0.28, 16]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>

      <group ref={head} position={[0, 0.72, 0.02]}>
        <mesh geometry={geo.headG} castShadow>
          <meshStandardMaterial color={skin} roughness={0.55} />
        </mesh>
        {/* ears */}
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.02, -0.02]} scale={[0.4, 1, 0.7]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        ))}
        {/* tech earpiece */}
        <mesh position={[0.31, 0.02, 0.01]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 16]} />
          <meshStandardMaterial color="#0e0e11" emissive={crimson} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* anime eyes */}
        <group ref={eyes} position={[0, 0.03, 0.262]}>
          {[-0.11, 0.11].map((x) => (
            <group key={x} position={[x, 0, x > 0 ? -0.004 : 0]} rotation={[0, x * 1.6, 0]}>
              <mesh scale={[1, 1.25, 1]}>
                <circleGeometry args={[0.062, 24]} />
                <meshBasicMaterial color="#fbfbfb" />
              </mesh>
              <mesh position={[0, -0.004, 0.002]} scale={[1, 1.3, 1]}>
                <circleGeometry args={[0.046, 24]} />
                <meshBasicMaterial color={dark ? '#7a0d16' : '#5a1a1a'} />
              </mesh>
              <mesh position={[0, -0.006, 0.003]} scale={[1, 1.3, 1]}>
                <circleGeometry args={[0.024, 20]} />
                <meshBasicMaterial color="#0b0b0d" />
              </mesh>
              <mesh position={[-0.016, 0.024, 0.004]}>
                <circleGeometry args={[0.012, 12]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* upper lash line */}
              <mesh position={[0, 0.074, 0.003]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
                <planeGeometry args={[0.14, 0.016]} />
                <meshBasicMaterial color="#111" />
              </mesh>
            </group>
          ))}
        </group>
        {/* brows */}
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.15, 0.26]} rotation={[0, x * 1.5, x > 0 ? -0.15 : 0.15]}>
            <boxGeometry args={[0.11, 0.016, 0.01]} />
            <meshBasicMaterial color={hairColor} />
          </mesh>
        ))}
        {/* nose + mouth (minimal anime style) */}
        <mesh position={[0, -0.06, 0.285]} rotation={[0.3, 0, 0]}>
          <coneGeometry args={[0.012, 0.04, 3]} />
          <meshStandardMaterial color="#e2b8a0" />
        </mesh>
        <mesh position={[0, -0.17, 0.25]} rotation={[0.25, 0, 0]}>
          <planeGeometry args={[0.06, 0.008]} />
          <meshBasicMaterial color="#8a4c48" />
        </mesh>
        {/* HUD monocle visor */}
        <mesh position={[0.11, 0.03, 0.31]} rotation={[0, 0.2, 0]}>
          <circleGeometry args={[0.085, 32]} />
          <meshStandardMaterial color={crimson} transparent opacity={0.28} emissive={crimson} emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.2, 0.03, 0.24]} rotation={[0, 1.1, 0]}>
          <boxGeometry args={[0.14, 0.012, 0.012]} />
          <meshStandardMaterial color="#0e0e11" metalness={0.8} />
        </mesh>
        {/* hair */}
        <group ref={hair}>
          <mesh position={[0, 0.12, -0.03]} scale={[1.06, 1.02, 1.08]}>
            <sphereGeometry args={[0.31, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={hairColor} roughness={0.5} metalness={0.1} />
          </mesh>
          {geo.spikes.map((s, i) => (
            <mesh key={i} position={s.p} rotation={s.r} scale={s.s}>
              <coneGeometry args={[0.07, 0.3, 5]} />
              <meshStandardMaterial color={hairColor} roughness={0.5} flatShading />
            </mesh>
          ))}
          {geo.bangs.map((s, i) => (
            <mesh key={`b${i}`} position={s.p} rotation={s.r} scale={s.s}>
              <coneGeometry args={[0.055, 0.28, 4]} />
              <meshStandardMaterial color={hairColor} roughness={0.5} flatShading />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

export default function AvatarStage({ theme, glbUrl }: { theme: ThemeName; glbUrl?: string | null }) {
  const visible = usePageVisible()
  const procedural = <ProceduralAvatar theme={theme} />
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={visible ? 'always' : 'never'}
      camera={{ position: [0, 0.5, 3.1], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      shadows="percentage"
      aria-hidden="true"
    >
      <ambientLight intensity={theme === 'midnight' ? 0.35 : 0.8} />
      <directionalLight position={[2, 3, 3]} intensity={1.6} color={theme === 'midnight' ? '#ffd7d2' : '#fff6e5'} castShadow />
      {/* crimson / gold rim light */}
      <directionalLight position={[-3, 1.5, -2]} intensity={3} color={theme === 'midnight' ? '#e63946' : '#b89b5e'} />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[0, 3, 3]} scale={[4, 1, 1]} />
      </Environment>
      <Suspense fallback={null}>
        {glbUrl ? (
          <GlbBoundary fallback={procedural}>
            <GlbAvatar url={glbUrl} />
          </GlbBoundary>
        ) : (
          procedural
        )}
      </Suspense>
      <ContactShadows position={[0, -1.6, 0]} opacity={0.5} scale={4} blur={2.5} far={2} />
    </Canvas>
  )
}
