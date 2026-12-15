/** Procedural crack pattern: recursively split convex polygons into irregular shards. */
export type Vec2 = [number, number]
export type Poly = Vec2[]

export function splitConvex(poly: Poly, p: Vec2, d: Vec2): [Poly, Poly] | null {
  const side = (v: Vec2) => (v[0] - p[0]) * d[1] - (v[1] - p[1]) * d[0]
  const a: Poly = []
  const b: Poly = []
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i]
    const nxt = poly[(i + 1) % poly.length]
    const sc = side(cur)
    const sn = side(nxt)
    if (sc >= 0) a.push(cur)
    if (sc <= 0) b.push(cur)
    if ((sc > 0 && sn < 0) || (sc < 0 && sn > 0)) {
      const t = sc / (sc - sn)
      const ip: Vec2 = [cur[0] + (nxt[0] - cur[0]) * t, cur[1] + (nxt[1] - cur[1]) * t]
      a.push(ip)
      b.push(ip)
    }
  }
  if (a.length < 3 || b.length < 3) return null
  return [a, b]
}

export function area(poly: Poly) {
  let s = 0
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i]
    const [x2, y2] = poly[(i + 1) % poly.length]
    s += x1 * y2 - x2 * y1
  }
  return Math.abs(s) / 2
}

export function centroid(poly: Poly): Vec2 {
  let x = 0
  let y = 0
  for (const v of poly) {
    x += v[0]
    y += v[1]
  }
  return [x / poly.length, y / poly.length]
}

export interface Shard {
  poly: Poly
  center: Vec2
  side: 1 | -1
}

/**
 * Builds a screen-filling set of shards. The first split is the slash itself,
 * later splits radiate from the impact point so cracks look like struck glass.
 */
export function shatter(w: number, h: number, slashP: Vec2, slashD: Vec2, count: number, seed = 1): Shard[] {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const rect: Poly = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ]
  const first = splitConvex(rect, slashP, slashD)
  const polys: Poly[] = first ? [...first] : [rect]
  let guard = 0
  while (polys.length < count && guard++ < count * 8) {
    polys.sort((A, B) => area(B) - area(A))
    const target = polys.shift()!
    const c = centroid(target)
    const jitter: Vec2 = [c[0] + (rnd() - 0.5) * 60, c[1] + (rnd() - 0.5) * 60]
    // mostly radial from the impact point, sometimes concentric
    const rx = jitter[0] - slashP[0]
    const ry = jitter[1] - slashP[1]
    const radial = rnd() < 0.65
    const ang = Math.atan2(ry, rx) + (radial ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.7
    const parts = splitConvex(target, jitter, [Math.cos(ang), Math.sin(ang)])
    if (parts) polys.push(...parts)
    else polys.push(target)
  }
  const sideOf = (v: Vec2) => ((v[0] - slashP[0]) * slashD[1] - (v[1] - slashP[1]) * slashD[0] >= 0 ? 1 : -1)
  return polys.map((poly) => {
    const center = centroid(poly)
    return { poly, center, side: sideOf(center) as 1 | -1 }
  })
}
