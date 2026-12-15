import { describe, expect, it } from 'vitest'
import { area, shatter, splitConvex } from '@/animations/shatter'

describe('shatter geometry', () => {
  it('splits a convex polygon into two parts with the same total area', () => {
    const sq: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]]
    const parts = splitConvex(sq, [5, 5], [1, 1])!
    expect(parts).not.toBeNull()
    expect(Math.abs(area(parts[0])) + Math.abs(area(parts[1]))).toBeCloseTo(100, 5)
  })

  it('returns null when the line misses the polygon', () => {
    expect(splitConvex([[0, 0], [1, 0], [1, 1], [0, 1]], [50, 50], [1, 0])).toBeNull()
  })

  it('covers the whole screen exactly and is deterministic for a seed', () => {
    const a = shatter(1280, 800, [0, 0], [0.8, 0.6], 24, 7)
    const b = shatter(1280, 800, [0, 0], [0.8, 0.6], 24, 7)
    expect(a.length).toBeGreaterThanOrEqual(20)
    const total = a.reduce((s, x) => s + Math.abs(area(x.poly)), 0)
    expect(total).toBeCloseTo(1280 * 800, 0)
    expect(a.map((x) => x.center)).toEqual(b.map((x) => x.center))
    expect(new Set(a.map((x) => x.side))).toEqual(new Set([1, -1]))
  })
})
