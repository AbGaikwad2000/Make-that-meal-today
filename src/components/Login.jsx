import { useEffect, useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../firebase/settings';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '../contexts/ToastContext';

export default function Login() {
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const { user, loading } = useAuth();
  const showToast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from || '/profile';

  useEffect(() => {
    if (!loading && user) navigate(returnTo, { replace: true });
  }, [loading, navigate, returnTo, user]);

  if (loading) {
    return <LoadingSpinner label="Checking your sign-in..." className="min-h-[50vh] flex-1" />;
  }

  if (user) {
    return <p className="flex-1 py-20 text-center text-slate-500">Opening your account...</p>;
  }

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      showToast('You have been logged in');
      navigate(returnTo, { replace: true });
    } catch (signInError) {
      console.error('Google sign-in failed.', signInError);
      setError(signInError.message || 'Google sign-in failed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-emerald-50 px-4 py-12 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-7 text-center shadow-xl shadow-emerald-950/10 sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-orange-100 text-2xl" aria-hidden="true">
          🍽️
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Welcome to Make-that-meal-today</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950">Sign in with Google</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Use your Google account gmail to sign in and place your orders securely, safely and conveniently.
        </p>
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-left text-sm text-rose-700">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 font-semibold text-slate-700 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 disabled:cursor-wait disabled:opacity-60"
        >
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="size-5 shrink-0">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
            <path fill="#EA4335" d="M12 4.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.5 10.5 0 0 0 12 0 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 4.36 12 4.36z" />
          </svg>
          <span>{signingIn ? 'Connecting to Google...' : 'Continue with Google'}</span>
        </button>
        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-slate-500 border border-slate-200 bg-orange transition hover:text-orange-600">
          click here to Browse dishes without signing in , but to place orders, you need to sign in 👆🏻 first.
        </Link>
      </section>
    </main>
  );
}
