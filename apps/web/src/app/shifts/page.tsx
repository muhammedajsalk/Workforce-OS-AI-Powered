'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Calendar, CheckCircle2, Clock, Globe, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { extractApiErrorMessage, formatDate } from '@/features/attendance/attendance.utils';
import {
  useAssignShiftMutation,
  useCreateHolidayMutation,
  useCreateShiftMutation,
  useDeleteHolidayMutation,
  useGetOrgSettingsQuery,
  useListHolidaysQuery,
  useListShiftsQuery,
  useUpdateOrgSettingsMutation,
} from '@/features/shifts/shifts.api';
import { useListEmployeesQuery } from '@/features/employees/employees.api';
import { useAppSelector } from '@/store/hooks';

export default function ShiftsPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();

  const isAdmin = user?.role === 'admin';
  const isAuthorized = user?.role === 'admin' || user?.role === 'hr_manager';

  useEffect(() => {
    if (user && !isAuthorized) {
      router.replace('/attendance');
    }
  }, [user, isAuthorized, router]);

  const { data: orgSettings } = useGetOrgSettingsQuery(undefined, { skip: !isAuthorized });
  const { data: shifts, isLoading: isShiftsLoading } = useListShiftsQuery(undefined, {
    skip: !isAuthorized,
  });
  const { data: holidays } = useListHolidaysQuery(undefined, { skip: !isAuthorized });

  const [updateSettings, { isLoading: isSavingSettings }] = useUpdateOrgSettingsMutation();
  const [createShift, { isLoading: isCreatingShift }] = useCreateShiftMutation();
  const [createHoliday, { isLoading: isCreatingHoliday }] = useCreateHolidayMutation();
  const [deleteHoliday] = useDeleteHolidayMutation();
  const [assignShift, { isLoading: isAssigning }] = useAssignShiftMutation();
  const { data: employeesData } = useListEmployeesQuery(
    { page: 1, limit: 100 },
    { skip: !isAuthorized },
  );

  const [assignEmployeeId, setAssignEmployeeId] = useState('');
  const [assignShiftId, setAssignShiftId] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');

  const [timezone, setTimezone] = useState('UTC');
  const [shiftName, setShiftName] = useState('');
  const [shiftCode, setShiftCode] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isOvernight, setIsOvernight] = useState(false);
  const [allowedBreakMinutes, setAllowedBreakMinutes] = useState(60);
  const [lateGraceMinutes, setLateGraceMinutes] = useState(10);

  const [holidayName, setHolidayName] = useState('');
  const [holidayDate, setHolidayDate] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (orgSettings?.timezone) {
      setTimezone(orgSettings.timezone);
    }
  }, [orgSettings]);

  async function handleSaveTimezone(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      await updateSettings({ timezone }).unwrap();
      setFeedback(`Organization timezone updated to ${timezone}.`);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to update organization timezone.'));
    }
  }

  async function handleCreateShift(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      await createShift({
        name: shiftName,
        code: shiftCode,
        startTime,
        endTime,
        isOvernight,
        workingDays: [1, 2, 3, 4, 5],
        allowedBreakMinutes: Number(allowedBreakMinutes),
        lateGraceMinutes: Number(lateGraceMinutes),
        earlyDepartureMinutes: 10,
      }).unwrap();
      setShiftName('');
      setShiftCode('');
      setFeedback('Work shift created successfully.');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to create work shift.'));
    }
  }

  async function handleCreateHoliday(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      await createHoliday({ name: holidayName, holidayDate }).unwrap();
      setHolidayName('');
      setHolidayDate('');
      setFeedback('Company holiday added.');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to add holiday.'));
    }
  }

  async function handleAssignShift(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    try {
      await assignShift({
        employeeId: assignEmployeeId,
        shiftId: assignShiftId,
        effectiveFrom,
        effectiveTo: effectiveTo || null,
      }).unwrap();
      setAssignEmployeeId('');
      setAssignShiftId('');
      setEffectiveFrom('');
      setEffectiveTo('');
      setFeedback('Shift assigned to employee successfully.');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to assign shift.'));
    }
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
      pageTitle="Shifts & Policies"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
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

        {/* Organization Timezone (Admin Only for Write) */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#687385]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">Organization Timezone</h2>
          </div>
          <form onSubmit={handleSaveTimezone} className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={timezone}
              disabled={!isAdmin}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="e.g. Asia/Kolkata or UTC"
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md w-64 disabled:bg-[#F6F7F8]"
            />
            {isAdmin && (
              <button
                type="submit"
                disabled={isSavingSettings}
                className="px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
              >
                Save Timezone
              </button>
            )}
          </form>
        </section>

        {/* Work Shifts */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#687385]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">Work Shifts</h2>
          </div>

          <form onSubmit={handleCreateShift} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Shift Name (e.g. Day Shift)"
              value={shiftName}
              onChange={(e) => setShiftName(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g. DAY)"
              value={shiftCode}
              onChange={(e) => setShiftCode(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="number"
              min={0}
              placeholder="Break (mins)"
              value={allowedBreakMinutes}
              onChange={(e) => setAllowedBreakMinutes(Number(e.target.value))}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="number"
              min={0}
              placeholder="Grace (mins)"
              value={lateGraceMinutes}
              onChange={(e) => setLateGraceMinutes(Number(e.target.value))}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <label className="inline-flex items-center gap-2 text-[13px] text-[#18212F] px-2">
              <input
                type="checkbox"
                checked={isOvernight}
                onChange={(e) => setIsOvernight(e.target.checked)}
              />
              Overnight shift
            </label>
            <button
              type="submit"
              disabled={isCreatingShift}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Create Shift
            </button>
          </form>

          {isShiftsLoading ? (
            <p className="text-[13px] text-[#687385]">Loading shifts...</p>
          ) : !shifts || shifts.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No work shifts configured yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#E5E8EC] text-[12px] font-medium text-[#687385]">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Code</th>
                    <th className="py-2 pr-4">Hours</th>
                    <th className="py-2 pr-4">Break</th>
                    <th className="py-2">Grace</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC]">
                  {shifts.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4 font-medium text-[#18212F]">{s.name}</td>
                      <td className="py-2.5 pr-4 text-[#687385]">{s.code}</td>
                      <td className="py-2.5 pr-4 tabular-nums">
                        {s.startTime} – {s.endTime} {s.isOvernight ? '(Overnight)' : ''}
                      </td>
                      <td className="py-2.5 pr-4">{s.allowedBreakMinutes}m</td>
                      <td className="py-2.5">{s.lateGraceMinutes}m</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Assign Shift to Employee */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#18212F]">Assign Shift to Employee</h2>
          <form onSubmit={handleAssignShift} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              required
              value={assignEmployeeId}
              onChange={(e) => setAssignEmployeeId(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
            >
              <option value="">Select Employee</option>
              {employeesData?.items?.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeCode})
                </option>
              ))}
            </select>
            <select
              required
              value={assignShiftId}
              onChange={(e) => setAssignShiftId(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md bg-[#FFFFFF]"
            >
              <option value="">Select Shift</option>
              {shifts?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.startTime}–{s.endTime})
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="date"
              value={effectiveTo}
              onChange={(e) => setEffectiveTo(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <button
              type="submit"
              disabled={isAssigning}
              className="px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
            >
              {isAssigning ? 'Assigning...' : 'Assign Shift'}
            </button>
          </form>
        </section>

        {/* Company Holidays */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#687385]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">Company Holidays</h2>
          </div>

          <form onSubmit={handleCreateHoliday} className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              required
              placeholder="Holiday Name"
              value={holidayName}
              onChange={(e) => setHolidayName(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="date"
              required
              value={holidayDate}
              onChange={(e) => setHolidayDate(e.target.value)}
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <button
              type="submit"
              disabled={isCreatingHoliday}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Holiday
            </button>
          </form>

          {holidays && holidays.length > 0 && (
            <div className="divide-y divide-[#E5E8EC]">
              {holidays.map((h) => (
                <div key={h.id} className="py-2.5 flex items-center justify-between text-[13px]">
                  <div>
                    <span className="font-medium text-[#18212F]">{h.name}</span>
                    <span className="ml-2 text-[#687385]">{formatDate(h.holidayDate)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteHoliday(h.id)}
                    className="text-[#C44545] hover:opacity-80"
                    title="Delete holiday"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
