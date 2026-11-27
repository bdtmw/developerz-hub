'use client';
import { useState, useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';

type Answers = {
  what: string;
  who: string;
  core: string;
  timing: string;
  name: string;
  email: string;
  productType: 'mvp' | 'full' | '';
};

const TIMING_OPTIONS = [
  'Just exploring',
  'Within a month',
  '1–3 months',
  'I have a specific deadline',
];

const TOTAL_STEPS = 7;

export default function MvpQualifyForm() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    what: '', who: '', core: '', timing: '', name: '', email: '', productType: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  useEffect(() => {
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 80);
  }, [step]);

  function set(key: keyof Answers, val: string) {
    setAnswers(prev => ({ ...prev, [key]: val }));
  }

  function canAdvance() {
    switch (step) {
      case 0: return answers.what.trim().length >= 15;
      case 1: return answers.who.trim().length >= 3;
      case 2: return answers.core.trim().length >= 10;
      case 3: return answers.timing !== '';
      case 4: return answers.name.trim().length >= 2;
      case 5: return answers.email.includes('@') && answers.email.includes('.');
      case 6: return answers.productType !== '';
      default: return false;
    }
  }

  function next(e?: FormEvent) {
    e?.preventDefault();
    if (!canAdvance()) return;
    if (step < TOTAL_STEPS - 1) { setStep(s => s + 1); return; }
    submit();
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && step !== 0 && step !== 2) {
      e.preventDefault();
      if (canAdvance()) next();
    }
  }

  async function submit() {
    setSending(true);
    const typeLabel = answers.productType === 'mvp'
      ? 'MVP (9-day, fixed scope, from $999)'
      : 'Full product (custom scope, quote on request)';
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: answers.name,
          email: answers.email,
          service: typeLabel,
          description: `What: ${answers.what}\n\nWho: ${answers.who}\n\nCore feature: ${answers.core}\n\nTimeline: ${answers.timing}`,
        }),
      });
    } catch { /* silent — still show success */ }
    setSending(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mvp-qf-done" role="status">
        <span className="mvp-qf-done-icon" aria-hidden="true">✓</span>
        <p className="mvp-qf-done-title">Brief received.</p>
        <p className="mvp-qf-done-sub">
          We&rsquo;ll review it and get back to you within 24 hours.
        </p>
      </div>
    );
  }

  const progress = ((step) / TOTAL_STEPS) * 100;

  return (
    <form className="mvp-qualify-form" onSubmit={next} noValidate>

      {/* Progress bar */}
      <div className="mvp-qf-progress" role="progressbar" aria-valuenow={step} aria-valuemax={TOTAL_STEPS}>
        <div className="mvp-qf-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Step counter */}
      <p className="mvp-qf-step-label">{step + 1} / {TOTAL_STEPS}</p>

      {/* ── Step 0: What are you building ── */}
      {step === 0 && (
        <div className="mvp-qf-field">
          <label className="mvp-qf-question" htmlFor="qf-what">
            What are you building?
          </label>
          <textarea
            id="qf-what"
            className="mvp-qf-textarea"
            rows={3}
            value={answers.what}
            onChange={e => set('what', e.target.value)}
            placeholder="Describe the product — what it is and what problem it solves."
            minLength={15}
            maxLength={800}
            ref={el => { inputRef.current = el; }}
          />
        </div>
      )}

      {/* ── Step 1: Who is it for ── */}
      {step === 1 && (
        <div className="mvp-qf-field">
          <label className="mvp-qf-question" htmlFor="qf-who">
            Who is it for?
          </label>
          <input
            id="qf-who"
            className="mvp-qf-input"
            type="text"
            value={answers.who}
            onChange={e => set('who', e.target.value)}
            onKeyDown={handleKey}
            placeholder="e.g. small business owners, freelancers, HR teams…"
            maxLength={200}
            ref={el => { inputRef.current = el; }}
          />
        </div>
      )}

      {/* ── Step 2: Core feature ── */}
      {step === 2 && (
        <div className="mvp-qf-field">
          <label className="mvp-qf-question" htmlFor="qf-core">
            What must it do on day one?
          </label>
          <textarea
            id="qf-core"
            className="mvp-qf-textarea"
            rows={3}
            value={answers.core}
            onChange={e => set('core', e.target.value)}
            placeholder="The single most important action a user needs to complete."
            minLength={10}
            maxLength={800}
            ref={el => { inputRef.current = el; }}
          />
        </div>
      )}

      {/* ── Step 3: Timeline ── */}
      {step === 3 && (
        <div className="mvp-qf-field">
          <p className="mvp-qf-question">When do you need to launch?</p>
          <div className="mvp-qf-options" role="radiogroup">
            {TIMING_OPTIONS.map(opt => (
              <label key={opt} className={`mvp-qf-option ${answers.timing === opt ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="timing"
                  value={opt}
                  checked={answers.timing === opt}
                  onChange={() => { set('timing', opt); }}
                  className="mvp-qf-radio"
                />
                <span className="mvp-qf-option-text">{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ── Step 4: Name ── */}
      {step === 4 && (
        <div className="mvp-qf-field">
          <label className="mvp-qf-question" htmlFor="qf-name">
            Your name
          </label>
          <input
            id="qf-name"
            className="mvp-qf-input"
            type="text"
            value={answers.name}
            onChange={e => set('name', e.target.value)}
            onKeyDown={handleKey}
            placeholder="Alex Morgan"
            maxLength={100}
            autoComplete="name"
            ref={el => { inputRef.current = el; }}
          />
        </div>
      )}

      {/* ── Step 5: Email ── */}
      {step === 5 && (
        <div className="mvp-qf-field">
          <label className="mvp-qf-question" htmlFor="qf-email">
            Your email address
          </label>
          <input
            id="qf-email"
            className="mvp-qf-input"
            type="email"
            value={answers.email}
            onChange={e => set('email', e.target.value)}
            onKeyDown={handleKey}
            placeholder="alex@company.com"
            maxLength={200}
            autoComplete="email"
            ref={el => { inputRef.current = el; }}
          />
        </div>
      )}

      {/* ── Step 6: MVP or full product ── */}
      {step === 6 && (
        <div className="mvp-qf-field">
          <p className="mvp-qf-question">MVP or full product?</p>
          <p className="mvp-qf-sub">We scope both — pick the one that fits where you are.</p>
          <div className="mvp-qf-options mvp-qf-product-options" role="radiogroup">
            <label className={`mvp-qf-option mvp-qf-product-opt ${answers.productType === 'mvp' ? 'selected' : ''}`}>
              <input type="radio" name="product_type" value="mvp" checked={answers.productType === 'mvp'} onChange={() => set('productType', 'mvp')} className="mvp-qf-radio" />
              <div className="mvp-qf-option-inner">
                <div className="mvp-qf-option-top">
                  <span className="mvp-qf-option-title">MVP</span>
                  <span className="mvp-qf-option-badge">From $999</span>
                </div>
                <p className="mvp-qf-option-desc">One core flow. Ships in 9 days. Fixed scope and fixed price.</p>
              </div>
            </label>
            <label className={`mvp-qf-option mvp-qf-product-opt ${answers.productType === 'full' ? 'selected' : ''}`}>
              <input type="radio" name="product_type" value="full" checked={answers.productType === 'full'} onChange={() => set('productType', 'full')} className="mvp-qf-radio" />
              <div className="mvp-qf-option-inner">
                <div className="mvp-qf-option-top">
                  <span className="mvp-qf-option-title">Full product</span>
                  <span className="mvp-qf-option-badge outline">Quote on request</span>
                </div>
                <p className="mvp-qf-option-desc">Multi-phase build, custom scope. Fixed price per phase.</p>
              </div>
            </label>
          </div>
        </div>
      )}

      {/* Nav row */}
      <div className="mvp-qf-nav">
        {step > 0 && (
          <button type="button" className="mvp-qf-back" onClick={() => setStep(s => s - 1)}>
            ← Back
          </button>
        )}
        <button
          type="submit"
          className="button mvp-qf-submit"
          disabled={!canAdvance() || sending}
        >
          {sending ? 'Sending…' : step === TOTAL_STEPS - 1 ? 'Get my free quote ↗' : 'Continue →'}
        </button>
      </div>

      <p className="mvp-qf-note">Free scope call · Response within 24 h</p>
    </form>
  );
}
