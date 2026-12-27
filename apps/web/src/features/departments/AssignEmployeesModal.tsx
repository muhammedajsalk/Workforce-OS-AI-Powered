'use client';

import React, { FormEvent, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useListEmployeesQuery } from '@/features/employees/employees.api';
import { DepartmentRecord } from './departments.api';

interface AssignEmployeesModalProps {
  department: DepartmentRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (employeeIds: string[]) => Promise<void>;
}

export function AssignEmployeesModal({
  department,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: AssignEmployeesModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { data, isLoading } = useListEmployeesQuery(
    { page: 1, limit: 50 },
    { skip: !department },
  );

  if (!department) return null;

  function toggleEmployee(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    await onSubmit(selectedIds);
    setSelectedIds([]);
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-[480px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[#18212F]">Assign Employees</h3>
            <p className="text-[12px] text-[#687385] mt-0.5">
              Select employees to assign to {department.name}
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

          <div className="max-h-[260px] overflow-y-auto border border-[#E5E8EC] rounded-[7px] divide-y divide-[#E5E8EC]">
            {isLoading ? (
              <p className="p-4 text-[13px] text-[#687385] text-center">Loading employees...</p>
            ) : !data || data.items.length === 0 ? (
              <p className="p-4 text-[13px] text-[#687385] text-center">No employees available.</p>
            ) : (
              data.items.map((emp) => {
                const isManager = Boolean(
                  emp.userId && department.managerId && emp.userId === department.managerId,
                );
                const inThisDept = emp.departmentId === department.id;
                const inOtherDept = Boolean(emp.departmentId && emp.departmentId !== department.id);
                const isOtherDeptManager = emp.user?.role === 'department_manager' && !isManager;
                const isDisabled = isManager || inThisDept || inOtherDept || isOtherDeptManager;
                return (
                  <label
                    key={emp.id}
                    className={`flex items-center gap-3 px-3.5 py-2.5 ${
                      isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#F6F7F8] cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={isDisabled}
                      checked={selectedIds.includes(emp.id)}
                      onChange={() => toggleEmployee(emp.id)}
                      className="rounded border-[#E5E8EC] text-[#244C68]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#18212F] truncate">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="text-[12px] text-[#687385] truncate">
                        {emp.employeeCode} · {emp.jobTitle}
                        {isManager
                          ? ' (Department manager)'
                          : inThisDept
                            ? ' (Already in this department)'
                            : inOtherDept
                              ? ' (Assigned to another department)'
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
              disabled={isSubmitting || selectedIds.length === 0}
              className="px-4 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-60 rounded-[7px]"
            >
              {isSubmitting ? 'Assigning...' : `Assign (${selectedIds.length})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
