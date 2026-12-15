import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { gsap } from 'gsap'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import './styles/index.css'

// Cinematic sequences (intro, theme transitions, nav wipes) must finish on time even
// when frames are slow; GSAP's default lag smoothing would stretch them to many seconds.
gsap.ticker.lagSmoothing(0)

// A tab left open across a redeploy asks for chunk files that no longer exist:
// reload once to pick up the new build instead of failing.
window.addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('btc-chunk-reload')) return
  sessionStorage.setItem('btc-chunk-reload', '1')
  event.preventDefault()
  window.location.reload()
})
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('btc-chunk-reload'), 10_000))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary
          fallback={
            <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: '2rem', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>Aryan Agrawal — Portfolio</h1>
                <p style={{ opacity: 0.75, marginTop: '0.75rem' }}>Something went wrong while loading the interactive site.</p>
                <p style={{ marginTop: '1.25rem' }}>
                  <button type="button" onClick={() => window.location.reload()} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
                    Reload
                  </button>{' '}
                  <a href="https://github.com/aryanbindal89" style={{ marginLeft: '0.75rem' }}>
                    GitHub
                  </a>
                </p>
              </div>
            </main>
          }
        >
          <App />
        </ErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
