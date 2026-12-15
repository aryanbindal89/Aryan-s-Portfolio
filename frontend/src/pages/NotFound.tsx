import { Link } from 'react-router-dom'
import { Monogram } from '@/components/brand/Monogram'

export default function NotFound() {
  return (
    <main id="main" className="relative z-10 grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <Monogram size={90} />
        <p className="hud-label mt-8 justify-center">ERROR 404 // PATH NOT FOUND</p>
        <h1 className="ink-title mt-4">This path leads nowhere.</h1>
        <p className="mt-4 text-muted">道 — every path is a choice. This one hasn&rsquo;t been built yet.</p>
        <Link to="/" className="btn btn-primary mt-8">
          Return to the gate
        </Link>
      </div>
    </main>
  )
}
