'use client';

import type { FormEvent } from 'react';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { LEGAL } from '@/lib/site';
import { TURNSTILE_ENABLED, Turnstile } from '@/components/turnstile';

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const onCaptcha = useCallback((token: string) => setCaptcha(token), []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === 'signup' && !agreed) { setError('Please agree to the Terms & Conditions and Privacy Policy to create an account.'); return; }
    if (TURNSTILE_ENABLED && !captcha) { setError('Please complete the security check below.'); return; }
    setBusy(true); setMessage(''); setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({
          email, password,
          options: { captchaToken: captcha || undefined, data: { full_name: fullName, accepted_terms_at: new Date().toISOString(), terms_version: LEGAL.version, marketing_opt_in: marketing, marketing_opt_in_at: marketing ? new Date().toISOString() : null }, emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/account` },
        });
        if (authError) throw authError;
        if (!data.session) {
          setMessage('Account created. Check your email to confirm your account, then sign in.');
          setMode('login');
          return;
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: captcha || undefined } });
        if (authError) throw authError;
      }
      setMessage('You are signed in. Your saved items have been synced.');
      router.refresh();
      router.push('/account');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to complete sign in.');
    } finally { setBusy(false); setCaptcha(''); setCaptchaReset((value) => value + 1); }
  }

  return (
    <div className="auth-card">
      <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }} type="button">Sign in</button><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }} type="button">Create account</button></div>
      <form className="stack-form" onSubmit={submit}>
        {mode === 'signup' && <label>Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required autoComplete="name" /></label>}
        <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={mode === 'signup' ? 10 : 1} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
        {mode === 'signup' && <label className="consent-row"><input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} required /><span>I agree to the <Link href="/terms" target="_blank">Terms &amp; Conditions</Link> and <Link href="/privacy" target="_blank">Privacy Policy</Link>.</span></label>}
        {mode === 'signup' && <small className="field-hint">Use at least 10 characters. A mix of letters, numbers and symbols is best.</small>}
        {mode === 'signup' && <label className="consent-row"><input type="checkbox" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} /><span>Send me news, new arrivals and offers by email and WhatsApp or SMS (optional).</span></label>}
        <Turnstile onToken={onCaptcha} resetKey={captchaReset} />
        {error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}
        <button className="button button-dark button-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create my account'}</button>
      </form>
      <p className="auth-footnote">Your account saves your wishlist across devices and keeps your orders together. By signing in you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
    </div>
  );
}
