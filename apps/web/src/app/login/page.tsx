'use client';

import React, { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useLoginMutation } from '@/features/auth/auth.api';

export default function LoginPage() {
  const router = useRouter();
  const [login, { isLoading: isSubmitting }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Enter both your work email and password.');
      return;
    }

    try {
      const result = await login({ email: trimmedEmail, password }).unwrap();
      if (result.user.mustChangePassword) {
        router.push('/change-password');
      } else {
        router.push('/');
      }
    } catch (error) {
      const apiErr = error as { data?: { error?: { message?: string }; message?: string } };
      setErrorMessage(
        apiErr?.data?.error?.message ||
          apiErr?.data?.message ||
          'Unable to sign in. Please verify your credentials.',
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#F6F7F8] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
        {/* Left: Enterprise Context Panel */}
        <section className="md:col-span-5 bg-[#244C68] text-[#FFFFFF] p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[#193B52] text-[12px] font-medium tracking-wide uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Internal Operations</span>
            </div>

            <h1 className="mt-6 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em]">
              Workforce OS
            </h1>
            <p className="mt-2 text-[14px] leading-[1.55] text-[#D7E2EB]">
              Centralized workforce operations, attendance tracking, and policy intelligence for your organization.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-[#366282] space-y-2.5 text-[12px] text-[#D7E2EB]">
            <p className="font-medium text-[#FFFFFF]">Role-scoped access</p>
            <p>
              Permissions and department visibility are enforced by your organization&apos;s backend policy.
            </p>
          </div>
        </section>

        {/* Right: Sign-In Form */}
        <section className="md:col-span-7 p-8 sm:p-10">
          <div className="max-w-[380px] mx-auto">
            <h2 className="text-[20px] font-semibold text-[#18212F]">Sign in</h2>
            <p className="mt-1 text-[13px] text-[#687385]">
              Use your organization credentials to access Workforce OS.
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 p-3 rounded-[7px] border border-[#EBCACA] bg-[#FDF4F4] text-[#C44545] text-[13px]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="block text-[13px] font-medium text-[#18212F] mb-1.5"
                >
                  Work email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-10 pl-9 pr-3 text-[14px] text-[#18212F] placeholder:text-[#9AA3B2] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68] focus:ring-2 focus:ring-[#244C68]/15 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[13px] font-medium text-[#18212F] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-10 pl-9 pr-10 text-[14px] text-[#18212F] placeholder:text-[#9AA3B2] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68] focus:ring-2 focus:ring-[#244C68]/15 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#687385] hover:text-[#18212F] rounded-[6px]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 mt-2 bg-[#244C68] hover:bg-[#193B52] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-[7px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#244C68]/30"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
