'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useListDepartmentsQuery } from '@/features/departments/departments.api';
import { useAppSelector } from '@/store/hooks';
import {
  CreateEmployeePayload,
  EmployeeRecord,
  EmployeeRole,
  EmployeeStatus,
  EmploymentType,
} from './employees.api';

interface EmployeeFormModalProps {
  isOpen: boolean;
  initialData?: EmployeeRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateEmployeePayload) => Promise<void>;
}

export function EmployeeFormModal({
  isOpen,
  initialData,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [employeeCode, setEmployeeCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('full_time');
  const [status, setStatus] = useState<EmployeeStatus>('active');
  const [role, setRole] = useState<EmployeeRole>('employee');
  const [hireDate, setHireDate] = useState('');

  const currentUser = useAppSelector((state) => state.auth.user);
  const canAssignAdmin = currentUser?.role === 'admin';

  const { data: departmentsData } = useListDepartmentsQuery(
    { page: 1, limit: 100 },
    { skip: !isOpen },
  );

  const managedDept = initialData?.userId
    ? (departmentsData?.items ?? []).find((d) => d.managerId === initialData.userId)
    : undefined;

  useEffect(() => {
    if (initialData) {
      setEmployeeCode(initialData.employeeCode);
      setFirstName(initialData.firstName);
      setLastName(initialData.lastName);
      setEmail(initialData.email);
      setPhone(initialData.phone || '');
      setDepartmentId(initialData.departmentId || '');
      setJobTitle(initialData.jobTitle);
      setEmploymentType(initialData.employmentType);
      setStatus(initialData.status);
      setRole(initialData.user?.role || 'employee');
      setHireDate(initialData.hireDate.slice(0, 10));
    } else {
      setEmployeeCode('');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setDepartmentId('');
      setJobTitle('');
      setEmploymentType('full_time');
      setStatus('active');
      setRole('employee');
      setHireDate(new Date().toISOString().slice(0, 10));
    }
  }, [initialData, isOpen]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit({
      employeeCode: employeeCode.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      ...(phone.trim() ? { phone: phone.trim() } : {}),
      departmentId: departmentId || null,
      jobTitle: jobTitle.trim(),
      employmentType,
      status,
      hireDate,
      ...(role === 'admin' && !canAssignAdmin ? {} : { role }),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-[540px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#18212F]">
            {initialData ? 'Edit Employee' : 'Add Employee'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#687385] hover:text-[#18212F] rounded-[6px]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="flex items-start gap-2 p-3 rounded-[7px] border border-[#EBCACA] bg-[#FDF4F4] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Employee Code
              </label>
              <input
                type="text"
                required
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="EMP-001"
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Hire Date
              </label>
              <input
                type="date"
                required
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                First Name
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Job Title
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Department (Optional)
              </label>
              <select
                value={departmentId}
                disabled={Boolean(managedDept)}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full h-9 px-2.5 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] disabled:bg-[#F6F7F8] disabled:text-[#687385] focus:outline-none focus:border-[#244C68]"
              >
                <option value="">Unassigned</option>
                {(departmentsData?.items ?? []).map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              {managedDept && (
                <p className="mt-1 text-[11px] text-[#B7791F]">
                  Manager of {managedDept.name}. Remove manager position in Departments first.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Role
              </label>
              <select
                value={role}
                disabled={role === 'admin' && !canAssignAdmin}
                onChange={(e) => setRole(e.target.value as EmployeeRole)}
                className="w-full h-9 px-2.5 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] disabled:bg-[#F6F7F8] disabled:text-[#687385] focus:outline-none focus:border-[#244C68]"
              >
                <option value="employee">Employee</option>
                <option value="department_manager">Department Manager</option>
                <option value="hr_manager">HR Manager</option>
                {(canAssignAdmin || role === 'admin') && (
                  <option value="admin" disabled={!canAssignAdmin}>
                    Admin
                  </option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full h-9 px-2.5 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] focus:outline-none focus:border-[#244C68]"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="intern">Intern</option>
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                className="w-full h-9 px-2.5 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] focus:outline-none focus:border-[#244C68]"
              >
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="suspended">Suspended</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E5E8EC]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-60 rounded-[7px]"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
