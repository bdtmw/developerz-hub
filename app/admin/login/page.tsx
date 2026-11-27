'use client';
import { useState, type FormEvent } from 'react';
import '../admin.css';

export default function AdminLogin() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const password = (new FormData(e.currentTarget)).get('password') as string;

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      window.location.href = '/admin';
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? 'Something went wrong');
      setLoading(false);
    }
  }

  return (
    <main className="adm-login-wrap">
      <div className="adm-login-card">
        <p className="adm-brand">Developerz Hub</p>
        <h1 className="adm-login-title">Admin</h1>
        <form onSubmit={handleSubmit} className="adm-login-form">
          <label className="adm-label">
            Password
            <input
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              className="adm-input"
              placeholder="••••••••"
            />
          </label>
          {error && <p className="adm-error" role="alert">{error}</p>}
          <button type="submit" className="adm-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
