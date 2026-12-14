'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '@/components/ui/Icon';

type FieldErr = 'required' | 'invalidEmail' | 'tooShort' | 'tooLong';
interface Labels {
  name: string; email: string; organisation: string; subject: string; message: string; consent: string; submit: string; sending: string;
  success: string; error: string; rateLimited: string; required: string; invalidEmail: string; tooShort: string; tooLong: string; privacy: string;
}

export function ContactForm({ labels, locale }: { labels: Labels; locale: 'fr' | 'ar' }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error' | 'rate'>('idle');
  const [errors, setErrors] = useState<Record<string, FieldErr>>({});
  const ts = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { ts.current = Date.now(); }, []);

  function validate(fd: FormData) {
    const e: Record<string, FieldErr> = {};
    const v = (k: string) => String(fd.get(k) ?? '').trim();
    if (v('name').length < 2) e.name = v('name') ? 'tooShort' : 'required';
    if (!v('email')) e.email = 'required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) e.email = 'invalidEmail';
    if (v('subject').length < 3) e.subject = v('subject') ? 'tooShort' : 'required';
    if (v('message').length < 20) e.message = v('message') ? 'tooShort' : 'required';
    if (v('message').length > 5000) e.message = 'tooLong';
    if (!fd.get('consent')) e.consent = 'required';
    return e;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).length) {
      setStatus('error');
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'), email: fd.get('email'), organisation: fd.get('organisation') ?? '', subject: fd.get('subject'),
          message: fd.get('message'), consent: fd.get('consent') === 'on', website: fd.get('website') ?? '', ts: ts.current, locale,
        }),
      });
      if (res.status === 429) return setStatus('rate');
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        setStatus('success');
        formRef.current?.reset();
        return;
      }
      if (body.fields) setErrors(body.fields);
      setStatus('error');
    } catch {
      setStatus('error');
    }
  }

  const field = 'peer w-full border-0 border-b border-line bg-transparent px-0 pb-3 pt-7 text-[1.05rem] text-ink transition-colors focus:border-navy-950 focus:outline-none focus:ring-0 aria-[invalid=true]:border-td-red';
  const label = 'ui pointer-events-none absolute start-0 top-0 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-muted rtl:tracking-normal';
  const err = (k: string) => errors[k] && <p id={`${k}-err`} className="ui mt-2 text-[0.8rem] font-semibold text-td-red">{labels[errors[k]]}</p>;
  const a = (k: string) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8 md:grid-cols-2" aria-busy={status === 'sending'}>
      <div className="relative">
        <label htmlFor="name" className={label}>{labels.name} *</label>
        <input id="name" name="name" autoComplete="name" required maxLength={120} className={field} {...a('name')} />
        {err('name')}
      </div>
      <div className="relative">
        <label htmlFor="email" className={label}>{labels.email} *</label>
        <input id="email" name="email" type="email" autoComplete="email" dir="ltr" required maxLength={160} className={`${field} rtl:text-right`} {...a('email')} />
        {err('email')}
      </div>
      <div className="relative">
        <label htmlFor="organisation" className={label}>{labels.organisation}</label>
        <input id="organisation" name="organisation" autoComplete="organization" maxLength={160} className={field} />
      </div>
      <div className="relative">
        <label htmlFor="subject" className={label}>{labels.subject} *</label>
        <input id="subject" name="subject" required maxLength={160} className={field} {...a('subject')} />
        {err('subject')}
      </div>
      <div className="relative md:col-span-2">
        <label htmlFor="message" className={label}>{labels.message} *</label>
        <textarea id="message" name="message" rows={7} required maxLength={5000} className={`${field} resize-y`} {...a('message')} />
        {err('message')}
      </div>
      {/* Champ piège pour les robots — masqué aux utilisateurs et aux technologies d'assistance */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Site web</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-4 text-[0.92rem] leading-relaxed text-muted">
          <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-navy-950" {...a('consent')} />
          <span>{labels.consent} <Link href={`/${locale}/confidentialite`} className="text-navy-800 underline decoration-gold-500 underline-offset-4">{labels.privacy}</Link></span>
        </label>
        {err('consent')}
      </div>
      <div className="flex flex-col gap-5 md:col-span-2 md:flex-row md:items-center">
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? (
            <><span className="size-4 animate-spin rounded-full border-2 border-ivory/30 border-t-gold-500" aria-hidden />{labels.sending}</>
          ) : (
            <>{labels.submit}<Icon name="arrow" className="btn-arrow size-4" /></>
          )}
        </button>
        <div role="status" aria-live="polite" className="min-h-6">
          <AnimatePresence mode="wait">
            {status === 'success' && <motion.p key="s" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="ui flex items-center gap-2 font-semibold text-td-green"><span className="h-px w-6 bg-td-green" />{labels.success}</motion.p>}
            {status === 'error' && <motion.p key="e" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="ui font-semibold text-td-red">{labels.error}</motion.p>}
            {status === 'rate' && <motion.p key="r" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="ui font-semibold text-td-red">{labels.rateLimited}</motion.p>}
          </AnimatePresence>
        </div>
      </div>
    </form>
  );
}
