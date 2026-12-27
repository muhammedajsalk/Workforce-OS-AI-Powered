'use client';

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from 'lucide-react';

type MemberStatus = 'Present' | 'Late' | 'Absent' | 'On Leave';

interface TeamMemberRow {
  id: string;
  name: string;
  title: string;
  checkIn: string;
  checkOut: string;
  status: MemberStatus;
}

interface TeamTrendPoint {
  day: string;
  rate: number;
}

interface TeamApprovalItem {
  id: string;
  member: string;
  type: 'Attendance Correction' | 'Leave Request';
  detail: string;
  submittedAt: string;
}

const ASSIGNED_DEPARTMENT = 'Engineering';

const TEAM_KPIS = {
  teamSize: 24,
  presentToday: 21,
  absentToday: 2,
  lateArrivals: 1,
};

const TEAM_TREND: TeamTrendPoint[] = [
  { day: 'Mon', rate: 91.7 },
  { day: 'Tue', rate: 95.8 },
  { day: 'Wed', rate: 91.7 },
  { day: 'Thu', rate: 95.8 },
  { day: 'Fri', rate: 87.5 },
  { day: 'Sat', rate: 91.7 },
  { day: 'Today', rate: 87.5 },
];

const TEAM_MEMBERS: TeamMemberRow[] = [
  { id: 'EMP-101', name: 'Aisha Khan', title: 'Senior Backend Engineer', checkIn: '08:54 AM', checkOut: '—', status: 'Present' },
  { id: 'EMP-104', name: 'Rohan Kulkarni', title: 'Frontend Engineer', checkIn: '09:42 AM', checkOut: '—', status: 'Late' },
  { id: 'EMP-109', name: 'Divya Nair', title: 'QA Engineer', checkIn: '09:02 AM', checkOut: '—', status: 'Present' },
  { id: 'EMP-112', name: 'Karthik Rao', title: 'Platform Engineer', checkIn: '—', checkOut: '—', status: 'On Leave' },
  { id: 'EMP-115', name: 'Sneha Patel', title: 'Software Engineer', checkIn: '—', checkOut: '—', status: 'Absent' },
];

const TEAM_APPROVALS: TeamApprovalItem[] = [
  {
    id: 'APR-301',
    member: 'Aisha Khan',
    type: 'Attendance Correction',
    detail: 'Missed punch on 26 Dec (09:00 AM)',
    submittedAt: '25 mins ago',
  },
  {
    id: 'APR-302',
    member: 'Divya Nair',
    type: 'Leave Request',
    detail: 'Casual leave · 30 Dec (1 day)',
    submittedAt: '2 hours ago',
  },
];

function getStatusBadgeClass(status: MemberStatus): string {
  switch (status) {
    case 'Present':
      return 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]';
    case 'Late':
      return 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]';
    case 'Absent':
      return 'bg-[#FDF4F4] text-[#C44545] border-[#EBCACA]';
    case 'On Leave':
      return 'bg-[#F6F7F8] text-[#687385] border-[#E5E8EC]';
  }
}

export function DepartmentManagerDashboard() {
  const attendanceRate = ((TEAM_KPIS.presentToday / TEAM_KPIS.teamSize) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#244C68] mb-1">
            <span>Assigned Department: {ASSIGNED_DEPARTMENT}</span>
          </div>
          <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
            Team Attendance Overview
          </h2>
          <p className="text-[13px] text-[#687385] mt-1">
            Daily attendance status, trend, and pending approvals for {ASSIGNED_DEPARTMENT}.
          </p>
        </div>
        <div className="text-[12px] text-[#687385] tabular-nums">
          Today&apos;s team rate:{' '}
          <span className="font-semibold text-[#18212F]">{attendanceRate}%</span>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Team Size</span>
            <Users className="w-4 h-4 text-[#244C68]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {TEAM_KPIS.teamSize}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">{ASSIGNED_DEPARTMENT} members</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Present Today</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {TEAM_KPIS.presentToday}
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
            {TEAM_KPIS.absentToday}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">1 on leave, 1 unscheduled</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Late Arrivals</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {TEAM_KPIS.lateArrivals}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Past 09:15 AM threshold</p>
        </div>
      </section>

      {/* Team Attendance Trend + Pending Team Approvals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-[#18212F]">Team Attendance Trend</h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              7-day attendance rate for {ASSIGNED_DEPARTMENT} (%)
            </p>
          </div>

          <div className="mt-6 h-[190px] flex items-end gap-3 pt-4 border-t border-[#E5E8EC]">
            {TEAM_TREND.map((point) => (
              <div
                key={point.day}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="text-[11px] font-medium text-[#18212F] tabular-nums">
                  {point.rate.toFixed(0)}%
                </span>
                <div className="w-full max-w-[32px] bg-[#F6F7F8] rounded-[6px] h-[120px] flex items-end overflow-hidden border border-[#E5E8EC]">
                  <div
                    className="w-full bg-[#244C68] rounded-t-[4px]"
                    style={{ height: `${Math.max(10, Math.min(100, point.rate))}%` }}
                    title={`${point.day}: ${point.rate}%`}
                  />
                </div>
                <span className="text-[11px] text-[#687385]">{point.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#18212F]">Pending Team Approvals</h3>
              <p className="text-[12px] text-[#687385] mt-0.5">
                Requests from {ASSIGNED_DEPARTMENT} awaiting your review
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[12px] font-medium bg-[#FEF7EC] text-[#B7791F] border border-[#F3DFC1] tabular-nums">
              <AlertTriangle className="w-3 h-3" />
              {TEAM_APPROVALS.length} pending
            </span>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {TEAM_APPROVALS.map((item) => (
              <li key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">
                    {item.member}{' '}
                    <span className="font-normal text-[#687385]">· {item.type}</span>
                  </p>
                  <p className="text-[12px] text-[#687385] mt-0.5">{item.detail}</p>
                </div>
                <span className="text-[12px] text-[#687385] tabular-nums shrink-0">
                  {item.submittedAt}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Today's Team Attendance & Member Status */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E8EC]">
          <h3 className="text-[15px] font-semibold text-[#18212F]">
            Today&apos;s Team Attendance &amp; Member Status
          </h3>
          <p className="text-[12px] text-[#687385] mt-0.5">
            Live check-in and status for {ASSIGNED_DEPARTMENT} team members
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                <th className="py-2.5 px-4">Employee</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Check-in</th>
                <th className="py-2.5 px-3">Check-out</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
              {TEAM_MEMBERS.map((member) => (
                <tr key={member.id} className="hover:bg-[#F6F7F8]/60">
                  <td className="py-3 px-4 font-medium text-[#18212F]">
                    {member.name}{' '}
                    <span className="text-[12px] font-normal text-[#687385]">({member.id})</span>
                  </td>
                  <td className="py-3 px-3 text-[#687385]">{member.title}</td>
                  <td className="py-3 px-3 tabular-nums text-[#18212F]">{member.checkIn}</td>
                  <td className="py-3 px-3 tabular-nums text-[#687385]">{member.checkOut}</td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium border ${getStatusBadgeClass(
                        member.status,
                      )}`}
                    >
                      {member.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
