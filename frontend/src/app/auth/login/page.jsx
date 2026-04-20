'use client';

import { useState } from 'react';
import { GraduationCap } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const [role, setRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const onRole = (next) => {
    setRole(next);
    setError('');

    if (next === 'student') {
      setEmail('savan@test.com');
      setPassword('12345678');
      return;
    }

    setEmail('');
    setPassword('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!role) {
      setError('Please select a role');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await login(email, password, role.toLowerCase());
    } catch (err) {
      const message = err?.response?.status === 403
        ? 'Access denied. Please login with correct role.'
        : err?.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(message);
    }
    setLoading(false);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-2">
      <section className="relative hidden bg-gradient-to-br from-teal-500/10 via-transparent to-transparent lg:block">
        <div className="flex h-full flex-col justify-center px-10 lg:px-16">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10">
                <GraduationCap className="h-6 w-6 text-teal-400" />
              </div>

              <div>
                <p className="text-lg font-semibold text-white">Amity University</p>
                <p className="text-xs text-gray-400">University Management System</p>
              </div>
            </div>

            <h1 className="mt-8 text-3xl font-bold leading-tight text-white">
              Your Complete <span className="text-teal-400">Campus Experience</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-400">
              Access courses, attendance, exams, results, fees, placements - everything in one unified platform
              powered by AI.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { value: '2,450+', label: 'Students' },
                { value: '320+', label: 'Courses' },
                { value: '185+', label: 'Faculty' },
                { value: '95%', label: 'Placements' }
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <p className="text-xl font-semibold text-teal-400">{item.value}</p>
                  <p className="mt-1 text-xs text-gray-400">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid place-items-center p-4">
        <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-8">
          <header>
            <h3 className="text-2xl font-display font-bold">Welcome Back</h3>
            <p className="text-sm text-gray-400">Sign in to your portal account</p>
          </header>

          <div className="grid grid-cols-2 gap-2">
            {['student', 'faculty', 'admin', 'superadmin'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onRole(item)}
                className={`rounded-lg border px-3 py-2 text-xs uppercase tracking-wider ${
                  role === item ? 'border-primary bg-primary/20 text-primary' : 'border-border bg-muted text-gray-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-background px-3"
            placeholder="Email"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            className="h-11 w-full rounded-lg border border-border bg-background px-3"
            placeholder="Password"
          />

          <button disabled={loading} className="h-11 w-full rounded-lg bg-primary font-semibold text-black">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <p className="text-xs text-gray-400">Demo: choose role and click sign in.</p>
        </form>
      </section>
    </div>
  );
}
