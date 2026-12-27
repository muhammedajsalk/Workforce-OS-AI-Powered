'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { AdminDashboard } from '@/features/dashboard/AdminDashboard';
import { DepartmentManagerDashboard } from '@/features/dashboard/DepartmentManagerDashboard';
import { EmployeeDashboard } from '@/features/dashboard/EmployeeDashboard';
import { HrDashboard } from '@/features/dashboard/HrDashboard';
import { useAppSelector } from '@/store/hooks';

export default function HomePage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const isAuthenticated = Boolean(user && accessToken);
  const [logout] = useLogoutMutation();

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace('/login');
    } else if (isInitialized && isAuthenticated && user?.mustChangePassword) {
      router.replace('/change-password');
    }
  }, [isInitialized, isAuthenticated, user?.mustChangePassword, router]);

  if (!isInitialized || !isAuthenticated || !user || user.mustChangePassword) {
    return null;
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const pageTitle =
    user.role === 'hr_manager'
      ? 'HR Manager Dashboard'
      : user.role === 'department_manager'
        ? 'Department Manager Dashboard'
        : user.role === 'employee'
          ? 'Employee Dashboard'
          : 'Admin Dashboard';

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle={pageTitle}
      onLogout={handleLogout}
    >
      {user.role === 'hr_manager' ? (
        <HrDashboard />
      ) : user.role === 'department_manager' ? (
        <DepartmentManagerDashboard />
      ) : user.role === 'employee' ? (
        <EmployeeDashboard />
      ) : (
        <AdminDashboard />
      )}
    </AppShell>
  );
}
