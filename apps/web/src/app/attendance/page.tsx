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
  useSubmitCorrectionRequestMutation,
  useVerifyQrScanMutation,
} from '@/features/attendance/attendance.api';
import { QrScannerModal } from '@/features/attendance/QrScannerModal';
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

  const [verifyQrScan, { isLoading: isMutating }] = useVerifyQrScanMutation();
  const [qrModalType, setQrModalType] = useState<'IN' | 'OUT' | null>(null);
  const [qrTokenInput, setQrTokenInput] = useState('');
  const autoVerifiedRef = React.useRef(false);
  const [submitCorrection, { isLoading: isSubmittingCorrection }] =
    useSubmitCorrectionRequestMutation();

  const [correctionTarget, setCorrectionTarget] = useState<{
    attendanceId: string;
    dateLabel: string;
    dateIso: string;
  } | null>(null);
  const [corrEventType, setCorrEventType] = useState<'IN' | 'OUT'>('OUT');
  const [corrTime, setCorrTime] = useState('18:00');
  const [corrReason, setCorrReason] = useState('');

  const todayRecord = useMemo(() => {
    if (!todayRecords || todayRecords.length === 0) return null;
    return todayRecords[0];
  }, [todayRecords]);

  const currentState: AttendanceState = todayRecord?.currentState ?? 'NOT_CHECKED_IN';
  const todayEvents = todayRecord?.events ?? [];
  const breakMinutes = useMemo(() => calculateBreakMinutes(todayEvents), [todayEvents]);
  const workedMinutes = todayRecord?.totalWorkedMinutes ?? 0;

  const nextEventType: 'IN' | 'OUT' = currentState === 'CHECKED_IN' ? 'OUT' : 'IN';

  function getOptionalCoords(): Promise<{ latitude?: number; longitude?: number }> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return Promise.resolve({});
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }),
        () => resolve({}),
        { timeout: 3000, maximumAge: 60000 },
      );
    });
  }

  React.useEffect(() => {
    if (!user || isTodayLoading || autoVerifiedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const qrParam = params.get('qr');
    if (!qrParam) return;
    autoVerifiedRef.current = true;
    const deviceFingerprint = `${navigator.platform}-${navigator.language}`;
    getOptionalCoords().then((coords) =>
      verifyQrScan({
        qrToken: qrParam.trim(),
        eventType: nextEventType,
        ...coords,
        deviceFingerprint,
        deviceName: navigator.userAgent.slice(0, 60),
      })
        .unwrap()
        .then((result) => {
          const timeLabel = formatTime(result.event.occurredAt);
          setActionSuccess(
            nextEventType === 'IN'
              ? `QR Verified: Checked in at ${timeLabel}.`
              : `QR Verified: Checked out at ${timeLabel}.`,
          );
          window.history.replaceState({}, '', '/attendance');
        })
        .catch((err) => {
          setActionError(extractApiErrorMessage(err, 'QR verification failed.'));
        }),
    );
  }, [user, isTodayLoading, nextEventType, verifyQrScan]);

  async function handleOpenScanner() {
    setActionError(null);
    setActionSuccess(null);
    setQrTokenInput('');
    setQrModalType(nextEventType);
  }

  async function submitQrToken(token: string) {
    if (!qrModalType) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      const deviceFingerprint =
        typeof navigator !== 'undefined'
          ? `${navigator.platform}-${navigator.language}`
          : 'web-client';
      const coords = await getOptionalCoords();
      const result = await verifyQrScan({
        qrToken: token,
        eventType: qrModalType,
        ...coords,
        deviceFingerprint,
        deviceName: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 60) : 'Web',
      }).unwrap();
      const timeLabel = formatTime(result.event.occurredAt);
      setActionSuccess(
        qrModalType === 'IN'
          ? `QR Verified: Checked in at ${timeLabel}.`
          : `QR Verified: Checked out at ${timeLabel}.`,
      );
      setQrModalType(null);
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'QR verification failed.'));
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  async function handleCorrectionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!correctionTarget) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      const occurredAt = new Date(`${correctionTarget.dateIso}T${corrTime}:00.000Z`).toISOString();
      await submitCorrection({
        attendanceId: correctionTarget.attendanceId,
        requestedEventType: corrEventType,
        requestedOccurredAt: occurredAt,
        reason: corrReason,
      }).unwrap();
      setActionSuccess(`Correction request submitted for ${correctionTarget.dateLabel}.`);
      setCorrectionTarget(null);
      setCorrReason('');
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to submit correction request.'));
    }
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
                disabled={isMutating}
                onClick={handleOpenScanner}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {isMutating
                  ? 'Verifying...'
                  : nextEventType === 'IN'
                    ? 'Scan Office QR (Check In)'
                    : 'Scan Office QR (Check Out)'}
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
                    <th className="py-2.5 pr-4">Worked Duration</th>
                    <th className="py-2.5">Action</th>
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
                        <td className="py-3 pr-4 text-[#18212F] tabular-nums whitespace-nowrap">
                          {row.totalWorkedMinutes > 0
                            ? formatMinutes(row.totalWorkedMinutes)
                            : '—'}
                        </td>
                        <td className="py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setCorrectionTarget({
                                attendanceId: row.id,
                                dateLabel: formatDate(row.attendanceDate),
                                dateIso: row.attendanceDate.slice(0, 10),
                              })
                            }
                            className="text-[12px] font-medium text-[#244C68] hover:underline"
                          >
                            Request Correction
                          </button>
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

      {qrModalType && (
        <QrScannerModal
          eventType={qrModalType}
          isSubmitting={isMutating}
          onScanSuccess={submitQrToken}
          onClose={() => setQrModalType(null)}
        />
      )}

      {correctionTarget && (
        <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg w-full max-w-md p-5 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#18212F]">
              Request Attendance Correction ({correctionTarget.dateLabel})
            </h3>
            <form onSubmit={handleCorrectionSubmit} className="space-y-3">
              <div>
                <label className="block text-[12px] text-[#687385] mb-1">Event Type</label>
                <select
                  value={corrEventType}
                  onChange={(e) => setCorrEventType(e.target.value as 'IN' | 'OUT')}
                  className="w-full px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
                >
                  <option value="IN">IN (Check In)</option>
                  <option value="OUT">OUT (Check Out)</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] text-[#687385] mb-1">Time (UTC)</label>
                <input
                  type="time"
                  required
                  value={corrTime}
                  onChange={(e) => setCorrTime(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#687385] mb-1">Reason</label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  placeholder="Explain why this correction is needed..."
                  value={corrReason}
                  onChange={(e) => setCorrReason(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCorrectionTarget(null)}
                  className="px-3.5 py-2 text-[13px] font-medium border border-[#E5E8EC] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCorrection}
                  className="px-4 py-2 text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] rounded-md hover:bg-[#193B52] disabled:opacity-50"
                >
                  {isSubmittingCorrection ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
