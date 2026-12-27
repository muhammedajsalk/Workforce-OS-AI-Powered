'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Shield } from 'lucide-react';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { useAppSelector } from '@/store/hooks';
import { UserRole } from '@/services/auth.service';

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  hr_manager: 'HR Manager',
  department_manager: 'Department Manager',
  employee: 'Employee',
};

export default function HomePage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const [logout] = useLogoutMutation();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return null;
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-[#F6F7F8]">
      <header className="bg-[#FFFFFF] border-b border-[#E5E8EC]">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-semibold text-[#18212F]">Workforce OS</span>
            <span className="text-[12px] px-2 py-0.5 rounded-[6px] bg-[#F6F7F8] border border-[#E5E8EC] text-[#687385]">
              {ROLE_LABELS[user.role]}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-[#687385]" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-6">
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#18212F]">
            <Shield className="w-4 h-4 text-[#244C68]" />
            <span>Authenticated Session</span>
          </div>
          <p className="mt-2 text-[14px] text-[#687385]">
            Signed in as <span className="text-[#18212F] font-medium">{user.email}</span> ({ROLE_LABELS[user.role]}).
          </p>
        </div>
      </main>
    </div>
  );
}
