'use client';

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from 'lucide-react';

export interface DepartmentAttendanceRow {
  department: string;
  manager: string;
  headcount: number;
  present: number;
  absent: number;
  late: number;
  rate: number;
}

export interface TrendPoint {
  day: string;
  rate: number;
}

export interface PendingApprovalItem {
  id: string;
  requester: string;
  department: string;
  type: 'Attendance Correction' | 'Leave Request';
  submittedAt: string;
  status: 'Pending';
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

interface AdminDashboardProps {
  kpis?: {
    totalEmployees: number;
    presentToday: number;
    absentToday: number;
    lateArrivals: number;
  };
  departments?: DepartmentAttendanceRow[];
  trend?: TrendPoint[];
  approvals?: PendingApprovalItem[];
  activities?: ActivityItem[];
}

const DEFAULT_KPIS = {
  totalEmployees: 248,
  presentToday: 226,
  absentToday: 12,
  lateArrivals: 10,
};

const DEFAULT_DEPARTMENTS: DepartmentAttendanceRow[] = [
  { department: 'Engineering', manager: 'R. Nair', headcount: 84, present: 79, absent: 3, late: 2, rate: 94.0 },
  { department: 'Product & Design', manager: 'S. Menon', headcount: 32, present: 30, absent: 1, late: 1, rate: 93.8 },
  { department: 'Operations', manager: 'A. Verma', headcount: 56, present: 50, absent: 3, late: 3, rate: 89.3 },
  { department: 'Sales & Success', manager: 'K. Patel', headcount: 48, present: 42, absent: 4, late: 2, rate: 87.5 },
  { department: 'People & Finance', manager: 'M. Thomas', headcount: 28, present: 25, absent: 1, late: 2, rate: 89.3 },
];

const DEFAULT_TREND: TrendPoint[] = [
  { day: 'Mon', rate: 92.4 },
  { day: 'Tue', rate: 93.8 },
  { day: 'Wed', rate: 91.5 },
  { day: 'Thu', rate: 94.2 },
  { day: 'Fri', rate: 90.7 },
  { day: 'Sat', rate: 88.9 },
  { day: 'Today', rate: 91.1 },
];

const DEFAULT_APPROVALS: PendingApprovalItem[] = [
  {
    id: 'APR-104',
    requester: 'Aisha Khan',
    department: 'Engineering',
    type: 'Attendance Correction',
    submittedAt: '25 mins ago',
    status: 'Pending',
  },
  {
    id: 'APR-103',
    requester: 'Vikram Rao',
    department: 'Operations',
    type: 'Leave Request',
    submittedAt: '1 hour ago',
    status: 'Pending',
  },
  {
    id: 'APR-102',
    requester: 'Neha Sharma',
    department: 'Sales & Success',
    type: 'Attendance Correction',
    submittedAt: '3 hours ago',
    status: 'Pending',
  },
];

const DEFAULT_ACTIVITIES: ActivityItem[] = [
  {
    id: 'ACT-1',
    actor: 'HR Manager',
    action: 'Updated employee status',
    target: 'EMP-118 (On Leave)',
    timestamp: '10:42 AM',
  },
  {
    id: 'ACT-2',
    actor: 'System',
    action: 'Completed morning attendance sync',
    target: '248 active records',
    timestamp: '09:30 AM',
  },
  {
    id: 'ACT-3',
    actor: 'Department Manager',
    action: 'Approved correction request',
    target: 'Engineering — 2 records',
    timestamp: '09:15 AM',
  },
  {
    id: 'ACT-4',
    actor: 'Admin',
    action: 'Updated late arrival threshold',
    target: 'Organization Policy (15m)',
    timestamp: 'Yesterday',
  },
];

export function AdminDashboard({
  kpis = DEFAULT_KPIS,
  departments = DEFAULT_DEPARTMENTS,
  trend = DEFAULT_TREND,
  approvals = DEFAULT_APPROVALS,
  activities = DEFAULT_ACTIVITIES,
}: AdminDashboardProps) {
  const attendanceRate = ((kpis.presentToday / kpis.totalEmployees) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
            Organization Overview
          </h2>
          <p className="text-[13px] text-[#687385] mt-1">
            Real-time workforce attendance, department health, and pending operational approvals.
          </p>
        </div>
        <div className="text-[12px] text-[#687385] tabular-nums">
          Overall attendance rate:{' '}
          <span className="font-semibold text-[#18212F]">{attendanceRate}%</span>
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
            {kpis.totalEmployees}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Active organization headcount</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Present Today</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {kpis.presentToday}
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
            {kpis.absentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Includes approved leave</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Late Arrivals</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {kpis.lateArrivals}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Past 09:15 AM threshold</p>
        </div>
      </section>

      {/* Main Grid: Trend Chart + Department Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Attendance Trend Chart */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-[#18212F]">Attendance Trend</h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              7-day organization attendance rate (%)
            </p>
          </div>

          <div className="mt-6 h-[200px] flex items-end gap-3 pt-4 border-t border-[#E5E8EC]">
            {trend.map((point) => (
              <div key={point.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-medium text-[#18212F] tabular-nums">
                  {point.rate.toFixed(0)}%
                </span>
                <div className="w-full max-w-[32px] bg-[#F6F7F8] rounded-[6px] h-[130px] flex items-end overflow-hidden border border-[#E5E8EC]">
                  <div
                    className="w-full bg-[#244C68] rounded-t-[4px] transition-all"
                    style={{ height: `${Math.max(10, Math.min(100, point.rate))}%` }}
                    title={`${point.day}: ${point.rate}%`}
                  />
                </div>
                <span className="text-[11px] text-[#687385]">{point.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Attendance Overview */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">
              Department Attendance Overview
            </h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Daily breakdown across organization departments
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-3">Manager</th>
                  <th className="py-2.5 px-3 text-right">Headcount</th>
                  <th className="py-2.5 px-3 text-right">Present</th>
                  <th className="py-2.5 px-3 text-right">Absent</th>
                  <th className="py-2.5 px-3 text-right">Late</th>
                  <th className="py-2.5 px-4 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                {departments.map((row) => (
                  <tr key={row.department} className="hover:bg-[#F6F7F8]/60">
                    <td className="py-3 px-4 font-medium text-[#18212F]">{row.department}</td>
                    <td className="py-3 px-3 text-[#687385]">{row.manager}</td>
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
      </section>

      {/* Bottom Grid: Pending Approvals + Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Pending Approvals */}
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#18212F]">Pending Approvals</h3>
              <p className="text-[12px] text-[#687385] mt-0.5">
                Requests awaiting administrator or HR review
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[12px] font-medium bg-[#FEF7EC] text-[#B7791F] border border-[#F3DFC1] tabular-nums">
              <AlertTriangle className="w-3 h-3" />
              {approvals.length} pending
            </span>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {approvals.map((item) => (
              <li key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">
                    {item.requester}{' '}
                    <span className="font-normal text-[#687385]">· {item.department}</span>
                  </p>
                  <p className="text-[12px] text-[#687385] mt-0.5">
                    {item.type} · {item.submittedAt}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-[6px] text-[12px] font-medium bg-[#F6F7F8] text-[#18212F] border border-[#E5E8EC] shrink-0">
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent Organization Activities */}
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">
              Recent Organization Activities
            </h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Latest operational and audit events
            </p>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {activities.map((act) => (
              <li key={act.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] text-[#18212F]">
                    <span className="font-medium">{act.actor}</span> — {act.action}
                  </p>
                  <p className="text-[12px] text-[#687385] mt-0.5">{act.target}</p>
                </div>
                <span className="text-[12px] text-[#687385] tabular-nums shrink-0">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
