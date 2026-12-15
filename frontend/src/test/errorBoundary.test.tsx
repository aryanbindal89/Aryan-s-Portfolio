import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'

function Bomb({ explode }: { explode: boolean }) {
  if (explode) throw new Error('Failed to fetch dynamically imported module')
  return <p>scene ready</p>
}

describe('ErrorBoundary', () => {
  it('contains a failure, reports it and can retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onError = vi.fn()
    function Harness() {
      const [explode, setExplode] = useState(true)
      return (
        <>
          <button onClick={() => setExplode(false)}>fix</button>
          <ErrorBoundary onError={onError} fallback={(retry) => <button onClick={retry}>retry</button>}>
            <Bomb explode={explode} />
          </ErrorBoundary>
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('button', { name: 'retry' })).toBeInTheDocument()
    expect(onError).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole('button', { name: 'fix' }))
    await userEvent.click(screen.getByRole('button', { name: 'retry' }))
    expect(screen.getByText('scene ready')).toBeInTheDocument()
  })
})
