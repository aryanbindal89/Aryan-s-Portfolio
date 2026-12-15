/** Shared state and layout for THE DEVELOPER REALM explore mode. */
export interface RealmLocation {
  id: string
  name: string
  kanji: string
  subtitle: string
  color: string
  position: [number, number]
}

const R = 30
const at = (i: number): [number, number] => {
  const a = (i / 6) * Math.PI * 2 - Math.PI / 2
  return [Math.cos(a) * R, Math.sin(a) * R]
}

export const LOCATIONS: RealmLocation[] = [
  { id: 'dojo', name: 'The Developer Dojo', kanji: '築', subtitle: 'Full-stack development', color: '#e63946', position: at(0) },
  { id: 'lab', name: 'The Intelligence Laboratory', kanji: '知', subtitle: 'AI · ML · Generative AI', color: '#4cc9f0', position: at(1) },
  { id: 'cyber', name: 'The Cybersecurity District', kanji: '守', subtitle: 'Defensive security & ethical hacking', color: '#7ae582', position: at(2) },
  { id: 'hangar', name: 'The Innovation Hangar', kanji: '翔', subtitle: 'Robotics · drones · emerging tech', color: '#f4a261', position: at(3) },
  { id: 'hall', name: 'The Hall of Achievements', kanji: '誉', subtitle: 'Verified milestones', color: '#c9a96e', position: at(4) },
  { id: 'shrine', name: 'The Communication Shrine', kanji: '縁', subtitle: 'Contact & social links', color: '#ff8fab', position: at(5) },
]

export const player = {
  x: 0,
  z: 8,
  heading: Math.PI, // facing -z
  camYaw: 0,
  speed: 0,
  input: { x: 0, z: 0 },
  keys: new Set<string>(),
  teleport: null as null | [number, number],
}

export const INTERACT_RADIUS = 8
export const WORLD_RADIUS = 46

export function nearestLocation(): RealmLocation | null {
  let best: RealmLocation | null = null
  let dist = Infinity
  for (const l of LOCATIONS) {
    const d = Math.hypot(player.x - l.position[0], player.z - l.position[1])
    if (d < dist) {
      dist = d
      best = l
    }
  }
  return dist < INTERACT_RADIUS ? best : null
}
