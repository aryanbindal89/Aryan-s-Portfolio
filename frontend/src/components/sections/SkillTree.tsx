import { useMemo, useState } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Monogram } from '@/components/brand/Monogram'
import { BRANCHES, STATUS_LABELS } from '@/config/content'
import { useSectionNav } from '@/hooks/useSectionNav'
import type { Project, Skill, SkillBranch, SkillStatus } from '@/types/portfolio'

const SHORT: Record<string, string> = {
  'Data Structures and Algorithms': 'DSA',
  'AI Application Development': 'AI App Dev',
  'Web Application Security Fundamentals': 'Web App Security',
  'Network Security Fundamentals': 'Network Security',
  'OSINT Fundamentals': 'OSINT',
  'Linux Fundamentals': 'Linux',
  'Defensive Security Tools': 'Defensive Tools',
  'Prompt Engineering': 'Prompting',
}
const short = (n: string) => SHORT[n] ?? n

const ORDER: SkillBranch[] = ['fullstack', 'ai', 'security', 'engineering', 'tools', 'programming']

function StatusGlyph({ status, size = 16 }: { status: SkillStatus; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 20 20', 'aria-hidden': true as const }
  switch (status) {
    case 'used_in_projects':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" fill="var(--accent)" stroke="var(--gold)" strokeWidth="2" />
        </svg>
      )
    case 'practiced':
      return (
        <svg {...common}>
          <rect x="5" y="5" width="10" height="10" transform="rotate(45 10 10)" fill="var(--fg)" />
        </svg>
      )
    case 'learning':
      return (
        <svg {...common}>
          <rect x="5" y="5" width="10" height="10" transform="rotate(45 10 10)" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M10 2.9 L17.1 10 L10 17.1 Z" fill="var(--accent)" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <rect x="5" y="5" width="10" height="10" transform="rotate(45 10 10)" fill="none" stroke="var(--gold)" strokeWidth="1.6" strokeDasharray="2.5 2" />
        </svg>
      )
  }
}

interface NodePos {
  skill: Skill
  x: number
  y: number
  parent: { x: number; y: number }
}

function useLayout(skills: Skill[]) {
  return useMemo(() => {
    const C = 500
    const roots: { branch: SkillBranch; x: number; y: number; angle: number }[] = []
    const nodes: NodePos[] = []
    ORDER.forEach((branch, bi) => {
      const angle = ((-90 + bi * 60) * Math.PI) / 180
      const root = { branch, x: C + Math.cos(angle) * 125, y: C + Math.sin(angle) * 125, angle }
      roots.push(root)
      const list = skills.filter((s) => s.branch === branch)
      const prev: Array<{ x: number; y: number }> = [root, root]
      list.forEach((skill, k) => {
        const row = Math.floor(k / 2)
        const side = list.length === 1 ? 0 : k % 2 === 0 ? -1 : 1
        const r = 205 + row * (list.length > 6 ? 58 : 72)
        const spread = (side * (11 - row * 1.2) * Math.PI) / 180
        const a = angle + spread
        const pos = { x: C + Math.cos(a) * r, y: C + Math.sin(a) * r }
        nodes.push({ skill, ...pos, parent: prev[k % 2] })
        prev[k % 2] = pos
      })
    })
    return { roots, nodes }
  }, [skills])
}

export function SkillTree({ skills, projects }: { skills: Skill[]; projects: Project[] }) {
  const [selected, setSelected] = useState<Skill | null>(skills.find((s) => s.name === 'Django') ?? skills[0] ?? null)
  const [view, setView] = useState<'tree' | 'list'>('tree')
  const [mobileBranch, setMobileBranch] = useState<SkillBranch>('fullstack')
  const { roots, nodes } = useLayout(skills)
  const go = useSectionNav()

  const relatedOf = (s: Skill) =>
    s.related_projects
      .map((r) => (typeof r === 'string' ? projects.find((p) => p.slug === r) : projects.find((p) => p.slug === r.slug)))
      .filter((p): p is Project => !!p)

  return (
    <section id="loadout" aria-labelledby="loadout-title" className="section relative z-10">
      <div className="container-x">
        <SectionHeader
          id="loadout"
          hud="SYS.LOADOUT"
          kanji="技"
          title="Technology skill tree"
          intro="Six branches, honest statuses. No invented percentages — each node says how a skill has actually been used."
        />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Status legend">
            {(Object.keys(STATUS_LABELS) as SkillStatus[]).map((s) => (
              <li key={s} className="flex items-center gap-2">
                <StatusGlyph status={s} />
                <span className="text-muted">{STATUS_LABELS[s]}</span>
              </li>
            ))}
          </ul>
          <div className="flex border border-line" role="group" aria-label="Skills view">
            {(['tree', 'list'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`mono px-4 py-2 text-[0.68rem] uppercase tracking-[0.2em] ${view === v ? 'bg-accent text-white' : 'hover:text-accent'}`}
              >
                {v === 'tree' ? 'Skill tree' : 'Text view'}
              </button>
            ))}
          </div>
        </div>

        {view === 'list' ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ORDER.map((b) => (
              <div key={b} className="bracket p-5">
                <h3 className="flex items-center gap-3 font-display text-2xl">
                  <span className="kanji text-accent" aria-hidden="true">
                    {BRANCHES[b].kanji}
                  </span>
                  {BRANCHES[b].label}
                </h3>
                <ul className="mt-4 space-y-2">
                  {skills
                    .filter((s) => s.branch === b)
                    .map((s) => (
                      <li key={s.name} className="flex items-center justify-between gap-3 border-b border-line pb-2 text-sm last:border-0">
                        <span>{s.name}</span>
                        <span className="mono shrink-0 text-[0.65rem] uppercase tracking-wider text-muted">{STATUS_LABELS[s.status]}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            {/* Desktop radial tree */}
            <div className="relative hidden aspect-square w-full md:block" style={{ perspective: '1400px' }}>
              <div className="absolute inset-0 transition-transform duration-700 [transform-style:preserve-3d] hover:[transform:rotateX(6deg)]">
                <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <circle cx="500" cy="500" r="125" fill="none" stroke="var(--line)" />
                  <circle cx="500" cy="500" r="470" fill="none" stroke="var(--line)" strokeDasharray="2 8" />
                  {roots.map((r) => (
                    <line key={r.branch} x1="500" y1="500" x2={r.x} y2={r.y} stroke="var(--line-strong)" strokeWidth="1.5" />
                  ))}
                  {nodes.map((n) => {
                    const active = selected?.name === n.skill.name
                    return (
                      <line
                        key={n.skill.name}
                        x1={n.parent.x}
                        y1={n.parent.y}
                        x2={n.x}
                        y2={n.y}
                        stroke={active ? 'var(--accent)' : 'var(--line-strong)'}
                        strokeWidth={active ? 2.5 : 1}
                        style={active ? { filter: 'drop-shadow(0 0 6px var(--glow))' } : undefined}
                      />
                    )
                  })}
                </svg>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-fg">
                  <Monogram size={84} title="Core" />
                </div>
                {roots.map((r) => (
                  <div
                    key={r.branch}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center"
                    style={{ left: `${r.x / 10}%`, top: `${r.y / 10}%` }}
                  >
                    <span className="kanji grid h-12 w-12 place-items-center border border-accent bg-panel text-xl text-accent" style={{ background: 'var(--panel-solid)' }}>
                      {BRANCHES[r.branch].kanji}
                    </span>
                  </div>
                ))}
                {nodes.map((n) => {
                  const active = selected?.name === n.skill.name
                  return (
                    <button
                      key={n.skill.name}
                      type="button"
                      onClick={() => setSelected(n.skill)}
                      aria-pressed={active}
                      aria-label={`${n.skill.name} — ${STATUS_LABELS[n.skill.status]}`}
                      className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                      style={{ left: `${n.x / 10}%`, top: `${n.y / 10}%` }}
                    >
                      <span className={`grid h-7 w-7 place-items-center transition-transform group-hover:scale-125 ${active ? 'scale-125' : ''}`}>
                        <StatusGlyph status={n.skill.status} size={active ? 24 : 18} />
                      </span>
                      <span
                        className={`mono whitespace-nowrap px-1 text-[0.6rem] uppercase tracking-wider lg:text-[0.64rem] ${active ? 'text-accent' : 'text-muted group-hover:text-fg'}`}
                        style={{ background: 'color-mix(in srgb, var(--bg) 70%, transparent)' }}
                      >
                        {short(n.skill.name)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Mobile branch tree */}
            <div className="min-w-0 md:hidden">
              <div className="-mx-1 flex gap-1 overflow-x-auto pb-2" role="tablist" aria-label="Skill branches">
                {ORDER.map((b) => (
                  <button
                    key={b}
                    role="tab"
                    type="button"
                    aria-selected={mobileBranch === b}
                    onClick={() => setMobileBranch(b)}
                    className={`mono shrink-0 border px-3 py-2 text-[0.62rem] uppercase tracking-wider ${mobileBranch === b ? 'border-accent bg-accent text-white' : 'border-line'}`}
                  >
                    {BRANCHES[b].code} · {BRANCHES[b].label.split(' ')[0]}
                  </button>
                ))}
              </div>
              <ol className="relative mt-4 border-l border-line pl-6" role="tabpanel">
                {skills
                  .filter((s) => s.branch === mobileBranch)
                  .map((s) => (
                    <li key={s.name} className="relative mb-2">
                      <span className="absolute -left-[31px] top-3 h-px w-5 bg-line" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => setSelected(s)}
                        aria-pressed={selected?.name === s.name}
                        className={`flex w-full items-center gap-3 border px-3 py-3 text-left ${selected?.name === s.name ? 'border-accent' : 'border-line'}`}
                      >
                        <StatusGlyph status={s.status} />
                        <span className="flex-1">{s.name}</span>
                        <span className="mono text-[0.6rem] uppercase text-muted">{STATUS_LABELS[s.status]}</span>
                      </button>
                    </li>
                  ))}
              </ol>
            </div>

            {/* Node detail */}
            <aside className="bracket scanlines self-start p-6 lg:sticky lg:top-24" aria-live="polite" aria-label="Selected skill">
              {selected ? (
                <>
                  <p className="mono text-[0.62rem] uppercase tracking-[0.3em] text-accent">
                    Branch {BRANCHES[selected.branch].code} · {BRANCHES[selected.branch].label}
                  </p>
                  <h3 className="mt-3 font-display text-4xl">{selected.name}</h3>
                  <p className="mt-3 flex items-center gap-2">
                    <StatusGlyph status={selected.status} />
                    <span className="mono text-xs uppercase tracking-[0.2em]">{STATUS_LABELS[selected.status]}</span>
                  </p>
                  {selected.description && <p className="mt-5 text-muted">{selected.description}</p>}
                  {selected.applications && (
                    <div className="mt-5">
                      <h4 className="mono text-[0.62rem] uppercase tracking-[0.25em] text-muted">Practical applications</h4>
                      <p className="mt-1">{selected.applications}</p>
                    </div>
                  )}
                  {selected.learning_objectives && (
                    <div className="mt-5">
                      <h4 className="mono text-[0.62rem] uppercase tracking-[0.25em] text-muted">Learning objectives</h4>
                      <p className="mt-1">{selected.learning_objectives}</p>
                    </div>
                  )}
                  {relatedOf(selected).length > 0 && (
                    <div className="mt-5">
                      <h4 className="mono text-[0.62rem] uppercase tracking-[0.25em] text-muted">Related missions</h4>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {relatedOf(selected).map((p) => (
                          <li key={p.slug}>
                            <a href={`/projects`} onClick={(e) => (e.preventDefault(), go('missions'))} className="chip !text-fg hover:!border-accent">
                              {String(p.mission_number).padStart(2, '0')} · {p.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted">Select a node to inspect it.</p>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}
