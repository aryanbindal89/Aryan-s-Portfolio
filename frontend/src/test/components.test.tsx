import { describe, expect, it, vi, afterEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SkillTree } from '@/components/sections/SkillTree'
import { Communication } from '@/components/sections/Communication'
import { fallbackContent } from '@/config/content'

afterEach(() => vi.restoreAllMocks())

describe('SkillTree', () => {
  it('offers an accessible text view grouped with statuses and no percentages', async () => {
    render(<SkillTree skills={fallbackContent.skills} projects={fallbackContent.projects} />)
    await userEvent.click(screen.getByRole('button', { name: 'Text view' }))
    expect(screen.getByRole('button', { name: 'Text view' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByText('Django').length).toBeGreaterThan(0)
    expect(document.body.textContent).not.toMatch(/\d+\s?%/)
  })
})

const formOn = { ...fallbackContent.settings, contact_form_enabled: true }

describe('Communication form', () => {
  it('validates on the client before sending', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<Communication profile={fallbackContent.profile} settings={formOn} />)
    fireEvent.submit(screen.getByRole('button', { name: /send/i }).closest('form')!)
    expect(await screen.findAllByText(/required|at least|valid/i)).not.toHaveLength(0)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('submits valid input to the contact endpoint', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ detail: 'ok' }), { status: 201, headers: { 'Content-Type': 'application/json' } }))
    render(<Communication profile={fallbackContent.profile} settings={formOn} />)
    await userEvent.type(screen.getByLabelText('Name'), 'Test Visitor')
    await userEvent.type(screen.getByLabelText('Email'), 'visitor@example.com')
    await userEvent.type(screen.getByLabelText('Subject'), 'Collaboration')
    await userEvent.type(screen.getByLabelText('Message'), 'Hello Aryan, I would like to talk about a hackathon team.')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled())
    const [url, init] = fetchSpy.mock.calls[0]
    expect(String(url)).toContain('/api/v1/contact/')
    expect(JSON.parse(String((init as RequestInit).body))).toMatchObject({ name: 'Test Visitor', website: '' })
  })
})
