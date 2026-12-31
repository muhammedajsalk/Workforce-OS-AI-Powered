'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Bot,
  Building2,
  CheckSquare,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { UserRole } from '@/services/auth.service';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Employees', href: '/employees', icon: Users, roles: ['admin', 'hr_manager'] },
  {
    label: 'Departments',
    href: '/departments',
    icon: Building2,
    roles: ['admin', 'hr_manager', 'department_manager'],
  },
  { label: 'Attendance', href: '/attendance', icon: Clock },
  {
    label: 'Team Attendance',
    href: '/attendance/department',
    icon: Users,
    roles: ['department_manager'],
  },
  {
    label: 'Attendance Admin',
    href: '/attendance/manage',
    icon: Users,
    roles: ['admin', 'hr_manager'],
  },
  {
    label: 'Shifts & Policies',
    href: '/shifts',
    icon: Clock,
    roles: ['admin', 'hr_manager'],
  },
  {
    label: 'QR & Security',
    href: '/attendance/security',
    icon: CheckSquare,
    roles: ['admin', 'hr_manager'],
  },
  {
    label: 'Reports',
    href: '/attendance/reports',
    icon: Activity,
  },
  { label: 'Approvals', href: '#approvals', icon: CheckSquare },
  { label: 'Audit Logs', href: '#audit', icon: Activity },
  { label: 'AI Assistant', href: '#assistant', icon: Bot },
];

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  hr_manager: 'HR Manager',
  department_manager: 'Department Manager',
  employee: 'Employee',
};

interface AppShellProps {
  userEmail: string;
  userRole: UserRole;
  pageTitle: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({
  userEmail,
  userRole,
  pageTitle,
  onLogout,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#18212F] flex">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#18212F]/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[240px] bg-[#FFFFFF] border-r border-[#E5E8EC] flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 border-b border-[#E5E8EC] flex items-center justify-between">
          <div>
            <span className="text-[15px] font-semibold text-[#18212F] tracking-[-0.01em]">
              Workforce OS
            </span>
            <span className="block text-[11px] text-[#687385]">Operations Control</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="p-1 text-[#687385] hover:text-[#18212F] lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(userRole)).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[7px] text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#244C68] text-[#FFFFFF]'
                    : 'text-[#687385] hover:bg-[#F6F7F8] hover:text-[#18212F]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E8EC]">
          <p className="text-[12px] font-medium text-[#18212F] truncate">{userEmail}</p>
          <p className="text-[11px] text-[#687385] mt-0.5">{ROLE_LABELS[userRole]}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-[#FFFFFF] border-b border-[#E5E8EC] px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="p-1.5 text-[#687385] hover:text-[#18212F] border border-[#E5E8EC] rounded-[6px] lg:hidden"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-[16px] font-semibold text-[#18212F]">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex text-[12px] px-2.5 py-1 rounded-[6px] bg-[#F6F7F8] border border-[#E5E8EC] text-[#687385]">
              {ROLE_LABELS[userRole]}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-[#687385]" />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
