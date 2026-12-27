import { baseApi } from '@/store/api';

export interface DepartmentManagerInfo {
  id: string;
  email: string;
  role: string;
}

export interface DepartmentEmployeeSummary {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  status: string;
}

export interface DepartmentRecord {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  managerId?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  manager?: DepartmentManagerInfo | null;
  _count?: {
    employees: number;
  };
  employees?: DepartmentEmployeeSummary[];
}

interface ListDepartmentsResponse {
  success: boolean;
  data: DepartmentRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface SingleDepartmentResponse {
  success: boolean;
  data: DepartmentRecord;
}

export interface CreateDepartmentPayload {
  name: string;
  code: string;
  description?: string;
  managerId?: string;
}

export type UpdateDepartmentPayload = Omit<Partial<CreateDepartmentPayload>, 'managerId'> & {
  managerId?: string | null;
  isActive?: boolean;
};

export const departmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listDepartments: builder.query<
      { items: DepartmentRecord[]; pagination: ListDepartmentsResponse['pagination'] },
      { search?: string; page?: number; limit?: number }
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params.search) sp.set('search', params.search);
        if (params.page) sp.set('page', String(params.page));
        if (params.limit) sp.set('limit', String(params.limit));
        const qs = sp.toString();
        return `/api/departments${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res: ListDepartmentsResponse) => ({
        items: res.data,
        pagination: res.pagination,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Departments' as const, id })),
              { type: 'Departments', id: 'LIST' },
            ]
          : [{ type: 'Departments', id: 'LIST' }],
    }),
    getDepartment: builder.query<DepartmentRecord, string>({
      query: (id) => `/api/departments/${id}`,
      transformResponse: (res: SingleDepartmentResponse) => res.data,
      providesTags: (_res, _err, id) => [{ type: 'Departments', id }],
    }),
    createDepartment: builder.mutation<DepartmentRecord, CreateDepartmentPayload>({
      query: (body) => ({
        url: '/api/departments',
        method: 'POST',
        body,
      }),
      transformResponse: (res: SingleDepartmentResponse) => res.data,
      invalidatesTags: [{ type: 'Departments', id: 'LIST' }],
    }),
    updateDepartment: builder.mutation<
      DepartmentRecord,
      { id: string; body: UpdateDepartmentPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/departments/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: SingleDepartmentResponse) => res.data,
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Departments', id },
        { type: 'Departments', id: 'LIST' },
      ],
    }),
    assignDepartmentManager: builder.mutation<
      DepartmentRecord,
      { id: string; managerId: string }
    >({
      query: ({ id, managerId }) => ({
        url: `/api/departments/${id}/manager`,
        method: 'PATCH',
        body: { managerId },
      }),
      transformResponse: (res: SingleDepartmentResponse) => res.data,
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Departments', id },
        { type: 'Departments', id: 'LIST' },
      ],
    }),
    assignEmployees: builder.mutation<
      { departmentId: string; assignedCount: number },
      { id: string; employeeIds: string[] }
    >({
      query: ({ id, employeeIds }) => ({
        url: `/api/departments/${id}/employees`,
        method: 'POST',
        body: { employeeIds },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Departments', id },
        { type: 'Departments', id: 'LIST' },
        { type: 'Employees', id: 'LIST' },
      ],
    }),
    deleteDepartment: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/departments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Departments', id: 'LIST' }],
    }),
  }),
});

export const {
  useListDepartmentsQuery,
  useGetDepartmentQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useAssignDepartmentManagerMutation,
  useAssignEmployeesMutation,
  useDeleteDepartmentMutation,
} = departmentsApi;
