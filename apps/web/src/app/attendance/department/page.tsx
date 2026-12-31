'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Search,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import {
  useDecideDepartmentCorrectionRequestMutation,
  useListDepartmentAttendanceQuery,
  useListDepartmentCorrectionRequestsQuery,
} from '@/features/attendance/attendance.api';
import {
  calculateBreakMinutes,
  extractApiErrorMessage,
  formatDate,
  formatMinutes,
  formatTime,
} from '@/features/attendance/attendance.utils';
import { useAppSelector } from '@/store/hooks';

export default function DepartmentAttendancePage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();

  const isManager = user?.role === 'department_manager';

  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [missingCheckOut, setMissingCheckOut] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user && !isManager) {
      router.replace('/attendance');
    }
  }, [user, isManager, router]);

  const { data, isLoading, error } = useListDepartmentAttendanceQuery(
    {
      search: search || undefined,
      from: fromDate || undefined,
      to: toDate || undefined,
      missingCheckOut,
    },
    { skip: !isManager },
  );

  const { data: corrections } = useListDepartmentCorrectionRequestsQuery(
    { status: 'PENDING' },
    { skip: !isManager },
  );

  const [decideCorrection, { isLoading: isDeciding }] =
    useDecideDepartmentCorrectionRequestMutation();

  async function handleDecision(id: string, decision: 'APPROVED' | 'REJECTED') {
    setFeedback(null);
    setErrorMsg(null);
    try {
      await decideCorrection({ id, decision }).unwrap();
      setFeedback(`Correction request ${decision.toLowerCase()}.`);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to process decision.'));
    }
  }

  function handleExportCsv() {
    if (!data?.records || data.records.length === 0) return;
    const headers = ['Date', 'Code', 'Employee', 'State', 'First In', 'Last Out', 'Worked Minutes'];
    const rows = data.records.map((r) => [
      r.attendanceDate.slice(0, 10),
      r.employee.employeeCode,
      `${r.employee.firstName} ${r.employee.lastName}`,
      r.currentState,
      r.firstCheckInAt ?? '',
      r.lastCheckOutAt ?? '',
      String(r.totalWorkedMinutes),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `department-attendance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (!user || !isManager) return null;

  const summary = data?.summary ?? {
    teamSize: 0,
    presentCount: 0,
    absentCount: 0,
    incompleteCount: 0,
  };

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="Department Attendance"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {/* Team Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Team Size</span>
              <Users className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#18212F]">{summary.teamSize}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Present</span>
              <UserCheck className="w-4 h-4 text-[#18845B]" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#18845B]">{summary.presentCount}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Absent</span>
              <UserX className="w-4 h-4 text-[#C44545]" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#C44545]">{summary.absentCount}</p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Incomplete Sessions</span>
              <Clock className="w-4 h-4 text-[#B7791F]" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#B7791F]">
              {summary.incompleteCount}
            </p>
          </div>
        </section>

        {feedback && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#EEF7F3] border border-[#CBE5D8] text-[#18845B] text-[13px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {(errorMsg || error) && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg || extractApiErrorMessage(error, 'Failed to load department attendance.')}</span>
          </div>
        )}

        {/* Team Attendance Table */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[16px] font-semibold text-[#18212F]">Team Attendance</h2>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!data?.records || data.records.length === 0}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-[13px] font-medium border border-[#E5E8EC] hover:bg-[#F6F7F8] disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export Department Report
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#687385] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search team member..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
              />
            </div>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-[13px] text-[#18212F]">
            <input
              type="checkbox"
              checked={missingCheckOut}
              onChange={(e) => setMissingCheckOut(e.target.checked)}
              className="rounded border-[#E5E8EC]"
            />
            Show incomplete sessions only
          </label>

          {isLoading ? (
            <p className="text-[13px] text-[#687385]">Loading team attendance...</p>
          ) : !data?.records || data.records.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No attendance records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Employee</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">First In</th>
                    <th className="py-2.5 pr-4">Last Out</th>
                    <th className="py-2.5 pr-4">Break</th>
                    <th className="py-2.5">Working Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC]">
                  {data.records.map((row) => {
                    const breakMins = calculateBreakMinutes(row.events);
                    return (
                      <tr key={row.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 pr-4 whitespace-nowrap">{formatDate(row.attendanceDate)}</td>
                        <td className="py-3 pr-4 font-medium text-[#18212F]">
                          {row.employee.firstName} {row.employee.lastName}
                        </td>
                        <td className="py-3 pr-4">{row.currentState}</td>
                        <td className="py-3 pr-4 tabular-nums">{formatTime(row.firstCheckInAt)}</td>
                        <td className="py-3 pr-4 tabular-nums">{formatTime(row.lastCheckOutAt)}</td>
                        <td className="py-3 pr-4 tabular-nums">{formatMinutes(breakMins)}</td>
                        <td className="py-3 tabular-nums">
                          {row.totalWorkedMinutes > 0 ? formatMinutes(row.totalWorkedMinutes) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Department Correction Requests */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-3">
          <h2 className="text-[16px] font-semibold text-[#18212F]">
            Pending Department Correction Requests
          </h2>
          {!corrections || corrections.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No pending correction requests.</p>
          ) : (
            <div className="space-y-3">
              {corrections.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-md border border-[#E5E8EC] bg-[#F6F7F8]/50 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="text-[13px] space-y-1">
                    <div className="font-medium text-[#18212F]">
                      {req.employee.firstName} {req.employee.lastName} ({req.employee.employeeCode})
                    </div>
                    <div className="text-[#687385]">
                      {formatDate(req.attendance.attendanceDate)} · {req.requestedEventType} at{' '}
                      {formatTime(req.requestedOccurredAt)}
                    </div>
                    <div className="text-[#18212F]">Reason: {req.reason}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isDeciding}
                      onClick={() => handleDecision(req.id, 'APPROVED')}
                      className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-[#18845B] text-[#FFFFFF] disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isDeciding}
                      onClick={() => handleDecision(req.id, 'REJECTED')}
                      className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-[#C44545] text-[#FFFFFF] disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
