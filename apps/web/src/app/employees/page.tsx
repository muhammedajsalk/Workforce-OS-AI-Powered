'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { useListDepartmentsQuery } from '@/features/departments/departments.api';
import { EmployeeFormModal } from '@/features/employees/EmployeeFormModal';
import {
  CreateEmployeePayload,
  EmployeeRecord,
  EmployeeRole,
  EmployeeStatus,
  EmploymentType,
  useCreateEmployeeMutation,
  useDeleteEmployeeMutation,
  useListEmployeesQuery,
  useUpdateEmployeeMutation,
  useUpdateEmployeeStatusMutation,
} from '@/features/employees/employees.api';
import { useAppSelector } from '@/store/hooks';

const STATUS_BADGES: Record<EmployeeStatus, string> = {
  active: 'bg-[#EEF7F3] text-[#18845B] border-[#CBE5D8]',
  on_leave: 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]',
  suspended: 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]',
  terminated: 'bg-[#FDF4F4] text-[#C44545] border-[#EBCACA]',
};

const STATUS_LABELS: Record<EmployeeStatus, string> = {
  active: 'Active',
  on_leave: 'On Leave',
  suspended: 'Suspended',
  terminated: 'Terminated',
};

const TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  contract: 'Contract',
  intern: 'Intern',
};

const ROLE_LABELS: Record<EmployeeRole, string> = {
  admin: 'Admin',
  hr_manager: 'HR Manager',
  department_manager: 'Dept Manager',
  employee: 'Employee',
};

const ROLE_BADGES: Record<EmployeeRole, string> = {
  admin: 'bg-[#FDF4F4] text-[#C44545] border-[#EBCACA]',
  hr_manager: 'bg-[#EEF4F8] text-[#244C68] border-[#C9D8E4]',
  department_manager: 'bg-[#FEF7EC] text-[#B7791F] border-[#F3DFC1]',
  employee: 'bg-[#F6F7F8] text-[#687385] border-[#E5E8EC]',
};

export default function EmployeesPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const isAuthenticated = Boolean(user && accessToken);
  const [logout] = useLogoutMutation();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<EmploymentType | ''>('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRecord | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<EmployeeRecord | null>(null);
  const [pendingManagerConfirm, setPendingManagerConfirm] = useState<{
    payload: CreateEmployeePayload;
    deptName: string;
    previousManagerEmail: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const isAuthorized = user?.role === 'admin' || user?.role === 'hr_manager';

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isInitialized, isAuthenticated, router]);

  const { data, isLoading, isFetching, error } = useListEmployeesQuery(
    {
      search: search.trim() || undefined,
      departmentId: departmentFilter || undefined,
      status: statusFilter,
      employmentType: typeFilter,
      page,
      limit: 10,
    },
    { skip: !isAuthenticated || !isAuthorized },
  );

  const { data: departmentsData } = useListDepartmentsQuery(
    { page: 1, limit: 100 },
    { skip: !isAuthenticated || !isAuthorized },
  );

  const deptById = new Map(
    (departmentsData?.items ?? []).map((d) => [d.id, d.name]),
  );
  const managedDeptByUserId = new Map(
    (departmentsData?.items ?? [])
      .filter((d) => Boolean(d.managerId))
      .map((d) => [d.managerId as string, d.name]),
  );

  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [updateStatus] = useUpdateEmployeeStatusMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();

  if (!isInitialized || !isAuthenticated || !user) {
    return null;
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  async function submitEmployeePayload(payload: CreateEmployeePayload) {
    setFormError(null);
    try {
      if (editingEmployee) {
        await updateEmployee({ id: editingEmployee.id, body: payload }).unwrap();
      } else {
        await createEmployee(payload).unwrap();
      }
      setModalOpen(false);
      setEditingEmployee(null);
    } catch (err) {
      const apiErr = err as { data?: { error?: { message?: string }; message?: string } };
      setFormError(
        apiErr?.data?.error?.message || apiErr?.data?.message || 'Failed to save employee.',
      );
    }
  }

  async function handleFormSubmit(payload: CreateEmployeePayload) {
    if (payload.role === 'department_manager' && payload.departmentId) {
      const targetDept = (departmentsData?.items ?? []).find(
        (d) => d.id === payload.departmentId,
      );
      if (targetDept?.managerId && targetDept.managerId !== editingEmployee?.userId) {
        setPendingManagerConfirm({
          payload,
          deptName: targetDept.name,
          previousManagerEmail: targetDept.manager?.email || 'the current manager',
        });
        return;
      }
    }
    await submitEmployeePayload(payload);
  }

  async function handleStatusChange(id: string, nextStatus: EmployeeStatus) {
    await updateStatus({ id, status: nextStatus });
  }

  async function handleDelete(id: string) {
    await deleteEmployee(id);
  }

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="Employee Directory"
      onLogout={handleLogout}
    >
      {!isAuthorized ? (
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-8 text-center max-w-[480px] mx-auto mt-8">
          <ShieldAlert className="w-8 h-8 text-[#C44545] mx-auto" />
          <h2 className="mt-3 text-[18px] font-semibold text-[#18212F]">Access Restricted</h2>
          <p className="mt-1 text-[13px] text-[#687385]">
            Employee management is restricted to Administrator and HR Manager roles.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
                Employees
              </h2>
              <p className="text-[13px] text-[#687385] mt-1">
                Manage organization employee records, employment status, and directory details.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingEmployee(null);
                setFormError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] rounded-[7px] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Employee</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, email, or employee code..."
                className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as EmployeeStatus | '');
                setPage(1);
              }}
              className="h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] focus:outline-none focus:border-[#244C68]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="suspended">Suspended</option>
              <option value="terminated">Terminated</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as EmploymentType | '');
                setPage(1);
              }}
              className="h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] focus:outline-none focus:border-[#244C68]"
            >
              <option value="">All Types</option>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="intern">Intern</option>
            </select>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] bg-[#FFFFFF] focus:outline-none focus:border-[#244C68]"
            >
              <option value="">All Departments</option>
              {(departmentsData?.items ?? []).map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-[7px] border border-[#EBCACA] bg-[#FDF4F4] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Failed to load employees. Please verify the API server is running.</span>
            </div>
          )}

          {/* Data Table */}
          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                    <th className="py-2.5 px-4">Code</th>
                    <th className="py-2.5 px-3">Employee</th>
                    <th className="py-2.5 px-3">Job Title</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[#687385]">
                        Loading employees...
                      </td>
                    </tr>
                  ) : !data || data.items.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[#687385]">
                        No employees found. Click &ldquo;Add Employee&rdquo; to create one.
                      </td>
                    </tr>
                  ) : (
                    data.items.map((emp) => (
                      <tr key={emp.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 px-4 font-medium text-[#18212F] tabular-nums">
                          {emp.employeeCode}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-[#18212F]">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-[12px] text-[#687385]">{emp.email}</p>
                        </td>
                        <td className="py-3 px-3 text-[#18212F]">{emp.jobTitle}</td>
                        <td className="py-3 px-3 text-[#687385]">
                          {emp.userId && managedDeptByUserId.has(emp.userId) ? (
                            <span className="text-[#244C68] font-medium">
                              {managedDeptByUserId.get(emp.userId)} (Manager)
                            </span>
                          ) : emp.departmentId && deptById.has(emp.departmentId) ? (
                            <span className="text-[#18212F]">{deptById.get(emp.departmentId)}</span>
                          ) : (
                            'Unassigned'
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {(() => {
                            const empRole = emp.user?.role || 'employee';
                            return (
                              <span
                                className={`inline-block px-2 py-0.5 rounded-[6px] text-[12px] font-medium border ${ROLE_BADGES[empRole]}`}
                              >
                                {ROLE_LABELS[empRole]}
                              </span>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-3 text-[#687385]">
                          {TYPE_LABELS[emp.employmentType]}
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={emp.status}
                            onChange={(e) =>
                              void handleStatusChange(emp.id, e.target.value as EmployeeStatus)
                            }
                            aria-label={`Status for ${emp.firstName} ${emp.lastName}`}
                            className={`px-2 py-0.5 rounded-[6px] text-[12px] font-medium border cursor-pointer ${
                              STATUS_BADGES[emp.status]
                            }`}
                          >
                            {Object.entries(STATUS_LABELS).map(([val, label]) => (
                              <option key={val} value={val} className="bg-[#FFFFFF] text-[#18212F]">
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingEmployee(emp);
                                setFormError(null);
                                setModalOpen(true);
                              }}
                              aria-label={`Edit ${emp.firstName}`}
                              className="p-1.5 text-[#687385] hover:text-[#18212F] hover:bg-[#F6F7F8] rounded-[6px]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingEmployee(emp)}
                              aria-label={`Delete ${emp.firstName}`}
                              className="p-1.5 text-[#687385] hover:text-[#C44545] hover:bg-[#FDF4F4] rounded-[6px]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data && (
              <div className="px-4 py-3 border-t border-[#E5E8EC] flex items-center justify-between text-[12px] text-[#687385]">
                <span className="tabular-nums">
                  {isFetching ? 'Refreshing...' : `Total: ${data.pagination.total} employees`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 border border-[#E5E8EC] rounded-[6px] disabled:opacity-50 hover:bg-[#F6F7F8] text-[#18212F]"
                  >
                    Previous
                  </button>
                  <span className="tabular-nums">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-2.5 py-1 border border-[#E5E8EC] rounded-[6px] disabled:opacity-50 hover:bg-[#F6F7F8] text-[#18212F]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <EmployeeFormModal
        isOpen={modalOpen}
        initialData={editingEmployee}
        isSubmitting={isCreating || isUpdating}
        errorMessage={formError}
        onClose={() => {
          setModalOpen(false);
          setEditingEmployee(null);
        }}
        onSubmit={handleFormSubmit}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingEmployee)}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deletingEmployee ? `${deletingEmployee.firstName} ${deletingEmployee.lastName}` : 'this employee'}? This action cannot be undone.`}
        onCancel={() => setDeletingEmployee(null)}
        onConfirm={async () => {
          if (!deletingEmployee) return;
          await handleDelete(deletingEmployee.id);
          setDeletingEmployee(null);
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(pendingManagerConfirm)}
        title="Replace Department Manager"
        message={`Are you sure? "${pendingManagerConfirm?.deptName ?? ''}" already has a department manager (${pendingManagerConfirm?.previousManagerEmail ?? ''}). Confirming will make this employee the new department manager and change the previous manager to Employee role in that department.`}
        isDeleting={isCreating || isUpdating}
        onCancel={() => setPendingManagerConfirm(null)}
        onConfirm={async () => {
          if (!pendingManagerConfirm) return;
          const { payload } = pendingManagerConfirm;
          setPendingManagerConfirm(null);
          await submitEmployeePayload(payload);
        }}
      />
    </AppShell>
  );
}
