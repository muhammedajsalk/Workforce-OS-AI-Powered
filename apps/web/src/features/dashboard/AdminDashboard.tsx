'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from 'lucide-react';
import {
  useListAllAttendanceQuery,
  useListAttendanceAuditQuery,
  useListCorrectionRequestsQuery,
} from '@/features/attendance/attendance.api';
import {
  formatDate,
  formatTime,
  getTodayUtcDateString,
} from '@/features/attendance/attendance.utils';
import { useListEmployeesQuery } from '@/features/employees/employees.api';

export function AdminDashboard() {
  const todayUtc = getTodayUtcDateString();

  const { data: employeesData, isLoading: isEmpLoading } = useListEmployeesQuery({
    page: 1,
    limit: 1,
  });

  const { data: todayAttendance, isLoading: isAttLoading } = useListAllAttendanceQuery({
    from: todayUtc,
    to: todayUtc,
  });

  const { data: pendingCorrections } = useListCorrectionRequestsQuery({
    status: 'PENDING',
  });

  const { data: auditLogs } = useListAttendanceAuditQuery();

  const totalEmployees = employeesData?.pagination?.total ?? 0;
  const records = todayAttendance ?? [];
  const presentToday = records.filter(
    (r) => r.currentState === 'CHECKED_IN' || r.currentState === 'CHECKED_OUT',
  ).length;
  const absentToday = Math.max(0, totalEmployees - presentToday);
  const openSessions = records.filter((r) => r.currentState === 'CHECKED_IN').length;
  const corrections = pendingCorrections ?? [];
  const audits = auditLogs ?? [];
  const overallRate =
    totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212F]">
            Organization Overview
          </h2>
          <p className="text-[13px] text-[#687385]">
            Live workforce attendance, pending approvals, and recent audit activity.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-[#687385]">
            Overall attendance rate:{' '}
            <strong className="font-semibold text-[#18212F]">{overallRate}%</strong>
          </span>
          <Link
            href="/attendance/manage"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#244C68] hover:text-[#193B52]"
          >
            Attendance Admin
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Total Employees</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isEmpLoading ? '...' : totalEmployees}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Active organization headcount</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Present Today</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isAttLoading ? '...' : presentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#18845B]">{overallRate}% checked in</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Absent Today</span>
            <XCircle className="w-4 h-4 text-[#C44545]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isAttLoading || isEmpLoading ? '...' : absentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Not checked in today</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Open Sessions</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isAttLoading ? '...' : openSessions}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Currently checked in</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-semibold text-[#18212F]">Pending Approvals</h3>
              <p className="text-[12px] text-[#687385]">
                Requests awaiting administrator or HR review
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-medium bg-[#FEF7EC] text-[#B7791F] border border-[#F3DFC1]">
              <AlertTriangle className="w-3.5 h-3.5" />
              {corrections.length} pending
            </span>
          </div>

          {corrections.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#687385]">No pending approvals.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E8EC]">
              {corrections.slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-[13px]">
                  <div>
                    <span className="font-medium text-[#18212F]">
                      {item.employee.firstName} {item.employee.lastName}
                    </span>{' '}
                    <span className="text-[#687385]">({item.employee.employeeCode})</span>
                    <p className="text-[12px] text-[#687385]">
                      {formatDate(item.attendance.attendanceDate)} · {item.requestedEventType} at{' '}
                      {formatTime(item.requestedOccurredAt)} — {item.reason}
                    </p>
                  </div>
                  <Link
                    href="/attendance/manage"
                    className="text-[12px] font-medium text-[#244C68] hover:underline"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Organization Activities */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-semibold text-[#18212F]">
                Recent Organization Activities
              </h3>
              <p className="text-[12px] text-[#687385]">Latest attendance audit events</p>
            </div>
            <Activity className="w-4 h-4 text-[#687385]" />
          </div>

          {audits.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#687385]">No audit events recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E8EC]">
              {audits.slice(0, 5).map((log) => (
                <div key={log.id} className="py-3 flex items-center justify-between text-[13px]">
                  <div>
                    <span className="font-medium text-[#18212F]">{log.action}</span>{' '}
                    <span className="text-[#687385]">
                      · {log.attendance.employee.firstName} {log.attendance.employee.lastName}
                    </span>
                    <p className="text-[12px] text-[#687385]">
                      By {log.actor.email} — {log.reason}
                    </p>
                  </div>
                  <span className="text-[12px] text-[#687385] whitespace-nowrap">
                    {formatDate(log.createdAt)} {formatTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
