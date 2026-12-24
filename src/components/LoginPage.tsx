import { useState } from 'react';
import type { FormEvent } from 'react';
import { login } from '../services/auth';
import type { LoginError } from '../services/auth';

function DynamicFormIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8" fill="currentColor">
      <path d="M4 4h16v2H4zm0 4h16v12H4zm2 2v8h12v-8zm2 2h3v2H8zm5 0h3v2h-3zm-5 4h8v2H8z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      {hidden ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6A2 2 0 0 0 12 14a2 2 0 0 0 1.4-.6M9.9 5.2A11 11 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-2.1 3.2M6.6 6.6A16 16 0 0 0 3 12s3.5 7 9 7a9 9 0 0 0 3-.5" />
        </>
      ) : (
        <>
          <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

function getLoginErrorMessage(error: unknown): string {
  const loginError = error as LoginError;
  if (loginError?.status === 429) {
    const retrySeconds = Number(loginError.retryAfter);
    if (loginError.retryAfter && Number.isFinite(retrySeconds) && retrySeconds > 0) {
      const retryText =
        retrySeconds >= 60
          ? `${Math.ceil(retrySeconds / 60)} minute${Math.ceil(retrySeconds / 60) === 1 ? '' : 's'}`
          : `${retrySeconds} second${retrySeconds === 1 ? '' : 's'}`;
      return `Too many login attempts. Please try again in ${retryText}.`;
    }
    return 'Too many login attempts. Please wait and try again later.';
  }
  return loginError?.message || 'Login failed. Please check your credentials.';
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setErrorMessage('');
    setIsLoading(true);
    try {
      const result = await login(email, password);
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      window.history.pushState({}, '', '/dashboard');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (error) {
      setErrorMessage(getLoginErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#0f172a_0%,#1e1b4b_60%,#311042_100%)] px-5 py-5 font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <section className="w-full max-w-[420px] box-border rounded-[20px] border border-white/10 bg-white p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="mb-5 flex items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 text-white shadow-[0_10px_15px_-3px_rgba(99,102,241,0.3)]">
            <DynamicFormIcon />
          </div>
          <h1 className="m-0 mb-1.5 text-[1.75rem] font-extrabold text-slate-900">Welcome Back</h1>
          <p className="m-0 text-[0.95rem] font-medium text-slate-500">Log in to manage your forms</p>
        </header>

        {errorMessage && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-[14px] text-slate-400"><MailIcon /></span>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                className="box-border w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50 py-3 pl-[46px] pr-4 text-[0.95rem] text-slate-900 outline-none transition-all hover:border-slate-300 hover:bg-slate-100 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-[14px] text-slate-400"><LockIcon /></span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="box-border w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50 py-3 pl-[46px] pr-[46px] text-[0.95rem] text-slate-900 outline-none transition-all hover:border-slate-300 hover:bg-slate-100 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label="Toggle password visibility"
                tabIndex={-1}
                className="absolute right-[14px] flex items-center justify-center border-0 bg-transparent p-0 text-slate-400 outline-none hover:text-indigo-500"
              >
                <EyeIcon hidden={showPassword} />
              </button>
            </div>
            <div className="mt-2 flex justify-end">
              <a href="/forgot-password" className="py-1 text-sm font-bold text-indigo-500 no-underline hover:text-indigo-600 hover:underline">Forgot Password?</a>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-0 bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-[14px] text-base font-bold text-white shadow-[0_4px_12px_rgba(79,70,229,0.25)] transition-all hover:-translate-y-px hover:from-indigo-600 hover:to-indigo-700 hover:shadow-[0_6px_16px_rgba(79,70,229,0.35)] active:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-400 disabled:shadow-none disabled:transform-none"
          >
            {isLoading ? (
              <>
                <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-slate-400 border-t-transparent" aria-hidden="true" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </>
            )}
          </button>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-[0.9rem] font-medium text-slate-500">
            <span>Don't have an account?</span>
            <a
              href="/Sign-up"
              onClick={(event) => {
                event.preventDefault();
                window.history.pushState({}, '', '/Sign-up');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="font-bold text-indigo-500 no-underline hover:text-indigo-600 hover:underline"
            >
              Sign Up
            </a>
          </div>
        </form>
      </section>
    </main>
  );
}
