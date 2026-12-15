import { describe, expect, it, vi } from 'vitest'
import { COMMANDS, complete, execute, type CommandContext } from '@/components/terminal/commands'
import { fallbackContent } from '@/config/content'

const ctx = (): CommandContext => ({ data: fallbackContent, go: vi.fn(), toggleTheme: vi.fn(), openExplore: vi.fn(), close: vi.fn(), unlock: vi.fn() })

describe('terminal commands', () => {
  it('lists every public command in help, but not hidden ones', () => {
    const out = execute('help', ctx()).lines.join('\n')
    for (const name of ['about', 'skills', 'projects', 'achievements', 'contact', 'github', 'theme', 'clear', 'resume', 'explore']) expect(out).toContain(name)
    for (const [name, c] of Object.entries(COMMANDS)) if (c.hidden) expect(out).not.toMatch(new RegExp(`^\\s+${name}\\s`, 'm'))
  })

  it('never evaluates input: unknown and script-like input is rejected as text', () => {
    const c = ctx()
    expect(execute('rm -rf /', c).lines[0]).toMatch(/command not found: rm/)
    expect(execute('alert(1)', c).lines[0]).toMatch(/command not found/)
    expect(execute('$(whoami)', c).lines[0]).toMatch(/command not found/)
    expect(c.go).not.toHaveBeenCalled()
  })

  it('caps input length and ignores blank lines', () => {
    expect(execute('   ', ctx()).lines).toEqual([])
    expect(execute('x'.repeat(500), ctx()).lines[0].length).toBeLessThan(140)
  })

  it('lists published projects only from content', () => {
    const out = execute('projects', ctx()).lines.join('\n')
    expect(out).toContain('AIChat')
    expect(out).not.toContain('Hotel Management') // draft project stays hidden
  })

  it('reports skills with honest statuses and no percentages', () => {
    const out = execute('skills', ctx()).lines.join('\n')
    expect(out).toMatch(/Currently Learning|Used in Projects/)
    expect(out).not.toMatch(/\d+%/)
  })

  it('theme and navigation commands call the provided actions', () => {
    const c = ctx()
    execute('theme', c)
    expect(c.toggleTheme).toHaveBeenCalled()
    execute('contact', c)
    expect(c.go).toHaveBeenCalledWith('contact')
  })

  it('clear asks the terminal to clear', () => {
    expect(execute('clear', ctx()).clear).toBe(true)
  })

  it('autocompletes unique prefixes only', () => {
    expect(complete('ach')).toBe('achievements')
    expect(complete('xyz')).toBeNull()
  })

  it('resume does not invent a file when none is uploaded', () => {
    const out = execute('resume', ctx()).lines.join(' ')
    expect(out.toLowerCase()).not.toContain('.pdf')
  })
})
