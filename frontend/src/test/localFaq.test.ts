import { describe, expect, it } from 'vitest'
import { localAnswer } from '@/components/assistant/localFaq'
import { fallbackContent } from '@/config/content'

describe('offline RONIN FAQ', () => {
  it('answers from confirmed project data', () => {
    const a = localAnswer('Tell me about AIChat', fallbackContent)
    expect(a).toContain('AIChat')
    expect(a).toContain('https://github.com/aryanbindal89/AIChat')
  })

  it('does not invent links for projects without a confirmed repository', () => {
    const a = localAnswer('what is CareLoop?', fallbackContent)
    expect(a).toContain('CareLoop')
    expect(a).not.toContain('github.com')
  })

  it('gives only the published contact details', () => {
    const a = localAnswer('how can I contact him', fallbackContent)
    expect(a).toContain('aryan.agr90452@gmail.com')
    expect(a).toContain('+91 90452 41620')
    expect(a).toContain('linkedin.com/in/aryan-agrawal-2026-cse')
  })

  it('reports learning status honestly', () => {
    expect(localAnswer('what skills does he have', fallbackContent)).toMatch(/Currently learning: .*Machine Learning/)
  })
})
