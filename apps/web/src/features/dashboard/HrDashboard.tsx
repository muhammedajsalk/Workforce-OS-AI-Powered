'use client';

import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';

interface AttendanceException {
  id: string;
  employee: string;
  department: string;
  type: 'Late Arrival' | 'Missing Check-out';
  detail: string;
}

interface HrRequestItem {
  id: string;
  employee: string;
  department: string;
  requestType: 'Attendance Correction' | 'Leave Request';
  summary: string;
  submittedAt: string;
}

interface EmployeeUpdateItem {
  id: string;
  employee: string;
  change: string;
  timestamp: string;
}

interface DepartmentRow {
  department: string;
  headcount: number;
  present: number;
  absent: number;
  late: number;
  rate: number;
}

const DEFAULT_KPIS = {
  totalEmployees: 248,
  presentToday: 226,
  absentToday: 12,
  lateArrivals: 10,
};

const DEFAULT_EXCEPTIONS: AttendanceException[] = [
  {
    id: 'EXC-1',
    employee: 'Rohan Kulkarni',
    department: 'Engineering',
    type: 'Late Arrival',
    detail: 'Checked in at 09:42 AM (+27m)',
  },
  {
    id: 'EXC-2',
    employee: 'Meera Nair',
    department: 'Operations',
    type: 'Missing Check-out',
    detail: 'No check-out recorded for yesterday',
  },
  {
    id: 'EXC-3',
    employee: 'Arjun Das',
    department: 'Sales & Success',
    type: 'Late Arrival',
    detail: 'Checked in at 09:31 AM (+16m)',
  },
];

const DEFAULT_REQUESTS: HrRequestItem[] = [
  {
    id: 'REQ-201',
    employee: 'Aisha Khan',
    department: 'Engineering',
    requestType: 'Attendance Correction',
    summary: 'Missed biometric punch on 26 Dec',
    submittedAt: '25 mins ago',
  },
  {
    id: 'REQ-200',
    employee: 'Vikram Rao',
    department: 'Operations',
    requestType: 'Leave Request',
    summary: 'Annual leave · 29–30 Dec (2 days)',
    submittedAt: '1 hour ago',
  },
  {
    id: 'REQ-199',
    employee: 'Neha Sharma',
    department: 'Sales & Success',
    requestType: 'Attendance Correction',
    summary: 'Client site visit check-in adjustment',
    submittedAt: '3 hours ago',
  },
];

const DEFAULT_UPDATES: EmployeeUpdateItem[] = [
  {
    id: 'UPD-1',
    employee: 'Kavya Menon (EMP-248)',
    change: 'Onboarded · Product & Design',
    timestamp: 'Today, 10:15 AM',
  },
  {
    id: 'UPD-2',
    employee: 'Siddharth Verma (EMP-118)',
    change: 'Status changed to On Leave',
    timestamp: 'Today, 09:20 AM',
  },
  {
    id: 'UPD-3',
    employee: 'Priya Iyer (EMP-094)',
    change: 'Transferred to Engineering',
    timestamp: 'Yesterday',
  },
];

const DEFAULT_DEPARTMENTS: DepartmentRow[] = [
  { department: 'Engineering', headcount: 84, present: 79, absent: 3, late: 2, rate: 94.0 },
  { department: 'Product & Design', headcount: 32, present: 30, absent: 1, late: 1, rate: 93.8 },
  { department: 'Operations', headcount: 56, present: 50, absent: 3, late: 3, rate: 89.3 },
  { department: 'Sales & Success', headcount: 48, present: 42, absent: 4, late: 2, rate: 87.5 },
  { department: 'People & Finance', headcount: 28, present: 25, absent: 1, late: 2, rate: 89.3 },
];

export function HrDashboard() {
  const attendanceRate = ((DEFAULT_KPIS.presentToday / DEFAULT_KPIS.totalEmployees) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
            HR Operations
          </h2>
          <p className="text-[13px] text-[#687385] mt-1">
            Daily attendance exceptions, correction queues, and employee lifecycle updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] rounded-[7px] transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px] transition-colors"
          >
            <Clock className="w-3.5 h-3.5 text-[#687385]" />
            <span>Review Corrections</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px] transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[#687385]" />
            <span>Upload Policy</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Total Employees</span>
            <Users className="w-4 h-4 text-[#244C68]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {DEFAULT_KPIS.totalEmployees}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Active organization headcount</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Present Today</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {DEFAULT_KPIS.presentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#18845B] tabular-nums">
            {attendanceRate}% checked in
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Absent Today</span>
            <XCircle className="w-4 h-4 text-[#C44545]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {DEFAULT_KPIS.absentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Includes approved leave</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Late Arrivals</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {DEFAULT_KPIS.lateArrivals}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Past 09:15 AM threshold</p>
        </div>
      </section>

      {/* Attendance Exceptions + Pending Corrections & Leave */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#18212F]">Attendance Exceptions</h3>
              <p className="text-[12px] text-[#687385] mt-0.5">
                Late arrivals and missing check-outs requiring follow-up
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[12px] font-medium bg-[#FDF4F4] text-[#C44545] border border-[#EBCACA] tabular-nums">
              <AlertCircle className="w-3 h-3" />
              {DEFAULT_EXCEPTIONS.length} flagged
            </span>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {DEFAULT_EXCEPTIONS.map((exc) => (
              <li key={exc.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">
                    {exc.employee}{' '}
                    <span className="font-normal text-[#687385]">· {exc.department}</span>
                  </p>
                  <p className="text-[12px] text-[#687385] mt-0.5">{exc.detail}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium shrink-0 border ${
                    exc.type === 'Missing Check-out'
                      ? 'bg-[#FDF4F4] text-[#C44545] border-[#EBCACA]'
                      : 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]'
                  }`}
                >
                  {exc.type}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">
              Pending Corrections &amp; Leave Requests
            </h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Employee requests awaiting HR approval
            </p>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {DEFAULT_REQUESTS.map((req) => (
              <li key={req.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">
                    {req.employee}{' '}
                    <span className="font-normal text-[#687385]">· {req.department}</span>
                  </p>
                  <p className="text-[12px] text-[#687385] mt-0.5">
                    {req.requestType} — {req.summary}
                  </p>
                </div>
                <span className="text-[12px] text-[#687385] tabular-nums shrink-0">
                  {req.submittedAt}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Department Attendance Overview + Recent Employee Updates */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">
              Department Attendance Overview
            </h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Today&apos;s attendance summary by department
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-3 text-right">Headcount</th>
                  <th className="py-2.5 px-3 text-right">Present</th>
                  <th className="py-2.5 px-3 text-right">Absent</th>
                  <th className="py-2.5 px-3 text-right">Late</th>
                  <th className="py-2.5 px-4 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                {DEFAULT_DEPARTMENTS.map((row) => (
                  <tr key={row.department} className="hover:bg-[#F6F7F8]/60">
                    <td className="py-3 px-4 font-medium text-[#18212F]">{row.department}</td>
                    <td className="py-3 px-3 text-right tabular-nums">{row.headcount}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#18845B] font-medium">
                      {row.present}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#C44545]">
                      {row.absent}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#B7791F]">
                      {row.late}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-medium text-[#18212F]">
                      {row.rate.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">Recent Employee Updates</h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Onboarding, status, and department changes
            </p>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {DEFAULT_UPDATES.map((item) => (
              <li key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">{item.employee}</p>
                  <p className="text-[12px] text-[#687385] mt-0.5">{item.change}</p>
                </div>
                <span className="text-[12px] text-[#687385] tabular-nums shrink-0">
                  {item.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
