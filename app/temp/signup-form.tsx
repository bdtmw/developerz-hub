'use client';
import { useState, type FormEvent } from 'react';

export function SignupForm() {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    const email = (new FormData(e.currentTarget)).get('email') as string;
    try {
      const res = await fetch('/api/signups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="ph-signup-success" role="status">
        <span className="ph-signup-tick" aria-hidden="true">✓</span>
        <span>You&rsquo;re in. We&rsquo;ll reach out before we go live.</span>
      </div>
    );
  }

  return (
    <form className="ph-signup-form" onSubmit={handleSubmit} noValidate>
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="your@email.com"
        className="ph-signup-input"
        maxLength={200}
        disabled={state === 'loading'}
      />
      <button type="submit" className="button ph-signup-btn" disabled={state === 'loading'}>
        {state === 'loading' ? 'Saving…' : 'Claim 50% spot'}
      </button>
      {state === 'error' && <p className="ph-signup-err">Something went wrong — email us directly.</p>}
    </form>
  );
}
