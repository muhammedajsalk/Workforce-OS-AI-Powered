'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from 'lucide-react';
import {
  useListDepartmentAttendanceQuery,
  useListDepartmentCorrectionRequestsQuery,
} from '@/features/attendance/attendance.api';
import {
  formatDate,
  formatTime,
  getTodayUtcDateString,
} from '@/features/attendance/attendance.utils';

export function DepartmentManagerDashboard() {
  const todayUtc = getTodayUtcDateString();

  const { data, isLoading } = useListDepartmentAttendanceQuery({
    from: todayUtc,
    to: todayUtc,
  });

  const { data: corrections } = useListDepartmentCorrectionRequestsQuery({
    status: 'PENDING',
  });

  const summary = data?.summary ?? {
    teamSize: 0,
    presentCount: 0,
    absentCount: 0,
    incompleteCount: 0,
  };
  const records = data?.records ?? [];
  const pendingCorrections = corrections ?? [];
  const teamRate =
    summary.teamSize > 0
      ? Math.round((summary.presentCount / summary.teamSize) * 1000) / 10
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212F]">
            Team Attendance Overview
          </h2>
          <p className="text-[13px] text-[#687385]">
            Live daily attendance status and pending approvals for your assigned department.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-[#687385]">
            Today&apos;s team rate:{' '}
            <strong className="font-semibold text-[#18212F]">{teamRate}%</strong>
          </span>
          <Link
            href="/attendance/department"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#244C68] hover:text-[#193B52]"
          >
            Open Team Attendance
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Team Size</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : summary.teamSize}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Active department members</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Present Today</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : summary.presentCount}
          </p>
          <p className="mt-1 text-[12px] text-[#18845B]">{teamRate}% checked in</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Absent Today</span>
            <XCircle className="w-4 h-4 text-[#C44545]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : summary.absentCount}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Not checked in today</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Incomplete Sessions</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : summary.incompleteCount}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Currently checked in</p>
        </div>
      </section>

      {/* Pending Approvals */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[#18212F]">
              Pending Team Approvals
            </h3>
            <p className="text-[12px] text-[#687385]">
              Attendance correction requests awaiting your review
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-medium bg-[#FEF7EC] text-[#B7791F] border border-[#F3DFC1]">
            <AlertTriangle className="w-3.5 h-3.5" />
            {pendingCorrections.length} pending
          </span>
        </div>

        {pendingCorrections.length === 0 ? (
          <p className="mt-4 text-[13px] text-[#687385]">
            No pending correction requests for your department.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#E5E8EC]">
            {pendingCorrections.slice(0, 5).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between text-[13px]">
                <div>
                  <span className="font-medium text-[#18212F]">
                    {item.employee.firstName} {item.employee.lastName}
                  </span>{' '}
                  <span className="text-[#687385]">· Attendance Correction</span>
                  <p className="text-[12px] text-[#687385]">
                    {formatDate(item.attendance.attendanceDate)} · {item.requestedEventType} at{' '}
                    {formatTime(item.requestedOccurredAt)} — {item.reason}
                  </p>
                </div>
                <Link
                  href="/attendance/department"
                  className="text-[12px] font-medium text-[#244C68] hover:underline"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Today's Team Attendance */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
        <h3 className="text-[16px] font-semibold text-[#18212F]">
          Today&apos;s Team Attendance &amp; Member Status
        </h3>
        {isLoading ? (
          <p className="mt-3 text-[13px] text-[#687385]">Loading team status...</p>
        ) : records.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#687385]">
            No team members have checked in today yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                  <th className="py-2.5 pr-4">Employee</th>
                  <th className="py-2.5 pr-4">Check-in</th>
                  <th className="py-2.5 pr-4">Check-out</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EC]">
                {records.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-4 font-medium text-[#18212F]">
                      {row.employee.firstName} {row.employee.lastName}{' '}
                      <span className="text-[#687385] font-normal">
                        ({row.employee.employeeCode})
                      </span>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{formatTime(row.firstCheckInAt)}</td>
                    <td className="py-3 pr-4 tabular-nums">{formatTime(row.lastCheckOutAt)}</td>
                    <td className="py-3">{row.currentState}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
