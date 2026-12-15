import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Katana } from '@/scenes/Katana'
import { Lantern, Torii } from '@/scenes/Torii'
import { Embers } from '@/scenes/Particles'
import { usePageVisible } from '@/hooks/usePageVisible'
import { QUALITY_PROFILES, type Quality } from '@/utils/quality'
import { mulberry32 } from '@/utils/noise'
import { LOCATIONS, WORLD_RADIUS, player, type RealmLocation } from './realm'

const damp = THREE.MathUtils.damp

/* ------------------------------ ground ------------------------------ */
const groundFrag = /* glsl */ `
  varying vec2 vPos;
  uniform float uTime;
  void main() {
    vec2 g = abs(fract(vPos / 4.0 - 0.5) - 0.5) / fwidth(vPos / 4.0);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    float d = length(vPos);
    float ring = smoothstep(0.6, 0.0, abs(fract(d / 12.0 - uTime * 0.05) - 0.5) * 12.0) * 0.25;
    vec3 base = vec3(0.035, 0.033, 0.04);
    vec3 col = base + vec3(0.55, 0.08, 0.1) * line * 0.35 * smoothstep(60.0, 5.0, d) + vec3(0.8, 0.15, 0.18) * ring * smoothstep(50.0, 10.0, d);
    gl_FragColor = vec4(col, 1.0);
  }
`
const groundVert = /* glsl */ `
  varying vec2 vPos;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }
`

function Ground() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame(({ clock }) => void (uniforms.uTime.value = clock.elapsedTime))
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[WORLD_RADIUS + 30, 96]} />
      <shaderMaterial vertexShader={groundVert} fragmentShader={groundFrag} uniforms={uniforms} />
    </mesh>
  )
}

/* ----------------------------- skyline ------------------------------ */
function Skyline() {
  const towers = useMemo(() => {
    const rnd = mulberry32(5)
    return Array.from({ length: 70 }, (_, i) => {
      const a = (i / 70) * Math.PI * 2 + rnd() * 0.05
      const r = 75 + rnd() * 25
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 10 + rnd() * 40, w: 4 + rnd() * 6, glow: rnd() > 0.6 }
    })
  }, [])
  return (
    <group>
      {towers.map((t, i) => (
        <group key={i} position={[t.x, t.h / 2, t.z]}>
          <mesh>
            <boxGeometry args={[t.w, t.h, t.w]} />
            <meshStandardMaterial color="#0d0d11" roughness={0.9} />
          </mesh>
          {t.glow && (
            <mesh position={[0, t.h * 0.3, t.w / 2 + 0.01]}>
              <planeGeometry args={[t.w * 0.15, t.h * 0.4]} />
              <meshBasicMaterial color={i % 3 ? '#e63946' : '#c9a96e'} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/* ---------------------------- location kit -------------------------- */
function codeTexture(lines: string[], color: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 320
  const ctx = c.getContext('2d')!
  ctx.fillStyle = 'rgba(10,10,14,0.85)'
  ctx.fillRect(0, 0, 512, 320)
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.strokeRect(4, 4, 504, 312)
  ctx.font = '22px "JetBrains Mono Variable", monospace'
  lines.forEach((l, i) => {
    ctx.fillStyle = i === 0 ? color : '#e8e8ea'
    ctx.fillText(l, 22, 46 + i * 32)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function HoloPanel({ lines, color, ...props }: { lines: string[]; color: string } & JSX_Group) {
  const tex = useMemo(() => codeTexture(lines, color), [lines, color])
  useEffect(() => () => tex.dispose(), [tex])
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.78 + Math.sin(clock.elapsedTime * 3 + lines.length) * 0.08
  })
  return (
    <group {...props}>
      <mesh ref={ref}>
        <planeGeometry args={[4, 2.5]} />
        <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
}
type JSX_Group = { position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }

function Platform({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[7, 7.4, 0.3, 6]} />
        <meshStandardMaterial color="#141418" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.4, 6.6, 6]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Dojo({ color }: { color: string }) {
  const atom = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (atom.current) atom.current.rotation.y += d * 0.6
  })
  return (
    <group>
      {/* dojo roof */}
      <mesh position={[0, 4.6, -2]}>
        <coneGeometry args={[5.5, 1.8, 4]} />
        <meshStandardMaterial color="#121216" roughness={0.5} />
      </mesh>
      {[-3.2, 3.2].map((x) =>
        [-4, 0].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 1.9, z - 1]}>
            <boxGeometry args={[0.35, 3.4, 0.35]} />
            <meshStandardMaterial color="#8b1a1f" />
          </mesh>
        )),
      )}
      <HoloPanel position={[-2.4, 2.6, 1]} rotation={[0, 0.35, 0]} color={color} lines={['// frontend', 'const App = () => (', '  <Realm theme="midnight" />', ')', 'export default App']} />
      <HoloPanel position={[2.4, 2.6, 1]} rotation={[0, -0.35, 0]} color="#c9a96e" lines={['# backend', 'class Project(Model):', '    title = CharField()', '    is_published = Bool…', '# Django + DRF']} />
      <group ref={atom} position={[0, 2.6, -1]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2, (i * Math.PI) / 3, 0]}>
            <torusGeometry args={[1, 0.04, 8, 48]} />
            <meshBasicMaterial color="#61dafb" toneMapped={false} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshBasicMaterial color="#61dafb" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Lab({ color }: { color: string }) {
  const layers = [3, 5, 5, 2]
  const nodes = useMemo(
    () => layers.flatMap((n, li) => Array.from({ length: n }, (_, k) => new THREE.Vector3((li - 1.5) * 1.8, 1.6 + (k - (n - 1) / 2) * 0.9, 0))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const edges = useMemo(() => {
    const pts: number[] = []
    let offset = 0
    for (let li = 0; li < layers.length - 1; li++) {
      for (let a = 0; a < layers[li]; a++)
        for (let b = 0; b < layers[li + 1]; b++) {
          const A = nodes[offset + a]
          const B = nodes[offset + layers[li] + b]
          pts.push(A.x, A.y, A.z, B.x, B.y, B.z)
        }
      offset += layers[li]
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes])
  useEffect(() => () => edges.dispose(), [edges])
  const group = useRef<THREE.Group>(null)
  const pulse = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (group.current) group.current.rotation.y = Math.sin(t * 0.3) * 0.5
    pulse.current?.children.forEach((c, i) => {
      const s = 1 + Math.max(0, Math.sin(t * 3 - i * 0.6)) * 0.6
      c.scale.setScalar(s)
    })
  })
  return (
    <group ref={group} position={[0, 0.6, 0]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.35} />
      </lineSegments>
      <group ref={pulse}>
        {nodes.map((n, i) => (
          <mesh key={i} position={n}>
            <sphereGeometry args={[0.16, 16, 12]} />
            <meshBasicMaterial color={i % 4 === 0 ? '#ffffff' : color} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <HoloPanel position={[0, 1.6, -2.6]} color={color} lines={['$ gemini.generate()', 'prompt → context → reply', 'AIChat · CodeMentor AI', 'learning: ML, agentic AI']} />
    </group>
  )
}

function Cyber({ color }: { color: string }) {
  const rings = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (rings.current) {
      rings.current.children[0].rotation.z += d * 0.5
      rings.current.children[1].rotation.x += d * 0.35
    }
  })
  return (
    <group>
      <mesh position={[0, 2.4, 0]}>
        <icosahedronGeometry args={[2.6, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <group ref={rings} position={[0, 2.4, 0]}>
        <mesh>
          <torusGeometry args={[3.3, 0.03, 8, 64]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[3.6, 0.03, 8, 64]} />
          <meshBasicMaterial color="#e63946" toneMapped={false} />
        </mesh>
      </group>
      {/* firewall exhibit */}
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => (
          <mesh key={`${r}-${c}`} position={[-3 + c * 1.2 + (r % 2) * 0.6, 0.6 + r * 0.55, -4]}>
            <boxGeometry args={[1.1, 0.48, 0.4]} />
            <meshStandardMaterial color="#1a0d0f" emissive="#e63946" emissiveIntensity={0.25 + ((r + c) % 3) * 0.2} />
          </mesh>
        )),
      )}
    </group>
  )
}

function Drone({ offset }: { offset: number }) {
  const ref = useRef<THREE.Group>(null)
  const rotors = useRef<THREE.Group>(null)
  useFrame(({ clock }, d) => {
    const t = clock.elapsedTime + offset
    if (ref.current) {
      ref.current.position.set(Math.cos(t * 0.5) * 3, 3 + Math.sin(t * 1.3) * 0.5, Math.sin(t * 0.5) * 3)
      ref.current.rotation.y = -t * 0.5
    }
    rotors.current?.children.forEach((r) => (r.rotation.y += d * 30))
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[0.6, 0.18, 0.6]} />
        <meshStandardMaterial color="#202026" metalness={0.7} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 2 + Math.PI / 4, 0]} position={[0, 0, 0]}>
          <boxGeometry args={[1.5, 0.06, 0.08]} />
          <meshStandardMaterial color="#2a2a30" />
        </mesh>
      ))}
      <group ref={rotors}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4
          return (
            <mesh key={i} position={[Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72]}>
              <cylinderGeometry args={[0.3, 0.3, 0.01, 16]} />
              <meshBasicMaterial color="#f4a261" transparent opacity={0.5} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      <mesh position={[0, -0.12, 0.25]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#e63946" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Hangar({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 3, -3.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[3.4, 3.4, 9, 24, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#17171b" side={THREE.DoubleSide} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8, 16, 16]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.35} />
      </mesh>
      <Drone offset={0} />
      <Drone offset={2.1} />
      <Drone offset={4.2} />
    </group>
  )
}

function Hall({ color, count }: { color: string; count: number }) {
  const n = Math.max(1, count)
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = (i - (n - 1) / 2) * 2.6
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 1, 0]}>
              <cylinderGeometry args={[0.45, 0.55, 1.4, 8]} />
              <meshStandardMaterial color="#1a1a1f" metalness={0.6} roughness={0.35} />
            </mesh>
            <Billboard position={[0, 2.6, 0]}>
              <mesh>
                <cylinderGeometry args={[0.8, 0.8, 0.12, 40]} />
                <meshStandardMaterial color={color} metalness={1} roughness={0.25} />
              </mesh>
            </Billboard>
          </group>
        )
      })}
      <group position={[0, 1.4, -2.2]} rotation={[0, 0, 0.3]}>
        <Katana float accent="#8b0000" />
      </group>
    </group>
  )
}

function Shrine({ color }: { color: string }) {
  return (
    <group>
      <Torii red="#9e1b22" top="#111114" position={[0, 0, 2.5]} scale={0.55} />
      <mesh position={[0, 1.6, -2]}>
        <boxGeometry args={[3, 2.4, 2.4]} />
        <meshStandardMaterial color="#141418" />
      </mesh>
      <mesh position={[0, 3.3, -2]}>
        <coneGeometry args={[2.8, 1.2, 4]} />
        <meshStandardMaterial color="#0e0e12" />
      </mesh>
      <Lantern position={[-3, 0.3, 0]} glow={color} />
      <Lantern position={[3, 0.3, 0]} glow={color} />
    </group>
  )
}

/** Canvas-rendered label (system fonts, no network font loading). */
function LocationLabel({ kanji, name, color }: { kanji: string; name: string; color: string }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 320
    const ctx = c.getContext('2d')!
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    ctx.font = 'bold 150px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif'
    ctx.shadowColor = color
    ctx.shadowBlur = 24
    ctx.fillText(kanji, 512, 160)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#f5f5f5'
    ctx.font = '600 46px "Inter Variable", system-ui, sans-serif'
    ctx.fillText(name.toUpperCase(), 512, 270)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [kanji, name, color])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh>
      <planeGeometry args={[8, 2.5]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

function LocationNode({ loc, achievementCount }: { loc: RealmLocation; achievementCount: number }) {
  const angle = Math.atan2(-loc.position[0], -loc.position[1]) // face the plaza
  return (
    <group position={[loc.position[0], 0, loc.position[1]]} rotation={[0, angle, 0]}>
      <Platform color={loc.color} />
      {loc.id === 'dojo' && <Dojo color={loc.color} />}
      {loc.id === 'lab' && <Lab color={loc.color} />}
      {loc.id === 'cyber' && <Cyber color={loc.color} />}
      {loc.id === 'hangar' && <Hangar color={loc.color} />}
      {loc.id === 'hall' && <Hall color={loc.color} count={achievementCount} />}
      {loc.id === 'shrine' && <Shrine color={loc.color} />}
      <Billboard position={[0, 7.2, 0]}>
        <LocationLabel kanji={loc.kanji} name={loc.name} color={loc.color} />
      </Billboard>
      <pointLight position={[0, 3, 2]} color={loc.color} intensity={18} distance={14} />
    </group>
  )
}

/* ------------------------------ player ------------------------------ */
function Player() {
  const ref = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const { camera } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const k = player.keys
    let ix = player.input.x
    let iz = player.input.z
    if (k.has('KeyW') || k.has('ArrowUp')) iz -= 1
    if (k.has('KeyS') || k.has('ArrowDown')) iz += 1
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1
    const len = Math.hypot(ix, iz)
    if (len > 1) {
      ix /= len
      iz /= len
    }
    // movement is relative to the camera yaw
    const cos = Math.cos(player.camYaw)
    const sin = Math.sin(player.camYaw)
    const mx = ix * cos + iz * sin
    const mz = -ix * sin + iz * cos
    const speed = k.has('ShiftLeft') || k.has('ShiftRight') ? 16 : 9
    if (player.teleport) {
      player.x = player.teleport[0]
      player.z = player.teleport[1]
      player.teleport = null
    }
    player.x += mx * speed * dt
    player.z += mz * speed * dt
    const r = Math.hypot(player.x, player.z)
    if (r > WORLD_RADIUS) {
      player.x *= WORLD_RADIUS / r
      player.z *= WORLD_RADIUS / r
    }
    if (len > 0.01) player.heading = Math.atan2(mx, mz)
    player.speed = len
    if (ref.current) {
      ref.current.position.set(player.x, 0.9 + Math.sin(clock.elapsedTime * 3) * 0.08, player.z)
      ref.current.rotation.y = damp(ref.current.rotation.y, player.heading, 10, dt)
    }
    if (ring.current) ring.current.rotation.z += dt * 2
    // third-person follow camera
    const dist = 11
    const tx = player.x + Math.sin(player.camYaw) * dist
    const tz = player.z + Math.cos(player.camYaw) * dist
    camera.position.x = damp(camera.position.x, tx, 5, dt)
    camera.position.y = damp(camera.position.y, 6.5, 5, dt)
    camera.position.z = damp(camera.position.z, tz, 5, dt)
    look.set(player.x, 1.6, player.z)
    camera.lookAt(look)
  })
  return (
    <group ref={ref}>
      <mesh>
        <capsuleGeometry args={[0.38, 0.8, 6, 16]} />
        <meshStandardMaterial color="#1b1b20" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.25, 0.3]}>
        <boxGeometry args={[0.5, 0.1, 0.1]} />
        <meshBasicMaterial color="#e63946" toneMapped={false} />
      </mesh>
      <mesh ref={ring} position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.8, 6]} />
        <meshBasicMaterial color="#e63946" toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function RealmScene({ quality, achievementCount }: { quality: Quality; achievementCount: number }) {
  const visible = usePageVisible()
  const q = QUALITY_PROFILES[quality === 'static' ? 'performance' : quality]
  return (
    <Canvas
      dpr={q.dpr}
      frameloop={visible ? 'always' : 'never'}
      camera={{ fov: 55, near: 0.1, far: 300, position: [0, 6.5, 20] }}
      gl={{ antialias: quality !== 'performance', powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        scene.background = new THREE.Color('#07070a')
        scene.fog = new THREE.Fog('#07070a', 40, 120)
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[20, 30, 10]} intensity={0.8} color="#ffd9d2" />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={2} color="#e63946" position={[0, 5, -10]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, 8, 10]} scale={[10, 2, 1]} />
      </Environment>
      <Ground />
      <Skyline />
      <Torii red="#9e1b22" top="#111114" position={[0, 0, 0]} scale={0.8} />
      {LOCATIONS.map((l) => (
        <LocationNode key={l.id} loc={l} achievementCount={achievementCount} />
      ))}
      <Embers count={Math.round(q.particles * 0.6)} color="#ff4d3d" />
      <Player />
      {q.postprocessing && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.8} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
