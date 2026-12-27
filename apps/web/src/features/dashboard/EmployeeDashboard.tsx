'use client';

import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  XCircle,
} from 'lucide-react';

type AttendanceState = 'not_checked_in' | 'checked_in' | 'checked_out';

interface HistoryRow {
  date: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: 'Present' | 'Late' | 'Absent';
}

interface MyRequestItem {
  id: string;
  type: 'Leave Request' | 'Attendance Correction';
  summary: string;
  status: 'Pending' | 'Approved';
}

const MONTHLY_SUMMARY = {
  present: 19,
  absent: 1,
  late: 2,
};

const ATTENDANCE_HISTORY: HistoryRow[] = [
  { date: '26 Dec 2026', checkIn: '08:56 AM', checkOut: '05:42 PM', hours: '8h 46m', status: 'Present' },
  { date: '25 Dec 2026', checkIn: '09:24 AM', checkOut: '06:05 PM', hours: '8h 41m', status: 'Late' },
  { date: '24 Dec 2026', checkIn: '08:51 AM', checkOut: '05:35 PM', hours: '8h 44m', status: 'Present' },
  { date: '23 Dec 2026', checkIn: '—', checkOut: '—', hours: '0h 00m', status: 'Absent' },
  { date: '22 Dec 2026', checkIn: '09:00 AM', checkOut: '05:48 PM', hours: '8h 48m', status: 'Present' },
];

const MY_REQUESTS: MyRequestItem[] = [
  {
    id: 'REQ-401',
    type: 'Attendance Correction',
    summary: '25 Dec · Client call delayed check-in',
    status: 'Pending',
  },
  {
    id: 'REQ-398',
    type: 'Leave Request',
    summary: '23 Dec · Sick leave (1 day)',
    status: 'Approved',
  },
];

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function EmployeeDashboard() {
  const [attendanceState, setAttendanceState] = useState<AttendanceState>('not_checked_in');
  const [checkInTime, setCheckInTime] = useState<string>('—');
  const [checkOutTime, setCheckOutTime] = useState<string>('—');

  function handleCheckIn() {
    setCheckInTime(formatCurrentTime());
    setAttendanceState('checked_in');
  }

  function handleCheckOut() {
    setCheckOutTime(formatCurrentTime());
    setAttendanceState('checked_out');
  }

  const statusLabel =
    attendanceState === 'checked_in'
      ? 'Checked In'
      : attendanceState === 'checked_out'
        ? 'Checked Out'
        : 'Not Checked In';

  const statusBadgeClass =
    attendanceState === 'checked_in'
      ? 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]'
      : attendanceState === 'checked_out'
        ? 'bg-[#F6F7F8] text-[#18212F] border-[#E5E8EC]'
        : 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
          My Attendance
        </h2>
        <p className="text-[13px] text-[#687385] mt-1">
          Check in for today, review your monthly summary, and track your requests.
        </p>
      </div>

      {/* Today's Attendance & Check-In / Check-Out */}
      <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-[16px] font-semibold text-[#18212F]">Today&apos;s Status</h3>
              <span
                className={`px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium border ${statusBadgeClass}`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-6 text-[13px]">
              <div>
                <span className="text-[#687385]">Check-in: </span>
                <span className="font-medium text-[#18212F] tabular-nums">{checkInTime}</span>
              </div>
              <div>
                <span className="text-[#687385]">Check-out: </span>
                <span className="font-medium text-[#18212F] tabular-nums">{checkOutTime}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {attendanceState === 'not_checked_in' && (
              <button
                type="button"
                onClick={handleCheckIn}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#244C68] hover:bg-[#193B52] text-[#FFFFFF] text-[14px] font-medium rounded-[7px] transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Check In</span>
              </button>
            )}

            {attendanceState === 'checked_in' && (
              <button
                type="button"
                onClick={handleCheckOut}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#244C68] hover:bg-[#193B52] text-[#FFFFFF] text-[14px] font-medium rounded-[7px] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Check Out</span>
              </button>
            )}

            {attendanceState === 'checked_out' && (
              <span className="text-[13px] font-medium text-[#18845B] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Completed for today
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Monthly Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Present (This Month)</span>
            <CheckCircle2 className="w-4 h-4 text-[#18845B]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {MONTHLY_SUMMARY.present}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Days attended</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Absent (This Month)</span>
            <XCircle className="w-4 h-4 text-[#C44545]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {MONTHLY_SUMMARY.absent}
          </p>
          <p className="mt-1 text-[12px] text-[#687385]">Includes approved leave</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#687385]">Late (This Month)</span>
            <Clock className="w-4 h-4 text-[#B7791F]" />
          </div>
          <p className="mt-3 text-[28px] font-semibold text-[#18212F] tabular-nums">
            {MONTHLY_SUMMARY.late}
          </p>
          <p className="mt-1 text-[12px] text-[#B7791F]">Past 09:15 AM threshold</p>
        </div>
      </section>

      {/* Personal Attendance History + My Requests */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#244C68]" />
            <div>
              <h3 className="text-[15px] font-semibold text-[#18212F]">
                Personal Attendance History
              </h3>
              <p className="text-[12px] text-[#687385]">Recent daily check-ins and hours</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-3">Check-in</th>
                  <th className="py-2.5 px-3">Check-out</th>
                  <th className="py-2.5 px-3">Hours</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                {ATTENDANCE_HISTORY.map((row) => (
                  <tr key={row.date} className="hover:bg-[#F6F7F8]/60">
                    <td className="py-3 px-4 font-medium text-[#18212F] tabular-nums">{row.date}</td>
                    <td className="py-3 px-3 tabular-nums text-[#18212F]">{row.checkIn}</td>
                    <td className="py-3 px-3 tabular-nums text-[#687385]">{row.checkOut}</td>
                    <td className="py-3 px-3 tabular-nums text-[#687385]">{row.hours}</td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium border ${
                          row.status === 'Present'
                            ? 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]'
                            : row.status === 'Late'
                              ? 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]'
                              : 'bg-[#FDF4F4] text-[#C44545] border-[#EBCACA]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E8EC]">
            <h3 className="text-[15px] font-semibold text-[#18212F]">
              My Leave &amp; Correction Requests
            </h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Status of your submitted requests
            </p>
          </div>

          <ul className="divide-y divide-[#E5E8EC]">
            {MY_REQUESTS.map((req) => (
              <li key={req.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#18212F]">{req.type}</p>
                  <p className="text-[12px] text-[#687385] mt-0.5">{req.summary}</p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium border shrink-0 ${
                    req.status === 'Approved'
                      ? 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]'
                      : 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]'
                  }`}
                >
                  {req.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
