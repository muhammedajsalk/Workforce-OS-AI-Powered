'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  LogIn,
  LogOut,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import {
  AttendanceState,
  useGetMyAttendanceQuery,
  useRecordAttendanceEventMutation,
} from '@/features/attendance/attendance.api';
import {
  calculateBreakMinutes,
  extractApiErrorMessage,
  formatDate,
  formatMinutes,
  formatTime,
  getTodayUtcDateString,
} from '@/features/attendance/attendance.utils';
import { useAppSelector } from '@/store/hooks';

const STATE_BADGES: Record<AttendanceState, { label: string; className: string }> = {
  NOT_CHECKED_IN: {
    label: 'Not Checked In',
    className: 'bg-[#F6F7F8] text-[#687385] border-[#E5E8EC]',
  },
  CHECKED_IN: {
    label: 'Checked In',
    className: 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]',
  },
  CHECKED_OUT: {
    label: 'Checked Out',
    className: 'bg-[#EFF5FA] text-[#3977A8] border-[#C9DDF0]',
  },
};

export default function AttendancePage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const todayUtc = getTodayUtcDateString();

  // Fetch today's record independently of history filters so today's summary & state are always accurate
  const {
    data: todayRecords,
    isLoading: isTodayLoading,
    error: todayError,
  } = useGetMyAttendanceQuery({ from: todayUtc, to: todayUtc }, { skip: !user });

  // Fetch personal attendance history with optional date filters
  const {
    data: historyRecords,
    isLoading: isHistoryLoading,
    error: historyError,
  } = useGetMyAttendanceQuery(
    fromDate || toDate ? { from: fromDate || undefined, to: toDate || undefined } : undefined,
    { skip: !user },
  );

  const [recordEvent, { isLoading: isMutating }] = useRecordAttendanceEventMutation();

  const todayRecord = useMemo(() => {
    if (!todayRecords || todayRecords.length === 0) return null;
    return todayRecords[0];
  }, [todayRecords]);

  const currentState: AttendanceState = todayRecord?.currentState ?? 'NOT_CHECKED_IN';
  const todayEvents = todayRecord?.events ?? [];
  const breakMinutes = useMemo(() => calculateBreakMinutes(todayEvents), [todayEvents]);
  const workedMinutes = todayRecord?.totalWorkedMinutes ?? 0;

  const canCheckIn = currentState !== 'CHECKED_IN' && !isMutating;
  const canCheckOut = currentState === 'CHECKED_IN' && !isMutating;

  async function handleAction(eventType: 'IN' | 'OUT') {
    setActionError(null);
    setActionSuccess(null);
    try {
      const result = await recordEvent({ eventType }).unwrap();
      const timeLabel = formatTime(result.event.occurredAt);
      setActionSuccess(
        eventType === 'IN'
          ? `Checked in successfully at ${timeLabel}.`
          : `Checked out successfully at ${timeLabel}.`,
      );
    } catch (err) {
      setActionError(
        extractApiErrorMessage(
          err,
          `Failed to record ${eventType === 'IN' ? 'check-in' : 'check-out'}.`,
        ),
      );
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (!user) {
    return null;
  }

  const stateBadge = STATE_BADGES[currentState];

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="Attendance"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {/* Top Action & Current State Card */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-[18px] font-semibold text-[#18212F]">
                  Today&apos;s Attendance
                </h2>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded text-[12px] font-medium border ${stateBadge.className}`}
                >
                  {stateBadge.label}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#687385]">
                Server-recorded UTC timestamps · Multiple IN/OUT sessions supported
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canCheckIn}
                onClick={() => handleAction('IN')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {isMutating && canCheckIn ? 'Recording...' : 'Check In'}
              </button>

              <button
                type="button"
                disabled={!canCheckOut}
                onClick={() => handleAction('OUT')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] border border-[#E5E8EC] hover:bg-[#F6F7F8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <LogOut className="w-4 h-4" />
                {isMutating && canCheckOut ? 'Recording...' : 'Check Out'}
              </button>
            </div>
          </div>

          {/* Feedback Banners */}
          {actionSuccess && (
            <div className="mt-4 flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#EEF7F3] border border-[#CBE5D8] text-[#18845B] text-[13px]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {(actionError || todayError) && (
            <div className="mt-4 flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {actionError ||
                  extractApiErrorMessage(todayError, 'Unable to load today’s attendance.')}
              </span>
            </div>
          )}
        </section>

        {/* Today's Key Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>First Entry</span>
              <LogIn className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[20px] font-semibold text-[#18212F]">
              {isTodayLoading ? '...' : formatTime(todayRecord?.firstCheckInAt)}
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Latest Exit</span>
              <LogOut className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[20px] font-semibold text-[#18212F]">
              {isTodayLoading ? '...' : formatTime(todayRecord?.lastCheckOutAt)}
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Office Presence</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[20px] font-semibold text-[#18212F]">
              {isTodayLoading ? '...' : workedMinutes > 0 ? formatMinutes(workedMinutes) : '—'}
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Break Duration</span>
              <Coffee className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[20px] font-semibold text-[#18212F]">
              {isTodayLoading ? '...' : breakMinutes > 0 ? formatMinutes(breakMinutes) : '0h 00m'}
            </p>
          </div>
        </section>

        {/* Today's Timeline */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <h3 className="text-[16px] font-semibold text-[#18212F]">Today&apos;s Timeline</h3>
          {isTodayLoading ? (
            <p className="mt-3 text-[13px] text-[#687385]">Loading timeline...</p>
          ) : todayEvents.length === 0 ? (
            <p className="mt-3 text-[13px] text-[#687385]">
              No attendance events recorded today. Click Check In to start your workday.
            </p>
          ) : (
            <ol className="mt-4 space-y-2.5">
              {todayEvents.map((evt, index) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-md bg-[#F6F7F8] border border-[#E5E8EC] text-[13px]"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-[#687385] w-5">#{index + 1}</span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium border ${
                        evt.eventType === 'IN'
                          ? 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]'
                          : 'bg-[#EFF5FA] text-[#3977A8] border-[#C9DDF0]'
                      }`}
                    >
                      {evt.eventType}
                    </span>
                    <span className="text-[#18212F] font-medium">
                      {evt.eventType === 'IN' ? 'Checked In' : 'Checked Out'}
                    </span>
                  </div>
                  <span className="text-[#687385] tabular-nums">
                    {formatTime(evt.occurredAt)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Personal Attendance History */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#687385]" />
              <h3 className="text-[16px] font-semibold text-[#18212F]">
                Personal Attendance History
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="From date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-2.5 py-1.5 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF] text-[#18212F]"
              />
              <span className="text-[12px] text-[#687385]">to</span>
              <input
                type="date"
                aria-label="To date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-2.5 py-1.5 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF] text-[#18212F]"
              />
              {(fromDate || toDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setToDate('');
                  }}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-[#687385] hover:text-[#18212F] border border-[#E5E8EC] rounded-md"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {historyError && (
            <div className="mt-4 flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {extractApiErrorMessage(historyError, 'Failed to load attendance history.')}
              </span>
            </div>
          )}

          {isHistoryLoading ? (
            <p className="mt-4 text-[13px] text-[#687385]">Loading attendance history...</p>
          ) : !historyRecords || historyRecords.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#687385]">
              No attendance records found for the selected period.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">State</th>
                    <th className="py-2.5 pr-4">First Entry</th>
                    <th className="py-2.5 pr-4">Latest Exit</th>
                    <th className="py-2.5 pr-4">Sessions</th>
                    <th className="py-2.5">Worked Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                  {historyRecords.map((row) => {
                    const badge = STATE_BADGES[row.currentState];
                    const sessionCount = row.events.filter((e) => e.eventType === 'IN').length;
                    return (
                      <tr key={row.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 pr-4 font-medium text-[#18212F] whitespace-nowrap">
                          {formatDate(row.attendanceDate)}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#18212F] tabular-nums whitespace-nowrap">
                          {formatTime(row.firstCheckInAt)}
                        </td>
                        <td className="py-3 pr-4 text-[#18212F] tabular-nums whitespace-nowrap">
                          {formatTime(row.lastCheckOutAt)}
                        </td>
                        <td className="py-3 pr-4 text-[#687385] tabular-nums">
                          {sessionCount}
                        </td>
                        <td className="py-3 text-[#18212F] tabular-nums whitespace-nowrap">
                          {row.totalWorkedMinutes > 0
                            ? formatMinutes(row.totalWorkedMinutes)
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
