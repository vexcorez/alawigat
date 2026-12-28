'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Mail,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';
import { signUpUser, signInUser, signInWithOAuth } from '@/lib/supabase/auth';

function getSafeNextPath(raw: string | null): string {
  if (!raw) return '/dashboard';
  if (raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/login')) {
    return raw;
  }
  return '/dashboard';
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get('next'));

  const [mode, setMode] = useState<'login' | 'signup'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isOAuthLoading, setIsOAuthLoading] = useState<'discord' | null>(null);

  async function handleOAuth(provider: 'discord') {
    setErrorMessage(null);
    setIsOAuthLoading(provider);
    try {
      const res = await signInWithOAuth(provider);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to connect with Discord.');
        setIsOAuthLoading(null);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to connect with Discord.';
      setErrorMessage(message);
      setIsOAuthLoading(null);
    }
  }

  useEffect(() => {
    const errorParam = searchParams.get('error');
    const verifiedParam = searchParams.get('verified');

    if (verifiedParam === 'true') {
      setSuccessMessage('Account verified. You can sign in now.');
      setMode('login');
    } else if (errorParam === 'verification_failed') {
      setErrorMessage('Verification link expired or invalid. Please sign in with email and password.');
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters.');
          setIsLoading(false);
          return;
        }

        const res = await signUpUser({
          email,
          password,
          fullName: name.trim() || email.split('@')[0],
          targetScore: 95,
        });

        if (!res.success) {
          const errStr = (res.error || '').toLowerCase();
          if (errStr.includes('hook') || errStr.includes('service')) {
            setErrorMessage('Registration is temporarily unavailable. Please try again shortly.');
          } else {
            setErrorMessage(res.error || 'Could not create your account. Please check your details.');
          }
          setIsLoading(false);
          return;
        }

        setSuccessMessage('Account created. Taking you to setup...');
        window.location.assign('/onboarding');
      } else {
        const res = await signInUser({ email, password });

        if (!res.success) {
          const errStr = (res.error || '').toLowerCase();
          if (errStr.includes('hook') || errStr.includes('service')) {
            setErrorMessage('Sign-in is temporarily unavailable. Please try again shortly.');
          } else if (errStr.includes('email not confirmed')) {
            setErrorMessage('Please confirm your email address before signing in.');
          } else {
            setErrorMessage(res.error || 'Invalid email or password.');
          }
          setIsLoading(false);
          return;
        }

        // Full navigation ensures fresh Supabase auth cookies reach middleware immediately.
        window.location.assign(nextPath);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      <header className="h-16 px-5 sm:px-10 flex items-center justify-between border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)]">
        <Link
          href="/"
          className="inline-flex items-center justify-center shrink-0 tactile-press"
          aria-label="AlawiGAT Home"
        >
          <TurtleMascot variant="logo" className="w-12 h-12" />
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          &larr; Back to Home
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCY_SPRING}
          className="w-full max-w-md nb-card-accent rounded-2xl p-7 sm:p-9 space-y-6"
        >
          <div className="text-center space-y-2">
            <span className="nb-sticker">ALAWI AI</span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight pt-1">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {searchParams.get('next')
                ? 'Sign in to save your progress and access lessons, drills, and mock exams.'
                : mode === 'login'
                ? 'Pick up your lessons, practice bank, and mock exams.'
                : 'Track your accuracy, unlock interactive lessons, and take 11Q + 13V mocks.'}
            </p>
          </div>

          {/* Bouncy Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--panel-subtle)] text-xs font-semibold relative">
            {(['login', 'signup'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setErrorMessage(null);
                  }}
                  className={`relative py-2.5 rounded-xl z-10 transition-colors ${
                    active ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={BOUNCY_SPRING}
                      className="absolute inset-0 bg-[var(--card-bg)] rounded-xl shadow-xs border border-[var(--border-subtle)] -z-10"
                    />
                  )}
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              );
            })}
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-[var(--accent)] text-xs font-medium flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Discord OAuth */}
          <button
            type="button"
            onClick={() => handleOAuth('discord')}
            disabled={isOAuthLoading !== null}
            className="w-full py-3 px-4 rounded-2xl bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-bold flex items-center justify-center gap-2.5 transition-colors tactile-press disabled:opacity-50"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
            <span>
              {isOAuthLoading === 'discord'
                ? 'Connecting to Discord...'
                : mode === 'signup'
                ? 'Sign up with Discord'
                : 'Continue with Discord'}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[var(--border-subtle)] w-full" />
            <span className="bg-[var(--card-bg)] px-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider absolute">
              Or email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="text-xs font-semibold text-[var(--text-primary)]">
                  Display name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={mode === 'signup'}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)] transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-xs font-semibold text-[var(--text-primary)]">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="auth-password" className="text-xs font-semibold text-[var(--text-primary)]">
                  Password
                </label>
                <span className="text-[11px] text-[var(--text-muted)]">At least 6 characters</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                <input
                  id="auth-password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="nb-btn w-full py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] text-sm font-black uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span>
                {isLoading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Free Account'}
              </span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-3 border-t border-[var(--border-subtle)] text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
              <span>Free account required to track progress & access drills</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              By continuing, you agree to our{' '}
              <Link href="/terms" className="underline hover:text-[var(--text-primary)]">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline hover:text-[var(--text-primary)]">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center text-sm text-[var(--text-muted)]">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
