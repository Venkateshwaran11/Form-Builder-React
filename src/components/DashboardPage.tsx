import { useEffect, useState } from 'react';
import { API_URL } from '../services/auth';

type DashboardSummary = {
  totalForms?: number;
  draftForms?: number;
  publishedForms?: number;
  archivedForms?: number;
  totalResponses?: number;
  activeUsers?: number | null;
};

type DashboardForm = {
  _id?: string;
  name?: string;
  displayName?: string;
  status?: string;
  config?: unknown[];
  responseCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

type DashboardResponse = {
  forms?: DashboardForm[];
  summary?: DashboardSummary;
  responseTrend?: Array<{ date: string; count: number }>;
};

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export default function DashboardPage() {
  const [forms, setForms] = useState<DashboardForm[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [ownership, setOwnership] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  async function loadDashboard() {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    const params = new URLSearchParams({
      name: search,
      status,
      ownership,
      dateField: 'created',
    });

    try {
      const response = await fetch(`${API_URL}/forms/dashboard?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json().catch(() => ({})) as DashboardResponse & { error?: string };
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/');
          return;
        }
        throw new Error(payload.error || 'Could not load forms. Please try again.');
      }
      setForms(payload.forms || []);
      setSummary(payload.summary || {});
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not load forms. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => window.clearTimeout(timer);
    // Initial dashboard load; subsequent loads are triggered by user actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  }

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null') as { username?: string; email?: string } | null;
    } catch {
      return null;
    }
  })();

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                <path d="M4 4h16v2H4zm0 4h16v12H4zm2 2v8h12v-8zm2 2h3v2H8zm5 0h3v2h-3zm-5 4h8v2H8z" />
              </svg>
            </div>
            <div>
              <p className="font-bold">Form Builder</p>
              <p className="text-xs text-slate-500">{user?.username || user?.email || 'Signed in'}</p>
            </div>
          </div>
          <button type="button" onClick={logout} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Your Forms Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Track your forms and response activity.</p>
          </div>
          <button type="button" onClick={() => void loadDashboard()} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">
            Refresh
          </button>
        </div>

        <section aria-label="Form activity" className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Forms', summary.totalForms ?? 0],
            ['Draft', summary.draftForms ?? 0],
            ['Published', summary.publishedForms ?? 0],
            ['Responses', summary.totalResponses ?? 0],
          ].map(([label, value]) => (
            <article key={String(label)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold">{value}</p>
            </article>
          ))}
        </section>

        <section aria-label="Filter forms" className="mb-5 flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') void loadDashboard(); }}
            placeholder="Search forms..."
            className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          />
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
          <select value={ownership} onChange={(event) => setOwnership(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">
            <option value="all">All forms</option>
            <option value="owned">Owned by me</option>
            <option value="shared">Shared with me</option>
          </select>
          <button type="button" onClick={() => void loadDashboard()} className="rounded-lg border border-indigo-200 px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-50">
            Apply
          </button>
        </section>

        {isLoading && <p className="py-10 text-center text-slate-500">Loading forms...</p>}
        {!isLoading && errorMessage && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p>{errorMessage}</p>
            <button type="button" onClick={() => void loadDashboard()} className="mt-3 rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white">Retry</button>
          </div>
        )}
        {!isLoading && !errorMessage && forms.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
            No forms found.
          </div>
        )}
        {!isLoading && !errorMessage && forms.length > 0 && (
          <section aria-label="Forms" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {forms.map((form) => (
              <article key={form._id || form.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{form.displayName || form.name}</h2>
                    <p className="mt-1 text-xs text-slate-500">{form.name}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize">{form.status || 'unknown'}</span>
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  <p>{form.config?.length || 0} fields</p>
                  <p>{form.responseCount || 0} responses</p>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
