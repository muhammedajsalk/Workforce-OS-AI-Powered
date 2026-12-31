'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
} from 'lucide-react';
import {
  AttendanceState,
  useGetMyAttendanceQuery,
  useRecordAttendanceEventMutation,
} from '@/features/attendance/attendance.api';
import {
  extractApiErrorMessage,
  formatDate,
  formatMinutes,
  formatTime,
  getTodayUtcDateString,
} from '@/features/attendance/attendance.utils';

const STATE_LABELS: Record<AttendanceState, string> = {
  NOT_CHECKED_IN: 'Not Checked In',
  CHECKED_IN: 'Checked In',
  CHECKED_OUT: 'Checked Out',
};

export function EmployeeDashboard() {
  const todayUtc = getTodayUtcDateString();
  const monthPrefix = todayUtc.slice(0, 7); // YYYY-MM

  const { data: allRecords, isLoading } = useGetMyAttendanceQuery();
  const [recordEvent, { isLoading: isMutating }] = useRecordAttendanceEventMutation();
  const [actionError, setActionError] = useState<string | null>(null);

  const records = allRecords ?? [];
  const todayRecord = useMemo(
    () => records.find((r) => r.attendanceDate.slice(0, 10) === todayUtc) ?? null,
    [records, todayUtc],
  );

  const monthRecords = useMemo(
    () => records.filter((r) => r.attendanceDate.slice(0, 7) === monthPrefix),
    [records, monthPrefix],
  );

  const currentState: AttendanceState = todayRecord?.currentState ?? 'NOT_CHECKED_IN';
  const canCheckIn = currentState !== 'CHECKED_IN' && !isMutating;
  const canCheckOut = currentState === 'CHECKED_IN' && !isMutating;

  const totalMonthMinutes = useMemo(
    () => monthRecords.reduce((sum, r) => sum + (r.totalWorkedMinutes || 0), 0),
    [monthRecords],
  );

  async function handleAction(eventType: 'IN' | 'OUT') {
    setActionError(null);
    try {
      await recordEvent({ eventType }).unwrap();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to record attendance event.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212F]">My Attendance</h2>
          <p className="text-[13px] text-[#687385]">
            Check in for today and review your live attendance history.
          </p>
        </div>
        <Link
          href="/attendance"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#244C68] hover:text-[#193B52]"
        >
          Full Attendance View
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Today's Status Card */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[14px] font-medium text-[#18212F]">Today&apos;s Status</span>
              <span className="px-2.5 py-0.5 rounded text-[12px] font-medium bg-[#F6F7F8] text-[#18212F] border border-[#E5E8EC]">
                {STATE_LABELS[currentState]}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-[#687385]">
              Check-in: {formatTime(todayRecord?.firstCheckInAt)} · Check-out:{' '}
              {formatTime(todayRecord?.lastCheckOutAt)}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={!canCheckIn}
              onClick={() => handleAction('IN')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              Check In
            </button>
            <button
              type="button"
              disabled={!canCheckOut}
              onClick={() => handleAction('OUT')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8] disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              Check Out
            </button>
          </div>
        </div>

        {actionError && (
          <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}
      </section>

      {/* Monthly Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Days Attended (This Month)</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : monthRecords.length}
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Total Hours (This Month)</span>
            <Clock className="w-4 h-4 text-[#244C68]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading ? '...' : formatMinutes(totalMonthMinutes)}
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
          <div className="flex items-center justify-between text-[#687385] text-[12px]">
            <span>Today&apos;s Worked Duration</span>
            <Calendar className="w-4 h-4 text-[#687385]" />
          </div>
          <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
            {isLoading
              ? '...'
              : todayRecord?.totalWorkedMinutes
                ? formatMinutes(todayRecord.totalWorkedMinutes)
                : '—'}
          </p>
        </div>
      </section>

      {/* Recent Personal Attendance History */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
        <h3 className="text-[16px] font-semibold text-[#18212F]">
          Personal Attendance History
        </h3>
        {isLoading ? (
          <p className="mt-3 text-[13px] text-[#687385]">Loading attendance history...</p>
        ) : records.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#687385]">No attendance records found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Check-in</th>
                  <th className="py-2.5 pr-4">Check-out</th>
                  <th className="py-2.5 pr-4">Hours</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EC]">
                {records.slice(0, 7).map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-4 font-medium text-[#18212F]">
                      {formatDate(row.attendanceDate)}
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{formatTime(row.firstCheckInAt)}</td>
                    <td className="py-3 pr-4 tabular-nums">{formatTime(row.lastCheckOutAt)}</td>
                    <td className="py-3 pr-4 tabular-nums">
                      {row.totalWorkedMinutes > 0 ? formatMinutes(row.totalWorkedMinutes) : '—'}
                    </td>
                    <td className="py-3">{STATE_LABELS[row.currentState]}</td>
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
