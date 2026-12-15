import { fallbackContent } from '@/config/content'
import type { PortfolioBundle } from '@/types/portfolio'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export const apiUrl = (path: string) => `${API_BASE}/api/v1${path}`

export class ApiError extends Error {
  status: number
  fields: Record<string, string[]>
  constructor(status: number, message: string, fields: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 8000): Promise<T> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(apiUrl(path), {
      ...init,
      signal: ctrl.signal,
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
      credentials: 'omit',
    })
    if (res.status === 204) return undefined as T
    let data: Record<string, unknown> | null = null
    try {
      data = await res.json()
    } catch (err) {
      // an aborted or malformed body is a failure, never an empty success
      if (res.ok) throw err
      data = {}
    }
    if (!res.ok) {
      const detail = typeof data?.detail === 'string' ? (data.detail as string) : res.status === 429 ? 'Too many requests. Please wait a little.' : 'Request failed.'
      const fields: Record<string, string[]> = {}
      if (data && typeof data === 'object') {
        for (const [k, v] of Object.entries(data)) if (Array.isArray(v)) fields[k] = v.map(String)
      }
      throw new ApiError(res.status, detail, fields)
    }
    return data as T
  } finally {
    window.clearTimeout(timer)
  }
}

/** Fetch published content; fall back to bundled confirmed content when the API is unreachable. */
export async function fetchPortfolio(): Promise<PortfolioBundle & { source: 'api' | 'fallback' }> {
  try {
    const data = await request<PortfolioBundle>('/portfolio/', undefined, 10000)
    if (!data || typeof data !== 'object' || !data.settings || !Array.isArray(data.projects)) throw new Error('Malformed portfolio payload')
    return { ...data, source: 'api' }
  } catch {
    return { ...fallbackContent, source: 'fallback' }
  }
}

export interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
  website?: string
}

export const sendContact = (payload: ContactPayload) =>
  request<{ detail: string }>('/contact/', { method: 'POST', body: JSON.stringify(payload) })

export const askAssistant = (message: string) =>
  request<{ answer: string; source: string }>('/assistant/', { method: 'POST', body: JSON.stringify({ message }) }, 20000)

export function trackEvent(name: string) {
  request('/analytics/event/', { method: 'POST', body: JSON.stringify({ name }) }, 3000).catch(() => undefined)
}
