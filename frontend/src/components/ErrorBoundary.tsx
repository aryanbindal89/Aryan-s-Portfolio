import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  /** What to render instead of the failed subtree. A function receives a retry callback. */
  fallback: ReactNode | ((retry: () => void) => ReactNode)
  onError?: (error: Error) => void
  children: ReactNode
}

/**
 * Contains a failure (e.g. a lazy chunk that could not be downloaded, or a WebGL
 * crash) to one part of the page instead of unmounting the whole app.
 */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error)
    if (import.meta.env.DEV) console.warn('[ErrorBoundary]', error, info.componentStack)
  }

  retry = () => this.setState({ failed: false })

  render() {
    if (!this.state.failed) return this.props.children
    const { fallback } = this.props
    return typeof fallback === 'function' ? fallback(this.retry) : fallback
  }
}
