import { useState } from 'react';
import type { FormEvent } from 'react';

import { register } from '../services/auth';

type FieldName = 'username' | 'email' | 'password';
type Touched = Record<FieldName, boolean>;

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function FieldIcon({ type }: { type: FieldName }) {
  if (type === 'email') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
      </svg>
    );
  }
  if (type === 'password') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState<Touched>({ username: false, email: false, password: false });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const errors = {
    username: !username.trim()
      ? 'Username is required'
      : username.trim().length < 3
        ? 'Username must be at least 3 characters'
        : '',
    email: !email.trim()
      ? 'Email is required'
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? ''
        : 'Please enter a valid email address',
    password: !password
      ? 'Password is required'
      : password.length < 6
        ? 'Password must be at least 6 characters'
        : '',
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ username: true, email: true, password: true });
    if (isLoading || errors.username || errors.email || errors.password) return;

    setIsLoading(true);
    setErrorMessage('');
    try {
      const result = await register(username, email, password);
      setSuccessMessage(result.message || 'Your account has been created. A confirmation email with your credentials has been sent to your email address.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to create account. Please check your details and try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function closeSuccess() {
    setSuccessMessage('');
    navigate('/');
  }

  function fieldError(field: FieldName) {
    return touched[field] ? errors[field] : '';
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#0f172a_0%,#1e1b4b_60%,#311042_100%)] px-5 py-6 font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <section className="box-border w-full max-w-[440px] rounded-[20px] border border-white/10 bg-white p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <header className="mb-7 flex flex-col items-center text-center">
          <div className="mb-[18px] flex items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 text-white shadow-[0_10px_15px_-3px_rgba(99,102,241,0.3)]">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8" fill="currentColor">
              <path d="M4 4h16v2H4zm0 4h16v12H4zm2 2v8h12v-8zm2 2h3v2H8zm5 0h3v2h-3zm-5 4h8v2H8z" />
            </svg>
          </div>
          <h1 className="m-0 mb-1.5 text-[1.75rem] font-extrabold text-slate-900">Create Account</h1>
          <p className="m-0 text-[0.92rem] font-medium leading-[1.4] text-slate-500">Start creating your forms and collect responses today</p>
        </header>

        <form onSubmit={handleSubmit} noValidate>
          {(['username', 'email', 'password'] as FieldName[]).map((field) => (
            <div className="mb-[18px]" key={field}>
              <label htmlFor={field} className="mb-2 block text-sm font-semibold capitalize text-slate-700">
                {field === 'email' ? 'Email Address' : field}
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-[14px] text-slate-400"><FieldIcon type={field} /></span>
                <input
                  id={field}
                  name={field}
                  type={field === 'password' ? (showPassword ? 'text' : 'password') : field === 'email' ? 'email' : 'text'}
                  value={field === 'username' ? username : field === 'email' ? email : password}
                  onChange={(event) => {
                    if (field === 'username') setUsername(event.target.value);
                    if (field === 'email') setEmail(event.target.value);
                    if (field === 'password') setPassword(event.target.value);
                  }}
                  onBlur={() => setTouched((current) => ({ ...current, [field]: true }))}
                  autoComplete={field === 'username' ? 'username' : field === 'email' ? 'email' : 'new-password'}
                  placeholder={field === 'username' ? 'johndoe' : field === 'email' ? 'name@example.com' : '••••••••'}
                  required
                  className={`box-border w-full rounded-xl border-[1.5px] py-3 pl-[46px] text-[0.95rem] text-slate-900 outline-none transition-all ${field === 'password' ? 'pr-[46px]' : 'pr-4'} ${fieldError(field) ? 'border-red-500 bg-red-50 focus:ring-4 focus:ring-red-500/15' : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15'}`}
                />
                {field === 'password' && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label="Toggle password visibility"
                    tabIndex={-1}
                    className="absolute right-[14px] flex items-center justify-center border-0 bg-transparent p-0 text-slate-400 hover:text-indigo-500"
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3l18 18" /><path d="M10.6 10.6A2 2 0 0 0 14 12M9.9 5.2A11 11 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-2.1 3.2M6.6 6.6A16 16 0 0 0 3 12s3.5 7 9 7a9 9 0 0 0 3-.5" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                    )}
                  </button>
                )}
              </div>
              {fieldError(field) && <p className="mt-1.5 pl-1 text-[0.8rem] font-medium text-red-500">{fieldError(field)}</p>}
            </div>
          ))}

          <div className="mb-[22px] flex items-center gap-[10px] rounded-[10px] border border-green-200 bg-green-50 px-[14px] py-[10px] text-[0.82rem] font-medium leading-[1.35] text-green-800">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /><path d="m18 15 2 2 3-4" />
            </svg>
            <span>Your login credentials will be emailed to your inbox upon registration.</span>
          </div>

          <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-xl border-0 bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-[14px] text-base font-bold text-white shadow-[0_4px_12px_rgba(79,70,229,0.25)] hover:-translate-y-px disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-400 disabled:shadow-none">
            {isLoading ? <><span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-slate-400 border-t-transparent" /><span>Creating Account...</span></> : <><span>Create Account</span><span aria-hidden="true">→</span></>}
          </button>

          <div className="mt-[22px] flex items-center justify-center gap-1.5 text-[0.9rem] font-medium text-slate-500">
            <span>Already have an account?</span>
            <a href="/" onClick={(event) => { event.preventDefault(); navigate('/'); }} className="font-bold text-indigo-500 no-underline hover:underline">Log In</a>
          </div>
        </form>
      </section>

      {successMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSuccess(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="signup-success-title" className="w-full max-w-[440px] rounded-2xl bg-white p-7 shadow-2xl">
            <h2 id="signup-success-title" className="text-xl font-bold text-slate-900">Account Created!</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{successMessage}</p>
            <button type="button" onClick={closeSuccess} className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white hover:bg-indigo-700">Proceed to Login</button>
          </section>
        </div>
      )}

      {errorMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setErrorMessage(''); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="signup-error-title" className="w-full max-w-[420px] rounded-2xl bg-white p-7 shadow-2xl">
            <h2 id="signup-error-title" className="text-xl font-bold text-slate-900">Registration Error</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{errorMessage}</p>
            <button type="button" onClick={() => setErrorMessage('')} className="mt-6 w-full rounded-xl bg-slate-800 px-4 py-3 font-bold text-white hover:bg-slate-900">Close</button>
          </section>
        </div>
      )}
    </main>
  );
}
