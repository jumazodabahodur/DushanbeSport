'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useLanguage } from '@/context/LanguageContext'

function ContactCard({
  icon,
  label,
  value,
  desc,
  href,
}: {
  icon: React.ReactNode
  label: string
  value: string
  desc: string
  href?: string
}) {
  const inner = (
    <div className="flex items-start gap-4 p-5 rounded-xl border border-surface-border bg-surface hover:border-zinc-600 transition-all group overflow-hidden">
      <div className="h-12 w-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0 group-hover:bg-accent/20 transition-colors">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-sm font-bold text-zinc-50 leading-snug break-all">{value}</p>
        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{desc}</p>
      </div>
      {href && (
        <svg className="h-4 w-4 text-zinc-600 group-hover:text-accent transition-colors shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      )}
    </div>
  )

  return href ? <a href={href} target="_blank" rel="noopener noreferrer">{inner}</a> : <div>{inner}</div>
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`border border-surface-border rounded-xl overflow-hidden transition-colors ${open ? 'border-accent/30' : 'hover:border-zinc-600'}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
      >
        <span className="text-sm font-semibold text-zinc-100">{question}</span>
        <svg
          className={`h-4 w-4 text-zinc-500 shrink-0 transition-transform duration-200 ${open ? 'rotate-45 text-accent' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-5">
          <p className="text-sm text-zinc-400 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  )
}

export default function SupportPage() {
  const { t } = useLanguage()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    await new Promise(r => setTimeout(r, 1200))
    setSent(true)
    setSending(false)
    setForm({ name: '', email: '', subject: '', message: '' })
    setTimeout(() => setSent(false), 5000)
  }

  const faqs = [
    { q: t('support.faq1q'), a: t('support.faq1a') },
    { q: t('support.faq2q'), a: t('support.faq2a') },
    { q: t('support.faq3q'), a: t('support.faq3a') },
    { q: t('support.faq4q'), a: t('support.faq4a') },
    { q: t('support.faq5q'), a: t('support.faq5a') },
    { q: t('support.faq6q'), a: t('support.faq6a') },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <div className="relative border-b border-surface-border bg-surface/30 py-16 px-6 sm:px-8 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(34,197,94,0.06),transparent)]" />
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              DushanbeSports
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-zinc-50 tracking-tight mb-4">
              {t('support.title')}
            </h1>
            <p className="text-zinc-400 text-base max-w-xl mx-auto">
              {t('support.subtitle')}
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 sm:px-8 py-16 space-y-16">

          {/* Contact cards */}
          <section>
            <h2 className="text-xl font-bold text-zinc-50 mb-6">{t('support.contactTitle')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ContactCard
                href="https://t.me/DushanbeSports"
                label={t('support.telegram')}
                value="@DushanbeSports"
                desc={t('support.telegramDesc')}
                icon={
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                }
              />
              <ContactCard
                href="mailto:support@dushanbeSports.tj"
                label={t('support.email')}
                value="support@dushanbeSports.tj"
                desc={t('support.emailDesc')}
                icon={
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                }
              />
              <ContactCard
                href="tel:+992000000000"
                label={t('support.phone')}
                value="+992 000 00 00 00"
                desc={t('support.phoneDesc')}
                icon={
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                }
              />
              <ContactCard
                label={t('support.hours')}
                value={t('support.hoursValue').split('\n')[0]}
                desc={t('support.hoursValue').split('\n')[1] ?? ''}
                icon={
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />
            </div>
          </section>

          {/* Two-column: FAQ + Form */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* FAQ */}
            <section>
              <h2 className="text-xl font-bold text-zinc-50 mb-6">{t('support.faqTitle')}</h2>
              <div className="space-y-3">
                {faqs.map((faq, i) => (
                  <FaqItem key={i} question={faq.q} answer={faq.a} />
                ))}
              </div>
            </section>

            {/* Contact form */}
            <section>
              <h2 className="text-xl font-bold text-zinc-50 mb-6">{t('support.formTitle')}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                      {t('support.formName')}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t('support.formNamePH')}
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full h-10 rounded-lg border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                      {t('support.formEmail')}
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full h-10 rounded-lg border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    {t('support.formSubject')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('support.formSubjectPH')}
                    value={form.subject}
                    onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                    className="w-full h-10 rounded-lg border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    {t('support.formMessage')}
                  </label>
                  <textarea
                    required
                    rows={6}
                    placeholder={t('support.formMsgPH')}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className="w-full rounded-lg border border-surface-border bg-black/40 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 transition-colors resize-none"
                  />
                </div>

                {sent && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3">
                    <svg className="h-4 w-4 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className="text-xs text-accent font-medium">{t('support.formSent')}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending || sent}
                  className="w-full h-11 rounded-lg bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {sending ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      {t('support.formSending')}
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      {t('support.formSend')}
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>

          {/* Quick links */}
          <section className="rounded-2xl border border-surface-border bg-surface/30 p-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-bold text-zinc-50 mb-1">
                  {t('nav.venues')}
                </h3>
                <p className="text-sm text-zinc-500">{t('venues.pageSubtitle')}</p>
              </div>
              <div className="flex gap-3 shrink-0">
                <Link
                  href="/venues"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-black hover:bg-accent-hover transition-colors cursor-pointer"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {t('buttons.browseVenues')}
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-border bg-zinc-900 px-5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  {t('nav.dashboard')}
                </Link>
              </div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  )
}
