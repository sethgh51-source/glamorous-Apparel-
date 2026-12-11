'use client';

import type { FormEvent } from 'react';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { BRAND, BUSINESS_ID } from '@/lib/site';
import { TURNSTILE_ENABLED, Turnstile } from '@/components/turnstile';

type Step = 'password' | 'enrol' | 'verify';

export function AdminLogin() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [factorId, setFactorId] = useState('');
  const [qr, setQr] = useState('');
  const [secret, setSecret] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const onCaptcha = useCallback((token: string) => setCaptcha(token), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function finish() { router.push('/admin'); router.refresh(); }

  async function startOver() {
    try { await createSupabaseBrowserClient().auth.signOut(); } catch { /* nothing to sign out */ }
    setStep('password'); setCode(''); setPassword(''); setError(''); setFactorId(''); setQr(''); setSecret('');
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    if (TURNSTILE_ENABLED && !captcha) { setError('Please complete the security check below.'); return; }
    setBusy(true); setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: captcha || undefined } });
      if (signInError) throw signInError;
      const { data: membership, error: membershipError } = await supabase.from('admin_memberships').select('user_id').eq('tenant_id', BUSINESS_ID).maybeSingle();
      if (membershipError || !membership) { await supabase.auth.signOut(); throw new Error(`This account does not have ${BRAND.name} administrator access.`); }

      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel === 'aal2') { await finish(); return; }

      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (factorsError) throw factorsError;
      const verified = factors?.totp?.[0];
      if (verified) { setFactorId(verified.id); setStep('verify'); return; }

      // First sign-in: remove any half-finished setup, then start a new authenticator enrolment.
      for (const factor of factors?.all ?? []) {
        if (factor.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
      const { data: enrolment, error: enrolError } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Admin ${new Date().toISOString().slice(0, 10)}` });
      if (enrolError) throw enrolError;
      setFactorId(enrolment.id); setQr(enrolment.totp.qr_code); setSecret(enrolment.totp.secret); setStep('enrol');
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed.'); }
    finally { setBusy(false); setCaptcha(''); setCaptchaReset((value) => value + 1); }
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, '') });
      if (verifyError) throw verifyError;
      await finish();
    } catch (e) { setError(e instanceof Error ? e.message : 'That code did not work. Try the newest code in your app.'); setCode(''); }
    finally { setBusy(false); }
  }

  if (step !== 'password') {
    const enrolling = step === 'enrol';
    return <div className="admin-login-card">
      <div className="admin-login-icon"><LockKeyhole size={23} /></div>
      <span className="eyebrow">{enrolling ? 'SET UP TWO-STEP LOGIN' : 'TWO-STEP LOGIN'}</span>
      <h1>{enrolling ? 'Secure your account.' : 'Enter your code.'}</h1>
      {enrolling ? <>
        <p>Admin accounts need an authenticator app (Google Authenticator, Microsoft Authenticator, Authy or 1Password). Scan this code, then enter the 6-digit number the app shows.</p>
        {qr && <img className="mfa-qr" src={qr} alt="QR code to add this account to your authenticator app" width={192} height={192} />}
        <p className="mfa-secret">Can’t scan? Enter this key in the app: <code>{secret}</code></p>
      </> : <p>Open your authenticator app and enter the 6-digit code for this account.</p>}
      <form className="stack-form" onSubmit={submitCode}>
        <label>6-digit code<input value={code} onChange={(e) => setCode(e.target.value)} required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} autoFocus /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="button button-dark button-full" disabled={busy}>{busy ? 'Checking…' : enrolling ? 'Turn on and sign in' : 'Verify and sign in'}</button>
      </form>
      <button type="button" className="text-action mfa-back" onClick={startOver}>Use a different account</button>
    </div>;
  }

  return <div className="admin-login-card"><div className="admin-login-icon"><LockKeyhole size={23} /></div><span className="eyebrow">PRIVATE STORE CONTROL</span><h1>Welcome back.</h1><p>Sign in with your authorised store administrator account.</p><form className="stack-form" onSubmit={submitPassword}><label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label><Turnstile onToken={onCaptcha} resetKey={captchaReset} />{error && <p className="form-error">{error}</p>}<button className="button button-dark button-full" disabled={busy}>{busy ? 'Checking access…' : 'Sign in to admin'}</button></form><small>Admin access must first be granted to your account by the database owner. Two-step login is required.</small></div>;
}
