import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { fbm, mulberry32 } from '@/utils/noise'
import { sceneState, type ScenePalette } from './sceneState'

/* ----------------------------- Sky dome ----------------------------- */
const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const skyFrag = /* glsl */ `
  uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSunDir; uniform vec3 uSunGlow;
  uniform float uSunset;
  varying vec3 vDir;
  void main() {
    float h = vDir.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.18, h));
    col = mix(col, uTop, smoothstep(0.15, 0.7, h));
    float d = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
    col += uSunGlow * (pow(d, 18.0) * 0.6 + pow(d, 4.0) * 0.18) * (1.0 + uSunset * 0.8);
    // faint horizontal mist bands
    col += 0.025 * sin(h * 120.0) * smoothstep(0.25, 0.0, abs(h - 0.06));
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Sky({ palette }: { palette: ScenePalette }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color() },
      uMid: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uSunGlow: { value: new THREE.Color() },
      uSunDir: { value: new THREE.Vector3(0, 0.1, -1) },
      uSunset: { value: 0 },
    }),
    [],
  )
  useEffect(() => {
    uniforms.uTop.value.set(palette.sky[0])
    uniforms.uMid.value.set(palette.sky[1])
    uniforms.uHorizon.value.set(palette.sky[2])
    uniforms.uSunGlow.value.set(palette.sunGlow)
  }, [palette, uniforms])
  useFrame(() => {
    uniforms.uSunDir.value.set(0, sunHeight() / 80, -1)
    uniforms.uSunset.value = sceneState.sunset
  })
  return (
    <mesh scale={[-1, 1, 1]} renderOrder={-10}>
      <sphereGeometry args={[180, 32, 24]} />
      <shaderMaterial ref={mat} side={THREE.BackSide} vertexShader={skyVert} fragmentShader={skyFrag} uniforms={uniforms} depthWrite={false} fog={false} />
    </mesh>
  )
}

/* ----------------------------- Sun ---------------------------------- */
function sunHeight() {
  // rises from below the horizon during the intro and sets near the contact section
  const rise = -18 + sceneState.rise * 36
  return rise - sceneState.sunset * 40
}

const sunFrag = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uGlow; uniform float uTime; uniform float uBands;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float disc = smoothstep(0.5, 0.485, r);
    float glow = pow(smoothstep(1.0, 0.45, r), 2.4) * 0.65;
    // drifting mist bands across the lower half of the disc
    float band = step(0.5, fract((p.y + uTime * 0.02) * 9.0)) * smoothstep(0.05, -0.45, p.y) * uBands;
    vec3 col = uColor * (1.0 + 0.4 * (0.5 - p.y));
    float a = disc * (1.0 - band * 0.75) + glow;
    gl_FragColor = vec4(mix(uGlow, col, disc) * (1.6 * disc + glow), a);
  }
`
const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

export function Sun({ palette }: { palette: ScenePalette }) {
  const ref = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uTime: { value: 0 }, uBands: { value: 1 } }),
    [],
  )
  useEffect(() => {
    uniforms.uColor.value.set(palette.sun)
    uniforms.uGlow.value.set(palette.sunGlow)
  }, [palette, uniforms])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    if (ref.current) ref.current.position.y = sunHeight()
  })
  return (
    <mesh ref={ref} position={[0, 20, -125]} renderOrder={-9}>
      <planeGeometry args={[64, 64]} />
      <shaderMaterial vertexShader={quadVert} fragmentShader={sunFrag} uniforms={uniforms} transparent depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}

/* --------------------------- Mountains ------------------------------ */
function ridgeGeometry(width: number, height: number, seed: number, roughness: number) {
  const shape = new THREE.Shape()
  const steps = 160
  shape.moveTo(-width / 2, -4)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = -width / 2 + t * width
    // sharp peaks: ridged fbm
    const n = 1 - Math.abs(fbm(t * roughness, seed * 3.1, 5, seed) * 2 - 1)
    const envelope = 0.55 + 0.45 * Math.sin(t * Math.PI)
    shape.lineTo(x, Math.pow(n, 1.6) * height * envelope)
  }
  shape.lineTo(width / 2, -4)
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
}

export function Mountains({ palette }: { palette: ScenePalette }) {
  const layers = useMemo(
    () => [
      { z: -110, h: 17, w: 320, seed: 3, r: 5, y: -1 },
      { z: -85, h: 11, w: 260, seed: 7, r: 7, y: -1 },
      { z: -62, h: 7, w: 200, seed: 11, r: 9, y: -1 },
      { z: -44, h: 3.5, w: 150, seed: 17, r: 12, y: -0.6 },
    ].map((l) => ({ ...l, geo: ridgeGeometry(l.w, l.h, l.seed, l.r) })),
    [],
  )
  useEffect(() => () => layers.forEach((l) => l.geo.dispose()), [layers])
  return (
    <group>
      {layers.map((l, i) => (
        <mesh key={l.seed} geometry={l.geo} position={[0, l.y, l.z]} renderOrder={-8 + i}>
          <meshBasicMaterial color={palette.mountains[i]} fog={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ----------------------- Water & banks ------------------------------ */
export function Water({ palette, reflections }: { palette: ScenePalette; reflections: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow>
      <planeGeometry args={[400, 200]} />
      {reflections ? (
        <MeshReflectorMaterial
          resolution={512}
          blur={[300, 60]}
          mixBlur={0.9}
          mixStrength={2.2}
          depthScale={0.6}
          minDepthThreshold={0.6}
          color={palette.water}
          metalness={0.6}
          roughness={0.85}
          mirror={0.6}
        />
      ) : (
        <meshStandardMaterial color={palette.water} metalness={0.5} roughness={0.35} />
      )}
    </mesh>
  )
}

function bankGeometry(segments: number, side: -1 | 1) {
  const g = new THREE.PlaneGeometry(40, 60, segments, Math.round(segments * 1.5))
  g.rotateX(-Math.PI / 2)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const lx = (x + 20) / 40 // 0 at inner edge when side=1
    const inner = side === 1 ? lx : 1 - lx
    const n = fbm(x * 0.12 + side * 10, z * 0.12, 4, 5)
    const h = Math.max(-0.6, inner * 3.2 + (n - 0.5) * 2.2 - 0.9)
    pos.setY(i, h)
  }
  g.computeVertexNormals()
  return g
}

export function Banks({ palette, segments }: { palette: ScenePalette; segments: number }) {
  const geos = useMemo(() => [bankGeometry(segments, 1), bankGeometry(segments, -1)], [segments])
  const rocks = useMemo(() => {
    const rnd = mulberry32(42)
    return Array.from({ length: 14 }, () => {
      const side = rnd() > 0.5 ? 1 : -1
      return {
        p: [side * (7 + rnd() * 9), 0.1, -4 - rnd() * 26] as [number, number, number],
        s: 0.4 + rnd() * 1.1,
        r: rnd() * Math.PI,
      }
    })
  }, [])
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos])
  return (
    <group>
      <mesh geometry={geos[0]} position={[26, 0, -18]} receiveShadow>
        <meshStandardMaterial color={palette.ground} roughness={1} flatShading />
      </mesh>
      <mesh geometry={geos[1]} position={[-26, 0, -18]} receiveShadow>
        <meshStandardMaterial color={palette.ground} roughness={1} flatShading />
      </mesh>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.p} scale={[r.s * 1.4, r.s * 0.8, r.s]} rotation={[0, r.r, 0]} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={palette.ground} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  )
}
