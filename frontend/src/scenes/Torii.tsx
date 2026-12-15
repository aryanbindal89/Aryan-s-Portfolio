import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'

/** Original procedural myōjin-style torii: curved kasagi, shimaki, nuki, gakuzuka plaque. */

function kasagiShape(span: number, height: number, lift: number) {
  const s = new THREE.Shape()
  const half = span / 2
  const steps = 24
  // bottom edge (left → right), curving upward at the ends
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = -half + t * span
    const y = lift * Math.pow(Math.abs(t - 0.5) * 2, 3)
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  // upturned tip on the right
  s.lineTo(half + 0.18, lift + height + 0.1)
  for (let i = steps; i >= 0; i--) {
    const t = i / steps
    const x = -half + t * span
    const y = height + lift * Math.pow(Math.abs(t - 0.5) * 2, 2.4) * 1.15
    s.lineTo(x, y)
  }
  s.lineTo(-half - 0.18, lift + height + 0.1)
  s.closePath()
  return s
}

function plaqueTexture(char: string) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 192
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#111114'
  ctx.fillRect(0, 0, 128, 192)
  ctx.strokeStyle = '#c9a96e'
  ctx.lineWidth = 6
  ctx.strokeRect(8, 8, 112, 176)
  ctx.fillStyle = '#c9a96e'
  ctx.font = 'bold 96px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(char, 64, 100)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

interface ToriiProps {
  red: string
  top: string
}

export function Torii({ red, top, ...props }: ToriiProps & ThreeElements['group']) {
  const kasagi = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(kasagiShape(8.6, 0.42, 0.55), { depth: 0.55, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 })
    g.translate(0, 0, -0.275)
    return g
  }, [])
  const plaque = useMemo(() => plaqueTexture('道'), [])
  useEffect(() => () => {
    kasagi.dispose()
    plaque.dispose()
  }, [kasagi, plaque])

  const lacquer = <meshStandardMaterial color={red} roughness={0.42} metalness={0.05} />
  const pillarX = 2.65
  return (
    <group {...props}>
      {[-pillarX, pillarX].map((x) => (
        <group key={x} position={[x, 0, 0]} rotation={[0, 0, x > 0 ? -0.025 : 0.025]}>
          <mesh position={[0, 3.3, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.31, 6.6, 28]} />
            {lacquer}
          </mesh>
          {/* black base (kamebara) */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.36, 0.4, 0.55, 28]} />
            <meshStandardMaterial color={top} roughness={0.6} />
          </mesh>
          {/* daiwa ring */}
          <mesh position={[0, 6.35, 0]}>
            <cylinderGeometry args={[0.33, 0.33, 0.22, 28]} />
            {lacquer}
          </mesh>
        </group>
      ))}
      {/* nuki — lower tie-beam, passes through the pillars */}
      <mesh position={[0, 5.15, 0]} castShadow>
        <boxGeometry args={[7.2, 0.36, 0.26]} />
        {lacquer}
      </mesh>
      {/* gakuzuka strut + plaque */}
      <mesh position={[0, 5.75, 0]}>
        <boxGeometry args={[0.24, 0.9, 0.22]} />
        {lacquer}
      </mesh>
      <mesh position={[0, 5.78, 0.13]}>
        <planeGeometry args={[0.6, 0.9]} />
        <meshStandardMaterial map={plaque} roughness={0.5} emissive="#c9a96e" emissiveIntensity={0.08} emissiveMap={plaque} />
      </mesh>
      {/* shimaki */}
      <mesh position={[0, 6.6, 0]} castShadow>
        <boxGeometry args={[7.9, 0.34, 0.44]} />
        {lacquer}
      </mesh>
      {/* kasagi — black curved crown */}
      <mesh geometry={kasagi} position={[0, 6.72, 0]} castShadow>
        <meshStandardMaterial color={top} roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  )
}

/** Stone lantern (tōrō) with a softly glowing fire box. */
export function Lantern({ glow, stone = '#2a2a2e', ...props }: { glow: string; stone?: string } & ThreeElements['group']) {
  const mat = <meshStandardMaterial color={stone} roughness={0.95} />
  return (
    <group {...props}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 0.24, 6]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 1.2, 8]} />
        {mat}
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <cylinderGeometry args={[0.38, 0.3, 0.16, 6]} />
        {mat}
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x * 0.2, 1.78, z * 0.2]}>
          <boxGeometry args={[0.07, 0.44, 0.07]} />
          {mat}
        </mesh>
      ))}
      <mesh position={[0, 1.57, 0]}>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        {mat}
      </mesh>
      <mesh position={[0, 2.12, 0]}>
        <coneGeometry args={[0.62, 0.42, 6]} />
        {mat}
      </mesh>
      <mesh position={[0, 2.42, 0]}>
        <sphereGeometry args={[0.11, 10, 8]} />
        {mat}
      </mesh>
    </group>
  )
}
