import { useFrame, type ThreeElements } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * A procedurally modeled katana built as one continuous object along +X:
 * kashira → tsuka (wrapped handle) → fuchi → tsuba (guard) → seppa → habaki
 * (collar) → curved shinogi-zukuri blade → kissaki (tip). Every part shares
 * the same axis and abuts the next, so the silhouette is seamless.
 */

const BLADE_LEN = 2.45
const SORI = 0.1 // curvature

function bladeCenter(t: number) {
  // spine curve, rising toward the tip (torii-zori)
  return SORI * t * t
}

/** Lofted blade geometry with a 5-point shinogi-zukuri cross-section. */
function createBladeGeometry(segments = 80) {
  const ring = 6 // mune-r, shinogi-r, ha, shinogi-l, mune-l, (repeat mune-r)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const x = t * BLADE_LEN
    const cy = bladeCenter(t)
    // width tapers; the kissaki (last 12%) narrows to a point with a curved edge
    const tipZone = Math.max(0, (t - 0.88) / 0.12)
    const width = 0.1 * (1 - 0.32 * t) * (1 - Math.pow(tipZone, 1.6))
    const thick = 0.018 * (1 - 0.45 * t) * (1 - tipZone * 0.9) + 0.0015
    const spineY = cy + width * 0.5 - tipZone * tipZone * width * 0.15
    const edgeY = cy - width * 0.5 + tipZone * width * 0.35
    const ridgeY = spineY - (spineY - edgeY) * 0.3
    const pts: Array<[number, number, number, number]> = [
      [x, spineY, thick * 0.55, 0],
      [x, ridgeY, thick, 0.25],
      [x, edgeY, 0, 0.5],
      [x, ridgeY, -thick, 0.75],
      [x, spineY, -thick * 0.55, 0.92],
      [x, spineY, thick * 0.55, 1],
    ]
    for (const [px, py, pz, v] of pts) {
      positions.push(px, py, pz)
      uvs.push(t, v)
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < ring - 1; j++) {
      const a = i * ring + j
      const b = (i + 1) * ring + j
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  // close base
  indices.push(0, 1, 2, 0, 2, 3, 0, 3, 4)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  g.dispose()
  return flat
}

/** Steel texture: darker ji (body), frosted wavy hamon near the edge. */
function createSteelTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 64
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 64)
  grad.addColorStop(0, '#8d9198')
  grad.addColorStop(0.5, '#e9ecef')
  grad.addColorStop(1, '#8d9198')
  ctx.fillStyle = '#9aa0a7'
  ctx.fillRect(0, 0, 512, 64)
  // hamon: frosted band centered on v=0.5 (the cutting edge)
  ctx.fillStyle = '#eef1f4'
  ctx.beginPath()
  ctx.moveTo(0, 32)
  for (let x = 0; x <= 512; x += 4) {
    const w = 9 + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.031) * 2
    ctx.lineTo(x, 32 - w)
  }
  for (let x = 512; x >= 0; x -= 4) {
    const w = 9 + Math.sin(x * 0.09 + 1.3) * 3 + Math.sin(x * 0.027) * 2
    ctx.lineTo(x, 32 + w)
  }
  ctx.closePath()
  ctx.fill()
  // fine grain
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`
    ctx.fillRect(Math.random() * 512, Math.random() * 64, 6 + Math.random() * 20, 1)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Diamond-pattern silk wrap (tsuka-ito) over ray-skin (same). */
function createWrapTexture(accent: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#e8e2d4'
  ctx.fillRect(0, 0, 512, 128)
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(160,150,130,${Math.random() * 0.5})`
    ctx.beginPath()
    ctx.arc(Math.random() * 512, Math.random() * 128, Math.random() * 2 + 0.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#121214'
  const step = 512 / 9
  for (let i = -1; i < 10; i++) {
    const x = i * step
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + step * 0.42, 0)
    ctx.lineTo(x + step, 64)
    ctx.lineTo(x + step * 0.42, 128)
    ctx.lineTo(x, 128)
    ctx.lineTo(x + step * 0.58, 64)
    ctx.closePath()
    ctx.fill()
  }
  ctx.strokeStyle = accent
  ctx.lineWidth = 2
  for (let i = 0; i < 10; i++) {
    ctx.beginPath()
    ctx.moveTo(i * step + step * 0.5, 0)
    ctx.lineTo(i * step + step, 64)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  // diamonds run along the handle's length, not around it
  tex.center.set(0.5, 0.5)
  tex.rotation = Math.PI / 2
  tex.repeat.set(1, 2)
  return tex
}

const glintVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const glintFragment = /* glsl */ `
  uniform float uPos;
  uniform float uStrength;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float band = exp(-pow((vUv.x - uPos) * 14.0, 2.0));
    float edge = smoothstep(0.25, 0.5, vUv.y) * smoothstep(0.75, 0.5, vUv.y);
    float fres = pow(1.0 - abs(dot(vNormal, vView)), 1.5);
    float a = band * (0.55 + 0.45 * edge) * (0.4 + fres) * uStrength;
    gl_FragColor = vec4(uColor * a * 2.2, a);
  }
`

interface KatanaProps {
  accent?: string
  glintColor?: string
  float?: boolean
}

export function Katana({ accent = '#8b0000', glintColor = '#ffffff', float = true, ...props }: KatanaProps & ThreeElements['group']) {
  const group = useRef<THREE.Group>(null)
  const glintMat = useRef<THREE.ShaderMaterial>(null)

  const { blade, steel, wrap } = useMemo(
    () => ({ blade: createBladeGeometry(), steel: createSteelTexture(), wrap: createWrapTexture(accent) }),
    [accent],
  )
  const uniforms = useMemo(
    () => ({ uPos: { value: -0.2 }, uStrength: { value: 1 }, uColor: { value: new THREE.Color(glintColor) } }),
    [glintColor],
  )

  useEffect(() => () => {
    blade.dispose()
    steel.dispose()
    wrap.dispose()
  }, [blade, steel, wrap])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (glintMat.current) {
      const cycle = (t % 4.5) / 1.6 // sweep, then rest
      glintMat.current.uniforms.uPos.value = cycle <= 1.15 ? -0.1 + cycle : 2
    }
    if (float && group.current) {
      group.current.position.y = (props.position as THREE.Vector3Tuple | undefined)?.[1] ?? 0
      group.current.position.y += Math.sin(t * 0.8) * 0.06
      group.current.rotation.x = Math.sin(t * 0.5) * 0.05
    }
  })

  const gold = <meshStandardMaterial color="#b8924a" metalness={1} roughness={0.3} />
  const iron = <meshStandardMaterial color="#1b1a1c" metalness={0.85} roughness={0.45} />

  return (
    <group ref={group} {...props}>
      {/* blade */}
      <mesh geometry={blade} castShadow>
        <meshStandardMaterial map={steel} color="#e4e7eb" metalness={0.88} roughness={0.2} envMapIntensity={2.2} flatShading />
      </mesh>
      <mesh geometry={blade} scale={1.002} renderOrder={2}>
        <shaderMaterial
          ref={glintMat}
          vertexShader={glintVertex}
          fragmentShader={glintFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {/* habaki collar — wraps the blade root */}
      <mesh position={[-0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.42]}>
        <cylinderGeometry args={[0.062, 0.058, 0.09, 6]} />
        {gold}
      </mesh>
      {/* seppa washers */}
      <mesh position={[-0.087, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]}>
        <cylinderGeometry args={[0.085, 0.085, 0.014, 24]} />
        {gold}
      </mesh>
      {/* tsuba guard: iron disc with gold rim */}
      <mesh position={[-0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.08, 1, 0.92]}>
        <cylinderGeometry args={[0.165, 0.165, 0.03, 40]} />
        {iron}
      </mesh>
      <mesh position={[-0.11, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.92, 1.08, 1]}>
        <torusGeometry args={[0.165, 0.012, 8, 48]} />
        {gold}
      </mesh>
      <mesh position={[-0.133, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]}>
        <cylinderGeometry args={[0.085, 0.085, 0.014, 24]} />
        {gold}
      </mesh>
      {/* fuchi collar */}
      <mesh position={[-0.165, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.68]}>
        <cylinderGeometry args={[0.07, 0.072, 0.05, 24]} />
        {iron}
      </mesh>
      {/* tsuka handle — slight hourglass taper */}
      <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.68]}>
        <cylinderGeometry args={[0.066, 0.068, 0.82, 32, 1, true]} />
        <meshStandardMaterial map={wrap} roughness={0.85} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* menuki ornaments */}
      <mesh position={[-0.55, 0.05, 0.035]} scale={[1.6, 0.6, 0.6]}>
        <sphereGeometry args={[0.022, 12, 8]} />
        {gold}
      </mesh>
      <mesh position={[-0.65, -0.05, -0.035]} scale={[1.6, 0.6, 0.6]}>
        <sphereGeometry args={[0.022, 12, 8]} />
        {gold}
      </mesh>
      {/* kashira pommel cap */}
      <mesh position={[-1.03, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.68]}>
        <cylinderGeometry args={[0.068, 0.06, 0.06, 24]} />
        {iron}
      </mesh>
      <mesh position={[-1.058, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 0.4, 0.68]}>
        <sphereGeometry args={[0.06, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {iron}
      </mesh>
    </group>
  )
}
