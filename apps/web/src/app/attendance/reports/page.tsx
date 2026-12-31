'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, BarChart3, Clock, Download, FileSpreadsheet } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { useGetAttendanceReportQuery } from '@/features/attendance/attendance.api';
import {
  extractApiErrorMessage,
  formatDate,
  formatMinutes,
  formatTime,
} from '@/features/attendance/attendance.utils';
import { useListDepartmentsQuery } from '@/features/departments/departments.api';
import { useAppSelector } from '@/store/hooks';

export default function AttendanceReportsPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();

  const isAdminOrHr = user?.role === 'admin' || user?.role === 'hr_manager';

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [page, setPage] = useState(1);

  const { data: deptData } = useListDepartmentsQuery(
    { page: 1, limit: 100 },
    { skip: !isAdminOrHr },
  );

  const { data, isLoading, error } = useGetAttendanceReportQuery(
    {
      from: fromDate || undefined,
      to: toDate || undefined,
      departmentId: departmentId || undefined,
      page,
      limit: 20,
    },
    { skip: !user },
  );

  function exportFile(format: 'csv' | 'xls') {
    if (!data?.records || data.records.length === 0) return;
    const headers = ['Date', 'Employee Code', 'Employee', 'Department', 'State', 'First In', 'Last Out', 'Worked Minutes'];
    const rows = data.records.map((r) => [
      r.attendanceDate.slice(0, 10),
      r.employee.employeeCode,
      `${r.employee.firstName} ${r.employee.lastName}`,
      r.employee.department?.name ?? '—',
      r.currentState,
      r.firstCheckInAt ?? '',
      r.lastCheckOutAt ?? '',
      String(r.totalWorkedMinutes),
    ]);
    const sep = format === 'csv' ? ',' : '\t';
    const content = [headers, ...rows]
      .map((row) => row.map((v) => `"${v}"`).join(sep))
      .join('\n');
    const mime =
      format === 'csv'
        ? 'text/csv;charset=utf-8;'
        : 'application/vnd.ms-excel;charset=utf-8;';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (!user) return null;

  const summary = data?.summary ?? {
    totalRecords: 0,
    totalWorkedMinutes: 0,
    incompleteInPage: 0,
  };
  const pagination = data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="Attendance Reports & Analytics"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {/* Filters & Export */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <span className="text-[12px] text-[#687385]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            {isAdminOrHr && (
              <select
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
              >
                <option value="">All Departments</option>
                {deptData?.items?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!data?.records?.length}
              onClick={() => exportFile('csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-medium border border-[#E5E8EC] hover:bg-[#F6F7F8] disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              disabled={!data?.records?.length}
              onClick={() => exportFile('xls')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel
            </button>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{extractApiErrorMessage(error, 'Failed to load attendance report.')}</span>
          </div>
        )}

        {/* Summary KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Total Records</span>
              <BarChart3 className="w-4 h-4" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
              {isLoading ? '...' : summary.totalRecords}
            </p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Total Worked Hours</span>
              <Clock className="w-4 h-4 text-[#244C68]" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#18212F]">
              {isLoading ? '...' : formatMinutes(summary.totalWorkedMinutes)}
            </p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-4">
            <div className="flex items-center justify-between text-[#687385] text-[12px]">
              <span>Incomplete Sessions (Page)</span>
              <Clock className="w-4 h-4 text-[#B7791F]" />
            </div>
            <p className="mt-2 text-[22px] font-semibold text-[#B7791F]">
              {isLoading ? '...' : summary.incompleteInPage}
            </p>
          </div>
        </section>

        {/* Department Breakdown (Admin / HR) */}
        {isAdminOrHr && data?.departmentBreakdown && data.departmentBreakdown.length > 0 && (
          <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-3">
            <h2 className="text-[16px] font-semibold text-[#18212F]">Department Comparison</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                    <th className="py-2 pr-4">Department</th>
                    <th className="py-2 pr-4">Records</th>
                    <th className="py-2 pr-4">Worked Hours</th>
                    <th className="py-2">Incomplete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC]">
                  {data.departmentBreakdown.map((d) => (
                    <tr key={d.departmentName}>
                      <td className="py-2.5 pr-4 font-medium text-[#18212F]">{d.departmentName}</td>
                      <td className="py-2.5 pr-4 tabular-nums">{d.records}</td>
                      <td className="py-2.5 pr-4 tabular-nums">{formatMinutes(d.workedMinutes)}</td>
                      <td className="py-2.5 tabular-nums">{d.incomplete}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Paginated Records */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#18212F]">Detailed Attendance Report</h2>
          {isLoading ? (
            <p className="text-[13px] text-[#687385]">Loading report...</p>
          ) : !data?.records || data.records.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No records found for the selected filters.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Employee</th>
                      <th className="py-2 pr-4">Department</th>
                      <th className="py-2 pr-4">State</th>
                      <th className="py-2 pr-4">First In</th>
                      <th className="py-2 pr-4">Last Out</th>
                      <th className="py-2">Worked</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EC]">
                    {data.records.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-4 whitespace-nowrap">{formatDate(r.attendanceDate)}</td>
                        <td className="py-2.5 pr-4 font-medium text-[#18212F]">
                          {r.employee.firstName} {r.employee.lastName}
                        </td>
                        <td className="py-2.5 pr-4 text-[#687385]">
                          {r.employee.department?.name ?? '—'}
                        </td>
                        <td className="py-2.5 pr-4">{r.currentState}</td>
                        <td className="py-2.5 pr-4 tabular-nums">{formatTime(r.firstCheckInAt)}</td>
                        <td className="py-2.5 pr-4 tabular-nums">{formatTime(r.lastCheckOutAt)}</td>
                        <td className="py-2.5 tabular-nums">
                          {r.totalWorkedMinutes > 0 ? formatMinutes(r.totalWorkedMinutes) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-[13px]">
                <span className="text-[#687385]">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-1.5 border border-[#E5E8EC] rounded-md disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1.5 border border-[#E5E8EC] rounded-md disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
}
