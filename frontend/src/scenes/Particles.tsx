import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mulberry32 } from '@/utils/noise'

const emberVert = /* glsl */ `
  uniform float uTime; uniform float uPixel; uniform float uRise;
  attribute float aSeed; attribute float aSize;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float life = fract(aSeed + uTime * (0.03 + aSeed * 0.04));
    p.y += life * 14.0 * uRise;
    p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.6 + life * 1.5;
    p.z += cos(uTime * 0.4 + aSeed * 23.0) * 0.4;
    vAlpha = smoothstep(0.0, 0.15, life) * smoothstep(1.0, 0.6, life) * (0.5 + 0.5 * sin(uTime * 3.0 + aSeed * 50.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPixel * (14.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const emberFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    gl_FragColor = vec4(uColor * 2.0, a);
  }
`

/** GPU-animated rising embers (dark) or drifting golden motes (light). */
export function Embers({ count, color, rise = 1 }: { count: number; color: string; rise?: number }) {
  const geo = useMemo(() => {
    const rnd = mulberry32(7)
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 50
      pos[i * 3 + 1] = rnd() * 3 - 1
      pos[i * 3 + 2] = -rnd() * 45 + 6
      seed[i] = rnd()
      size[i] = 0.6 + rnd() * 1.8
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [count])
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color(color) }, uRise: { value: rise } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useEffect(() => {
    uniforms.uColor.value.set(color)
    uniforms.uRise.value = rise
  }, [color, rise, uniforms])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame(({ clock, gl }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uPixel.value = gl.getPixelRatio()
  })
  if (count <= 0) return null
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial vertexShader={emberVert} fragmentShader={emberFrag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  )
}

/** Instanced, gently tumbling cherry-blossom petals. */
export function Petals({ count, color }: { count: number; color: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    // a cupped five-sided petal with the characteristic notch
    const s = new THREE.Shape()
    s.moveTo(0, -0.5)
    s.bezierCurveTo(0.45, -0.25, 0.4, 0.35, 0.12, 0.5)
    s.lineTo(0, 0.38)
    s.lineTo(-0.12, 0.5)
    s.bezierCurveTo(-0.4, 0.35, -0.45, -0.25, 0, -0.5)
    const g = new THREE.ShapeGeometry(s, 6)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) p.setZ(i, -Math.pow(p.getX(i), 2) * 0.6)
    g.computeVertexNormals()
    g.scale(0.12, 0.12, 0.12)
    return g
  }, [])
  const data = useMemo(() => {
    const rnd = mulberry32(99)
    return Array.from({ length: count }, () => ({
      x: (rnd() - 0.5) * 30,
      y: rnd() * 12,
      z: -rnd() * 26 + 6,
      speed: 0.25 + rnd() * 0.5,
      spin: new THREE.Vector3(rnd(), rnd(), rnd()).multiplyScalar(2),
      phase: rnd() * Math.PI * 2,
    }))
  }, [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => () => geo.dispose(), [geo])

  useFrame(({ clock }, delta) => {
    const m = mesh.current
    if (!m) return
    const t = clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    for (let i = 0; i < data.length; i++) {
      const d = data[i]
      d.y -= d.speed * dt
      d.x += (0.35 + Math.sin(t * 0.3 + d.phase) * 0.3) * dt
      if (d.y < -0.2) {
        d.y = 12
        d.x = (Math.random() - 0.5) * 30 - 6
      }
      dummy.position.set(d.x + Math.sin(t + d.phase) * 0.4, d.y, d.z)
      dummy.rotation.set(t * d.spin.x + d.phase, t * d.spin.y, t * d.spin.z)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  if (count <= 0) return null
  return (
    <instancedMesh ref={mesh} args={[geo, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.6} emissive={color} emissiveIntensity={0.25} />
    </instancedMesh>
  )
}
