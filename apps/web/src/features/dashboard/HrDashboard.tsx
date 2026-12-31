'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  useListAllAttendanceQuery,
  useListCorrectionRequestsQuery,
} from '@/features/attendance/attendance.api';
import {
  formatDate,
  formatTime,
  getTodayUtcDateString,
} from '@/features/attendance/attendance.utils';
import { useListEmployeesQuery } from '@/features/employees/employees.api';

export function HrDashboard() {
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

  const totalEmployees = employeesData?.pagination?.total ?? 0;
  const records = todayAttendance ?? [];
  const presentToday = records.filter(
    (r) => r.currentState === 'CHECKED_IN' || r.currentState === 'CHECKED_OUT',
  ).length;
  const absentToday = Math.max(0, totalEmployees - presentToday);
  const missingCheckOuts = records.filter((r) => r.currentState === 'CHECKED_IN');
  const corrections = pendingCorrections ?? [];
  const presentRate =
    totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212F]">HR Operations</h2>
          <p className="text-[13px] text-[#687385]">
            Live organization headcount, daily attendance, and correction queues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/employees"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52]"
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </Link>
          <Link
            href="/attendance/manage"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-medium bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8]"
          >
            <Clock className="w-4 h-4" />
            Review Corrections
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
          <p className="mt-1 text-[12px] text-[#18845B]">{presentRate}% checked in</p>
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
            <span>Active / Open Sessions</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isAttLoading ? '...' : missingCheckOuts.length}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Currently checked in</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open / Missing Check-out Sessions */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-semibold text-[#18212F]">
                Open Attendance Sessions
              </h3>
              <p className="text-[12px] text-[#687385]">
                Employees currently checked in without a check-out today
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[12px] font-medium bg-[#FDF4F4] text-[#C44545] border border-[#EBCACA]">
              <AlertTriangle className="w-3.5 h-3.5" />
              {missingCheckOuts.length} open
            </span>
          </div>

          {isAttLoading ? (
            <p className="mt-4 text-[13px] text-[#687385]">Loading...</p>
          ) : missingCheckOuts.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#687385]">No open sessions right now.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E8EC]">
              {missingCheckOuts.slice(0, 6).map((row) => (
                <div key={row.id} className="py-3 flex items-center justify-between text-[13px]">
                  <div>
                    <span className="font-medium text-[#18212F]">
                      {row.employee.firstName} {row.employee.lastName}
                    </span>
                    <span className="text-[#687385]">
                      {' '}
                      · {row.employee.department?.name ?? 'No Department'}
                    </span>
                    <p className="text-[12px] text-[#687385]">
                      Checked in at {formatTime(row.firstCheckInAt)}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[12px] bg-[#EEF7F3] text-[#18845B] border border-[#CBE5D8]">
                    Checked In
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pending Correction Requests */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-semibold text-[#18212F]">
                Pending Correction Requests
              </h3>
              <p className="text-[12px] text-[#687385]">
                Employee requests awaiting HR approval
              </p>
            </div>
            <Link
              href="/attendance/manage"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#244C68] hover:underline"
            >
              Manage all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {corrections.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#687385]">
              No pending correction requests.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E8EC]">
              {corrections.slice(0, 6).map((item) => (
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
      </div>
    </div>
  );
}
