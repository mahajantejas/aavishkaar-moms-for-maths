import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react';
import { api, setMemoryAuthToken } from '../api';
import type { AuthStatus, BrandLogos, User } from '../types';
import { BrandMark } from './BrandMark';

interface AuthScreenProps {
  authStatus: AuthStatus;
  logos: BrandLogos;
  onAuthenticated: (user: User, token: string) => void;
  onRefreshStatus: () => void;
}

export function AuthScreen({
  authStatus,
  logos,
  onAuthenticated,
  onRefreshStatus,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [claimAdmin, setClaimAdmin] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleMessage, setGoogleMessage] = useState('');

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (data?.type === 'GOOGLE_AUTH_SUCCESS' && data.token && data.user) {
        setMemoryAuthToken(data.token);
        onAuthenticated(data.user, data.token);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onAuthenticated]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setGoogleMessage('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setMemoryAuthToken(res.token);
        onAuthenticated(res.user, res.token);
      } else {
        const res = await api.register({
          name,
          email,
          password,
          claimAdmin,
          adminPasscode: claimAdmin ? adminPasscode : undefined,
        });
        setMemoryAuthToken(res.token);
        onAuthenticated(res.user, res.token);
        onRefreshStatus();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleClick() {
    setError('');
    setGoogleMessage('');
    if (!authStatus.googleConfigured) {
      setGoogleMessage(
        'Google Sign-In is ready once GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are added in environment settings. You can create an account or sign in with email and password below.'
      );
      return;
    }
    try {
      const { url } = await api.getGoogleAuthUrl();
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start Google Sign-In.');
    }
  }

  const showAdminSetupOption =
    mode === 'register' && (!authStatus.hasAdmin || authStatus.passcodeConfigured);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Intro Column */}
          <section className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
            <BrandMark logos={logos} variant="hero" />

            <div className="space-y-4">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Discover everyday mathematics through simple, joyful games
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                The Moms for Math Digital Games Library brings together Aavishkaar’s curated
                activities for parents, mothers, educators, and facilitators—organised by grade,
                math topic, and learning outcome.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
              <div>
                <p className="font-display text-xl font-bold text-slate-900 tabular-nums">60+</p>
                <p className="text-xs text-slate-600 mt-0.5">Video-guided math activities</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-slate-900">Numeracy &amp; Shapes</p>
                <p className="text-xs text-slate-600 mt-0.5">Core mathematical domains</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-slate-900">Everyday items</p>
                <p className="text-xs text-slate-600 mt-0.5">Designed for home &amp; classroom</p>
              </div>
            </div>
          </section>

          {/* Auth Card Column */}
          <section className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`flex-1 min-h-[44px] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`flex-1 min-h-[44px] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <button
                type="button"
                onClick={handleGoogleClick}
                className="w-full min-h-[44px] px-4 py-2.5 border border-slate-300 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 flex items-center justify-center gap-2.5 transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {googleMessage && (
                <p className="mt-3 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                  {googleMessage}
                </p>
              )}

              <div className="relative my-5 flex items-center">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-xs font-medium text-slate-400">or with email</span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Priya Sharma"
                        className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter password'}
                      className="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {showAdminSetupOption && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={claimAdmin}
                        onChange={(e) => setClaimAdmin(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                      />
                      <span className="text-xs text-slate-700 leading-relaxed">
                        <span className="font-semibold text-slate-900 inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                          {!authStatus.hasAdmin && !authStatus.passcodeConfigured
                            ? 'Initial Team Setup: Claim Admin Access'
                            : 'Aavishkaar Team Member (Admin Access)'}
                        </span>
                        <span className="block text-slate-500 mt-0.5">
                          {!authStatus.hasAdmin && !authStatus.passcodeConfigured
                            ? 'No admin has been registered yet. Claim the primary admin role for this library.'
                            : 'Enter your team admin passcode to unlock library management.'}
                        </span>
                      </span>
                    </label>

                    {claimAdmin && authStatus.passcodeConfigured && (
                      <input
                        type="password"
                        required
                        value={adminPasscode}
                        onChange={(e) => setAdminPasscode(e.target.value)}
                        placeholder="Enter team admin passcode"
                        className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    )}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In to Games Library'
                      : 'Create Account & Explore'}
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <BrandMark logos={logos} variant="footer" />
          <p className="text-xs text-slate-500">
            Accessible mathematics education for parents, educators, and children.
          </p>
        </div>
      </footer>
    </div>
  );
}
