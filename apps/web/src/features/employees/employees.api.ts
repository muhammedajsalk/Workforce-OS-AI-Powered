import { baseApi } from '@/store/api';

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'intern';
export type EmployeeStatus = 'active' | 'on_leave' | 'suspended' | 'terminated';
export type EmployeeRole = 'admin' | 'hr_manager' | 'department_manager' | 'employee';

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  departmentId?: string | null;
  jobTitle: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  hireDate: string;
  userId?: string | null;
  user?: { id: string; role: EmployeeRole } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListEmployeesParams {
  search?: string;
  departmentId?: string;
  status?: EmployeeStatus | '';
  employmentType?: EmploymentType | '';
  page?: number;
  limit?: number;
}

interface ListEmployeesResponse {
  success: boolean;
  data: EmployeeRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface SingleEmployeeResponse {
  success: boolean;
  data: EmployeeRecord;
}

export interface CreateEmployeePayload {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  departmentId?: string | null;
  jobTitle: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  hireDate: string;
  role?: EmployeeRole;
}

export type UpdateEmployeePayload = Partial<CreateEmployeePayload>;

export const employeesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listEmployees: builder.query<
      { items: EmployeeRecord[]; pagination: ListEmployeesResponse['pagination'] },
      ListEmployeesParams
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.search) searchParams.set('search', params.search);
        if (params.departmentId) searchParams.set('departmentId', params.departmentId);
        if (params.status) searchParams.set('status', params.status);
        if (params.employmentType) searchParams.set('employmentType', params.employmentType);
        if (params.page) searchParams.set('page', String(params.page));
        if (params.limit) searchParams.set('limit', String(params.limit));
        const qs = searchParams.toString();
        return `/api/employees${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (response: ListEmployeesResponse) => ({
        items: response.data,
        pagination: response.pagination,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Employees' as const, id })),
              { type: 'Employees', id: 'LIST' },
            ]
          : [{ type: 'Employees', id: 'LIST' }],
    }),
    createEmployee: builder.mutation<EmployeeRecord, CreateEmployeePayload>({
      query: (body) => ({
        url: '/api/employees',
        method: 'POST',
        body,
      }),
      transformResponse: (response: SingleEmployeeResponse) => response.data,
      invalidatesTags: [{ type: 'Employees', id: 'LIST' }],
    }),
    updateEmployee: builder.mutation<
      EmployeeRecord,
      { id: string; body: UpdateEmployeePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/employees/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: SingleEmployeeResponse) => response.data,
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Employees', id },
        { type: 'Employees', id: 'LIST' },
      ],
    }),
    updateEmployeeStatus: builder.mutation<
      EmployeeRecord,
      { id: string; status: EmployeeStatus }
    >({
      query: ({ id, status }) => ({
        url: `/api/employees/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (response: SingleEmployeeResponse) => response.data,
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Employees', id },
        { type: 'Employees', id: 'LIST' },
      ],
    }),
    deleteEmployee: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/employees/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Employees', id: 'LIST' }],
    }),
  }),
});

export const {
  useListEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useUpdateEmployeeStatusMutation,
  useDeleteEmployeeMutation,
} = employeesApi;
