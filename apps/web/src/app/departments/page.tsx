'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Building2,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { useLogoutMutation } from '@/features/auth/auth.api';
import { AssignEmployeesModal } from '@/features/departments/AssignEmployeesModal';
import { AssignManagerModal } from '@/features/departments/AssignManagerModal';
import { DepartmentFormModal } from '@/features/departments/DepartmentFormModal';
import {
  CreateDepartmentPayload,
  DepartmentRecord,
  UpdateDepartmentPayload,
  useAssignDepartmentManagerMutation,
  useAssignEmployeesMutation,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentQuery,
  useListDepartmentsQuery,
  useUpdateDepartmentMutation,
} from '@/features/departments/departments.api';
import { useAppSelector } from '@/store/hooks';

export default function DepartmentsPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const isAuthenticated = Boolean(user && accessToken);
  const [logout] = useLogoutMutation();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentRecord | null>(null);
  const [assigningDept, setAssigningDept] = useState<DepartmentRecord | null>(null);
  const [managerDept, setManagerDept] = useState<DepartmentRecord | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';
  const isHr = user?.role === 'hr_manager';
  const isDeptManager = user?.role === 'department_manager';
  const canManage = isAdmin || isHr;
  const canView = canManage || isDeptManager;

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isInitialized, isAuthenticated, router]);

  const { data, isLoading, error } = useListDepartmentsQuery(
    { search: search.trim() || undefined, page, limit: 10 },
    { skip: !isAuthenticated || !canView },
  );

  const myDeptId = isDeptManager ? data?.items[0]?.id : undefined;
  const { data: myDepartment } = useGetDepartmentQuery(myDeptId ?? '', {
    skip: !isDeptManager || !myDeptId,
  });

  const [createDepartment, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [updateDepartment, { isLoading: isUpdating }] = useUpdateDepartmentMutation();
  const [assignEmployees, { isLoading: isAssigning }] = useAssignEmployeesMutation();
  const [assignManager, { isLoading: isAssigningManager }] = useAssignDepartmentManagerMutation();
  const [deleteDepartment, { isLoading: isDeleting }] = useDeleteDepartmentMutation();
  const [deletingDept, setDeletingDept] = useState<{ id: string; name: string } | null>(null);

  if (!isInitialized || !isAuthenticated || !user) return null;

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  async function handleFormSubmit(payload: UpdateDepartmentPayload) {
    setModalError(null);
    try {
      if (editingDept) {
        await updateDepartment({ id: editingDept.id, body: payload }).unwrap();
      } else {
        await createDepartment(payload as CreateDepartmentPayload).unwrap();
      }
      setFormOpen(false);
      setEditingDept(null);
    } catch (err) {
      const apiErr = err as { data?: { error?: { message?: string }; message?: string } };
      setModalError(
        apiErr?.data?.error?.message || apiErr?.data?.message || 'Failed to save department.',
      );
    }
  }

  async function handleAssignEmployees(employeeIds: string[]) {
    if (!assigningDept) return;
    setModalError(null);
    try {
      await assignEmployees({ id: assigningDept.id, employeeIds }).unwrap();
      setAssigningDept(null);
    } catch (err) {
      const apiErr = err as { data?: { error?: { message?: string }; message?: string } };
      setModalError(
        apiErr?.data?.error?.message || apiErr?.data?.message || 'Failed to assign employees.',
      );
    }
  }

  async function handleAssignManager(managerUserId: string) {
    if (!managerDept) return;
    setModalError(null);
    try {
      await assignManager({ id: managerDept.id, managerId: managerUserId }).unwrap();
      setManagerDept(null);
    } catch (err) {
      const apiErr = err as { data?: { error?: { message?: string }; message?: string } };
      setModalError(
        apiErr?.data?.error?.message || apiErr?.data?.message || 'Failed to assign manager.',
      );
    }
  }

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle={isDeptManager ? 'My Department' : 'Departments'}
      onLogout={handleLogout}
    >
      {!canView ? (
        <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-8 text-center max-w-[480px] mx-auto mt-8">
          <ShieldAlert className="w-8 h-8 text-[#C44545] mx-auto" />
          <h2 className="mt-3 text-[18px] font-semibold text-[#18212F]">Access Restricted</h2>
          <p className="mt-1 text-[13px] text-[#687385]">
            Department management is not available for employee accounts.
          </p>
        </div>
      ) : isDeptManager ? (
        <div className="space-y-6">
          <div>
            <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
              {myDepartment?.name || 'My Department'}
            </h2>
            <p className="text-[13px] text-[#687385] mt-1">
              Department details and assigned team members.
            </p>
          </div>

          {!myDepartment ? (
            <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-6 text-[13px] text-[#687385]">
              {isLoading ? 'Loading your department...' : 'No department assigned to your account yet.'}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#244C68]" />
                  <span className="text-[15px] font-semibold text-[#18212F]">
                    {myDepartment.name} ({myDepartment.code})
                  </span>
                </div>
                <span className="text-[12px] text-[#687385] tabular-nums">
                  {myDepartment.employees?.length ?? 0} members
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                      <th className="py-2.5 px-4">Code</th>
                      <th className="py-2.5 px-3">Employee</th>
                      <th className="py-2.5 px-3">Job Title</th>
                      <th className="py-2.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                    {(myDepartment.employees ?? []).map((emp) => (
                      <tr key={emp.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 px-4 font-medium tabular-nums">{emp.employeeCode}</td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-[#18212F]">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-[12px] text-[#687385]">{emp.email}</p>
                        </td>
                        <td className="py-3 px-3 text-[#687385]">{emp.jobTitle}</td>
                        <td className="py-3 px-4 text-right capitalize">{emp.status.replace('_', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-[24px] leading-[1.25] font-semibold text-[#18212F]">
                Departments
              </h2>
              <p className="text-[13px] text-[#687385] mt-1">
                Manage organization departments, department managers, and employee assignments.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingDept(null);
                setModalError(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] rounded-[7px]"
            >
              <Plus className="w-4 h-4" />
              <span>Create Department</span>
            </button>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] p-4">
            <div className="relative max-w-[420px]">
              <Search className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search departments by name or code..."
                className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-[7px] border border-[#EBCACA] bg-[#FDF4F4] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Failed to load departments.</span>
            </div>
          )}

          <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-[10px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E8EC] bg-[#F6F7F8] text-[12px] font-medium text-[#687385]">
                    <th className="py-2.5 px-4">Code</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Manager</th>
                    <th className="py-2.5 px-3 text-right">Employees</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EC] text-[13px]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#687385]">
                        Loading departments...
                      </td>
                    </tr>
                  ) : !data || data.items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#687385]">
                        No departments found.
                      </td>
                    </tr>
                  ) : (
                    data.items.map((dept) => (
                      <tr key={dept.id} className="hover:bg-[#F6F7F8]/60">
                        <td className="py-3 px-4 font-medium tabular-nums">{dept.code}</td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-[#18212F]">{dept.name}</p>
                          {dept.description && (
                            <p className="text-[12px] text-[#687385] truncate max-w-[280px]">
                              {dept.description}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[#687385]">
                          {dept.manager?.email || 'Unassigned'}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">
                          {dept._count?.employees ?? 0}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setManagerDept(dept);
                                setModalError(null);
                              }}
                              title="Assign manager"
                              className="p-1.5 text-[#687385] hover:text-[#244C68] hover:bg-[#F6F7F8] rounded-[6px]"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAssigningDept(dept);
                                setModalError(null);
                              }}
                              title="Assign employees"
                              className="p-1.5 text-[#687385] hover:text-[#244C68] hover:bg-[#F6F7F8] rounded-[6px]"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDept(dept);
                                setModalError(null);
                                setFormOpen(true);
                              }}
                              title="Edit department"
                              className="p-1.5 text-[#687385] hover:text-[#18212F] hover:bg-[#F6F7F8] rounded-[6px]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setDeletingDept({ id: dept.id, name: dept.name })}
                                title="Delete department"
                                className="p-1.5 text-[#687385] hover:text-[#C44545] hover:bg-[#FDF4F4] rounded-[6px]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <DepartmentFormModal
        isOpen={formOpen}
        initialData={editingDept}
        isSubmitting={isCreating || isUpdating}
        errorMessage={modalError}
        onClose={() => {
          setFormOpen(false);
          setEditingDept(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <AssignEmployeesModal
        department={assigningDept}
        isSubmitting={isAssigning}
        errorMessage={modalError}
        onClose={() => setAssigningDept(null)}
        onSubmit={handleAssignEmployees}
      />

      <AssignManagerModal
        department={managerDept}
        isSubmitting={isAssigningManager}
        errorMessage={modalError}
        onClose={() => setManagerDept(null)}
        onSubmit={handleAssignManager}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingDept)}
        title="Delete Department"
        message={`Are you sure you want to delete "${deletingDept?.name ?? ''}"? This action cannot be undone.`}
        isDeleting={isDeleting}
        onCancel={() => setDeletingDept(null)}
        onConfirm={async () => {
          if (!deletingDept) return;
          await deleteDepartment(deletingDept.id);
          setDeletingDept(null);
        }}
      />
    </AppShell>
  );
}
