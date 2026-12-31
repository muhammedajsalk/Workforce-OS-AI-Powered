'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  History,
  Search,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import {
  AttendanceState,
  useDecideCorrectionRequestMutation,
  useListAllAttendanceQuery,
  useListAttendanceAuditQuery,
  useListCorrectionRequestsQuery,
} from '@/features/attendance/attendance.api';
import {
  extractApiErrorMessage,
  formatDate,
  formatMinutes,
  formatTime,
} from '@/features/attendance/attendance.utils';
import { useAppSelector } from '@/store/hooks';

type TabKey = 'overview' | 'corrections' | 'audit';

export default function ManageAttendancePage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();

  const isAdmin = user?.role === 'admin';
  const isAuthorized = user?.role === 'admin' || user?.role === 'hr_manager';

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [stateFilter, setStateFilter] = useState<AttendanceState | ''>('');
  const [missingCheckOut, setMissingCheckOut] = useState(false);
  const [correctionStatus, setCorrectionStatus] = useState('PENDING');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user && !isAuthorized) {
      router.replace('/attendance');
    }
  }, [user, isAuthorized, router]);

  const { data: orgRecords, isLoading: isOrgLoading } = useListAllAttendanceQuery(
    {
      search: search || undefined,
      from: fromDate || undefined,
      to: toDate || undefined,
      state: stateFilter || undefined,
      missingCheckOut,
    },
    { skip: !isAuthorized },
  );

  const { data: corrections, isLoading: isCorrectionsLoading } = useListCorrectionRequestsQuery(
    { status: correctionStatus || undefined },
    { skip: !isAuthorized || activeTab !== 'corrections' },
  );

  const { data: auditLogs, isLoading: isAuditLoading } = useListAttendanceAuditQuery(undefined, {
    skip: !isAdmin || activeTab !== 'audit',
  });

  const [decideCorrection, { isLoading: isDeciding }] = useDecideCorrectionRequestMutation();

  async function handleDecision(id: string, decision: 'APPROVED' | 'REJECTED') {
    setFeedback(null);
    setErrorMsg(null);
    try {
      await decideCorrection({ id, decision }).unwrap();
      setFeedback(`Correction request ${decision.toLowerCase()} successfully.`);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to process correction decision.'));
    }
  }

  function handleExportCsv() {
    if (!orgRecords || orgRecords.length === 0) return;
    const headers = ['Date', 'Employee Code', 'Employee Name', 'Department', 'State', 'First In', 'Last Out', 'Worked Minutes'];
    const rows = orgRecords.map((r) => [
      r.attendanceDate.slice(0, 10),
      r.employee.employeeCode,
      `${r.employee.firstName} ${r.employee.lastName}`,
      r.employee.department?.name ?? '—',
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
    a.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (!user || !isAuthorized) return null;

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="Attendance Management"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E8EC] pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-[13px] font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[#244C68] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8]'
              }`}
            >
              <Users className="w-4 h-4" />
              Organization Attendance
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('corrections')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-[13px] font-medium transition-colors ${
                activeTab === 'corrections'
                  ? 'bg-[#244C68] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8]'
              }`}
            >
              <FileText className="w-4 h-4" />
              Correction Requests
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-[13px] font-medium transition-colors ${
                  activeTab === 'audit'
                    ? 'bg-[#244C68] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8]'
                }`}
              >
                <History className="w-4 h-4" />
                Audit History
              </button>
            )}
          </div>

          {activeTab === 'overview' && (
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!orgRecords || orgRecords.length === 0}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-[13px] font-medium bg-[#FFFFFF] text-[#18212F] border border-[#E5E8EC] hover:bg-[#F6F7F8] disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          )}
        </div>

        {feedback && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#EEF7F3] border border-[#CBE5D8] text-[#18845B] text-[13px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeTab === 'overview' && (
          <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-[#687385] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search employee name, code, email..."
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
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value as AttendanceState | '')}
                className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
              >
                <option value="">All States</option>
                <option value="CHECKED_IN">Checked In</option>
                <option value="CHECKED_OUT">Checked Out</option>
                <option value="NOT_CHECKED_IN">Not Checked In</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-[13px] text-[#18212F]">
              <input
                type="checkbox"
                checked={missingCheckOut}
                onChange={(e) => setMissingCheckOut(e.target.checked)}
                className="rounded border-[#E5E8EC]"
              />
              Show missing check-outs only
            </label>

            {isOrgLoading ? (
              <p className="text-[13px] text-[#687385]">Loading organization attendance...</p>
            ) : !orgRecords || orgRecords.length === 0 ? (
              <p className="text-[13px] text-[#687385]">No attendance records match your filters.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Employee</th>
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 pr-4">State</th>
                      <th className="py-2.5 pr-4">First In</th>
                      <th className="py-2.5 pr-4">Last Out</th>
                      <th className="py-2.5">Worked</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EC]">
                    {orgRecords.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 pr-4 whitespace-nowrap">{formatDate(row.attendanceDate)}</td>
                        <td className="py-3 pr-4">
                          <span className="font-medium text-[#18212F]">
                            {row.employee.firstName} {row.employee.lastName}
                          </span>
                          <span className="block text-[12px] text-[#687385]">
                            {row.employee.employeeCode}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#687385]">
                          {row.employee.department?.name ?? '—'}
                        </td>
                        <td className="py-3 pr-4">{row.currentState}</td>
                        <td className="py-3 pr-4 tabular-nums">{formatTime(row.firstCheckInAt)}</td>
                        <td className="py-3 pr-4 tabular-nums">{formatTime(row.lastCheckOutAt)}</td>
                        <td className="py-3 tabular-nums">
                          {row.totalWorkedMinutes > 0 ? formatMinutes(row.totalWorkedMinutes) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'corrections' && (
          <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-[#18212F]">Correction Requests</h3>
              <select
                value={correctionStatus}
                onChange={(e) => setCorrectionStatus(e.target.value)}
                className="px-3 py-1.5 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
              >
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="">All</option>
              </select>
            </div>

            {isCorrectionsLoading ? (
              <p className="text-[13px] text-[#687385]">Loading correction requests...</p>
            ) : !corrections || corrections.length === 0 ? (
              <p className="text-[13px] text-[#687385]">No correction requests found.</p>
            ) : (
              <div className="space-y-3">
                {corrections.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-md border border-[#E5E8EC] bg-[#F6F7F8]/50 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1 text-[13px]">
                      <div className="font-medium text-[#18212F]">
                        {req.employee.firstName} {req.employee.lastName} ({req.employee.employeeCode})
                      </div>
                      <div className="text-[#687385]">
                        Date: {formatDate(req.attendance.attendanceDate)} · Requested:{' '}
                        <span className="font-medium text-[#18212F]">{req.requestedEventType}</span>{' '}
                        at {formatTime(req.requestedOccurredAt)}
                      </div>
                      <div className="text-[#18212F]">Reason: {req.reason}</div>
                    </div>

                    {req.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isDeciding}
                          onClick={() => handleDecision(req.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-[#18845B] text-[#FFFFFF] hover:opacity-90 disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isDeciding}
                          onClick={() => handleDecision(req.id, 'REJECTED')}
                          className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-[#C44545] text-[#FFFFFF] hover:opacity-90 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[12px] font-medium text-[#687385]">{req.status}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'audit' && isAdmin && (
          <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#18212F]">Attendance Audit History</h3>
            {isAuditLoading ? (
              <p className="text-[13px] text-[#687385]">Loading audit logs...</p>
            ) : !auditLogs || auditLogs.length === 0 ? (
              <p className="text-[13px] text-[#687385]">No audit events recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                      <th className="py-2.5 pr-4">Timestamp</th>
                      <th className="py-2.5 pr-4">Actor</th>
                      <th className="py-2.5 pr-4">Action</th>
                      <th className="py-2.5 pr-4">Employee</th>
                      <th className="py-2.5">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EC]">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 pr-4 whitespace-nowrap text-[#687385]">
                          {formatDate(log.createdAt)} {formatTime(log.createdAt)}
                        </td>
                        <td className="py-3 pr-4">{log.actor.email}</td>
                        <td className="py-3 pr-4 font-medium">{log.action}</td>
                        <td className="py-3 pr-4">
                          {log.attendance.employee.firstName} {log.attendance.employee.lastName}
                        </td>
                        <td className="py-3 text-[#687385]">{log.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
