'use client';

import React, { FormEvent, useState } from 'react';
import { AlertCircle, Search, X } from 'lucide-react';
import { useListEmployeesQuery } from '@/features/employees/employees.api';
import { DepartmentRecord } from './departments.api';

interface AssignManagerModalProps {
  department: DepartmentRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (managerUserId: string) => Promise<void>;
}

export function AssignManagerModal({
  department,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: AssignManagerModalProps) {
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');

  const { data, isLoading } = useListEmployeesQuery(
    { search: search.trim() || undefined, page: 1, limit: 20 },
    { skip: !department },
  );

  if (!department) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedUserId) return;
    await onSubmit(selectedUserId);
    setSelectedUserId('');
    setSearch('');
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-[480px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[#18212F]">Assign Department Manager</h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Search an employee to assign as manager for {department.name}
            </p>
          </div>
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

          <div className="relative">
            <Search className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee by name, email, or code..."
              className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
            />
          </div>

          <div className="max-h-[240px] overflow-y-auto border border-[#E5E8EC] rounded-[7px] divide-y divide-[#E5E8EC]">
            {isLoading ? (
              <p className="p-4 text-[13px] text-[#687385] text-center">Searching employees...</p>
            ) : !data || data.items.length === 0 ? (
              <p className="p-4 text-[13px] text-[#687385] text-center">No matching employees.</p>
            ) : (
              data.items.map((emp) => {
                const hasUser = Boolean(emp.userId);
                const isCurrentManager = Boolean(
                  emp.userId && department.managerId && emp.userId === department.managerId,
                );
                const inOtherDept = Boolean(emp.departmentId && emp.departmentId !== department.id);
                const isAlreadyManager = emp.user?.role === 'department_manager' && !isCurrentManager;
                const isEligible = hasUser && !isCurrentManager && !inOtherDept && !isAlreadyManager;
                return (
                  <label
                    key={emp.id}
                    className={`flex items-center gap-3 px-3.5 py-2.5 ${
                      isEligible ? 'hover:bg-[#F6F7F8] cursor-pointer' : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <input
                      type="radio"
                      name="managerUserId"
                      disabled={!isEligible}
                      checked={selectedUserId === emp.userId}
                      onChange={() => emp.userId && setSelectedUserId(emp.userId)}
                      className="text-[#244C68]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#18212F] truncate">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="text-[12px] text-[#687385] truncate">
                        {emp.employeeCode} · {emp.jobTitle}
                        {!hasUser
                          ? ' (No linked user account)'
                          : isCurrentManager
                            ? ' (Already manager of this department)'
                            : isAlreadyManager
                              ? ' (Already managing another department)'
                              : inOtherDept
                                ? ' (Remove from current department first)'
                                : ''}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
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
              disabled={isSubmitting || !selectedUserId}
              className="px-4 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-60 rounded-[7px]"
            >
              {isSubmitting ? 'Assigning...' : 'Assign Manager'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
