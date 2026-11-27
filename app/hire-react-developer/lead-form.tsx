'use client';
import { useState, type FormEvent } from 'react';

const HIRING_MODELS = [
  'Help me choose',
  '$20/hr — focused fixes and production issues',
  'Fixed quote — complete project, agreed upfront',
  'Dedicated developer — ongoing retainer',
  'Not sure yet — describe the work below',
];

export function LeadForm({ id = 'lp-form' }: { id?: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    const f = new FormData(e.currentTarget);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'),
          email: f.get('email'),
          service: f.get('service'),
          description: f.get('description'),
        }),
      });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="lp-form-success" role="status">
        <span className="lp-success-icon" aria-hidden="true">✓</span>
        <strong>Brief received.</strong>
        <p>We&rsquo;ll review your brief and get back to you within 24 hours.</p>
        <button className="button lp-form-btn" onClick={() => setState('idle')}>Send another brief</button>
      </div>
    );
  }

  return (
    <form id={id} className="lp-form" onSubmit={handleSubmit} noValidate>
      <div className="lp-form-row">
        <label className="lp-label">
          Full name <span aria-hidden="true">*</span>
          <input name="name" required autoComplete="name" placeholder="Alex Morgan" maxLength={100} disabled={state === 'loading'} />
        </label>
        <label className="lp-label">
          Work email <span aria-hidden="true">*</span>
          <input name="email" type="email" required autoComplete="email" placeholder="alex@company.com" maxLength={200} disabled={state === 'loading'} />
        </label>
      </div>
      <label className="lp-label">
        Hiring model
        <select name="service" disabled={state === 'loading'}>
          {HIRING_MODELS.map(s => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="lp-label">
        Project description <span aria-hidden="true">*</span>
        <textarea name="description" required minLength={20} maxLength={2000}
          placeholder="What are you building, who is it for, and what would make it a success?" rows={4} disabled={state === 'loading'} />
      </label>
      {state === 'error' && (
        <p className="lp-form-error" role="alert">Something went wrong — please try again or email us directly at info@developerzhub.com.</p>
      )}
      <button type="submit" className="button lp-form-btn" disabled={state === 'loading'}>
        {state === 'loading' ? 'Sending…' : 'Send hiring brief ↗'}
      </button>
      <p className="lp-form-note">We review every brief personally and reply within 24 hours.</p>
    </form>
  );
}
