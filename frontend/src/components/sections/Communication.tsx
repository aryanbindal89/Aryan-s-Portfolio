import { useState } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Hanko } from '@/components/brand/Hanko'
import { ApiError, sendContact, trackEvent, type ContactPayload } from '@/services/api'
import type { Profile, SiteSettings } from '@/types/portfolio'

type Status = 'idle' | 'sending' | 'sent' | 'error'
const EMPTY: ContactPayload = { name: '', email: '', subject: '', message: '', website: '' }

function validate(v: ContactPayload) {
  const e: Partial<Record<keyof ContactPayload, string>> = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.subject.trim().length < 3) e.subject = 'Subject should be at least 3 characters.'
  if (v.message.trim().length < 10) e.message = 'Message should be at least 10 characters.'
  if (v.message.length > 5000) e.message = 'Message is too long (5000 characters max).'
  return e
}

const PLATFORM_LABEL: Record<string, string> = { github: 'GitHub', linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram', website: 'Website' }

export function Communication({ profile, settings }: { profile: Profile | null; settings: SiteSettings }) {
  const [values, setValues] = useState<ContactPayload>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof ContactPayload, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [serverMsg, setServerMsg] = useState('')

  const set = (k: keyof ContactPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [k]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`cf-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await sendContact(values)
      setStatus('sent')
      setServerMsg(res.detail)
      setValues(EMPTY)
    } catch (err) {
      setStatus('error')
      if (err instanceof ApiError) {
        const fieldErrs: typeof errors = {}
        for (const [k, v] of Object.entries(err.fields)) if (k in EMPTY) fieldErrs[k as keyof ContactPayload] = v[0]
        setErrors(fieldErrs)
        setServerMsg(err.fields.non_field_errors?.[0] ?? err.message)
      } else {
        setServerMsg('The message could not be sent — the server may be offline. Please try again later or reach out on GitHub.')
      }
    }
  }

  const links = profile?.social_links ?? []
  const phone = profile?.public_phone?.trim()
  const cards = [
    profile?.public_email && { label: 'Email', kanji: '文', value: profile.public_email, href: `mailto:${profile.public_email}`, external: false },
    phone && { label: 'Phone', kanji: '話', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}`, external: false },
    ...links.map((l) => ({ label: PLATFORM_LABEL[l.platform] ?? l.label, kanji: l.platform === 'linkedin' ? '縁' : l.platform === 'github' ? '碼' : '道', value: l.url.replace(/^https?:\/\/(www\.)?/, '').replace(/^linkedin\.com\//, '').replace(/\/$/, ''), href: l.url, external: true })),
  ].filter(Boolean) as { label: string; kanji: string; value: string; href: string; external: boolean }[]
  const resume = settings.resume_visible ? profile?.resume_url : null

  return (
    <section id="contact" aria-labelledby="contact-title" className="section relative z-10 pb-32">
      <div className="container-x">
        <SectionHeader
          id="contact"
          hud="COMMUNICATION.CHANNEL"
          kanji="縁"
          title={
            <>
              Let&rsquo;s build something <em className="text-accent">worth</em> shipping.
            </>
          }
          intro="Open to internships, collaborations, hackathon teams and conversations about AI, web engineering and security."
        />
        <div className={settings.contact_form_enabled ? 'grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : ''}>
          <div>
            <ul className={`grid grid-cols-1 gap-4 ${settings.contact_form_enabled ? '' : 'md:grid-cols-2'}`}>
              {cards.map((c) => (
                <li key={c.href} className="min-w-0">
                  <a
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer me' } : {})}
                    onClick={() => trackEvent('contact_click')}
                    className="bracket group flex h-full items-center gap-4 p-4 sm:gap-5 sm:p-5 transition-colors hover:border-accent md:p-6"
                  >
                    <span aria-hidden="true" className="kanji grid h-12 w-12 shrink-0 place-items-center border border-line text-xl text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                      {c.kanji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="mono block text-[0.62rem] uppercase tracking-[0.25em] text-muted">{c.label}</span>
                      <span className="block truncate text-lg">{c.value}</span>
                    </span>
                    <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent">
                      {c.external ? '↗' : '→'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {resume && (
              <a href={resume} download onClick={() => trackEvent('resume_download')} className="btn btn-primary mt-4 w-full">
                Download résumé
              </a>
            )}
            <div className="flex items-center gap-4 pt-8">
              <Hanko size={60} />
              <p className="font-display text-xl italic text-muted">Every challenge is another level to unlock.</p>
            </div>
          </div>

          {settings.contact_form_enabled ? (
            <form onSubmit={onSubmit} noValidate className="bracket grid gap-5 p-6 md:p-8" aria-describedby="cf-status">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="field">
                  <label htmlFor="cf-name">Name</label>
                  <input id="cf-name" name="name" autoComplete="name" value={values.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'cf-name-err' : undefined} maxLength={100} />
                  {errors.name && <p id="cf-name-err" className="error">{errors.name}</p>}
                </div>
                <div className="field">
                  <label htmlFor="cf-email">Email</label>
                  <input id="cf-email" name="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'cf-email-err' : undefined} maxLength={254} />
                  {errors.email && <p id="cf-email-err" className="error">{errors.email}</p>}
                </div>
              </div>
              <div className="field">
                <label htmlFor="cf-subject">Subject</label>
                <input id="cf-subject" name="subject" value={values.subject} onChange={set('subject')} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? 'cf-subject-err' : undefined} maxLength={150} />
                {errors.subject && <p id="cf-subject-err" className="error">{errors.subject}</p>}
              </div>
              <div className="field">
                <label htmlFor="cf-message">Message</label>
                <textarea id="cf-message" name="message" rows={6} value={values.message} onChange={set('message')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'cf-message-err' : undefined} maxLength={5000} />
                {errors.message && <p id="cf-message-err" className="error">{errors.message}</p>}
              </div>
              {/* honeypot — hidden from people and assistive tech */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="cf-website">Website</label>
                <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Transmitting…' : 'Send transmission'}
                </button>
                <p id="cf-status" role="status" aria-live="polite" className={`text-sm ${status === 'error' ? 'text-accent' : 'text-muted'}`}>
                  {status === 'sent' && `✓ ${serverMsg}`}
                  {status === 'error' && serverMsg}
                </p>
              </div>
            </form>
          ) : null}
        </div>
      </div>
    </section>
  )
}
