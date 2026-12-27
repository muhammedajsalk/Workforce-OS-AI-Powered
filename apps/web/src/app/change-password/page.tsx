'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, KeyRound, Lock } from 'lucide-react';
import { useChangePasswordMutation, useLogoutMutation } from '@/features/auth/auth.api';
import { setCredentials } from '@/features/auth/auth.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function ChangePasswordPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const isAuthenticated = Boolean(user && accessToken);

  const [changePassword, { isLoading: isSubmitting }] = useChangePasswordMutation();
  const [logout] = useLogoutMutation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace('/login');
    } else if (isInitialized && isAuthenticated && user && !user.mustChangePassword) {
      router.replace('/');
    }
  }, [isInitialized, isAuthenticated, user, router]);

  if (!isInitialized || !isAuthenticated || !user) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage('All password fields are required.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      if (user && accessToken) {
        dispatch(
          setCredentials({
            accessToken,
            user: { ...user, mustChangePassword: false },
          }),
        );
      }
      router.replace('/');
    } catch (error) {
      const apiErr = error as { data?: { error?: { message?: string }; message?: string } };
      setErrorMessage(
        apiErr?.data?.error?.message ||
          apiErr?.data?.message ||
          'Unable to update password. Please verify your current password.',
      );
    }
  }

  async function handleSignOut() {
    await logout();
    router.replace('/login');
  }

  return (
    <main className="min-h-screen bg-[#F6F7F8] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[440px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-8">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[#EEF4F8] text-[#244C68] text-[12px] font-medium">
          <KeyRound className="w-3.5 h-3.5" />
          <span>First Login Security</span>
        </div>

        <h1 className="mt-4 text-[20px] font-semibold text-[#18212F]">
          Change your password
        </h1>
        <p className="mt-1 text-[13px] text-[#687385]">
          Please update your initial password before accessing your Workforce OS dashboard.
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
              htmlFor="currentPassword"
              className="block text-[13px] font-medium text-[#18212F] mb-1.5"
            >
              Current Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="currentPassword"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="block text-[13px] font-medium text-[#18212F] mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="newPassword"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-[13px] font-medium text-[#18212F] mb-1.5"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 rounded-[7px] bg-[#244C68] hover:bg-[#193B52] text-[#FFFFFF] text-[13px] font-medium disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? 'Updating password...' : 'Update Password & Continue'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="text-[12px] text-[#687385] hover:text-[#18212F] cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </main>
  );
}
