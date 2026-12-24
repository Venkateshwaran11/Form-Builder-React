import { useEffect, useState } from 'react';
import DashboardPage from './components/DashboardPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [path, setPath] = useState(currentPath());

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (path === '/dashboard') {
    return localStorage.getItem('token') ? <DashboardPage /> : <LoginPage />;
  }
  if (path === '/Sign-up' || path === '/signup') {
    return <SignupPage />;
  }
  return <LoginPage />;
}
