import { baseApi } from '@/store/api';

export interface OrgSettingsRecord {
  id: string;
  timezone: string;
  defaultGraceMinutes: number;
  defaultEarlyDepartureMinutes: number;
}

export interface WorkShiftRecord {
  id: string;
  name: string;
  code: string;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
  workingDays: number[];
  allowedBreakMinutes: number;
  lateGraceMinutes: number;
  earlyDepartureMinutes: number;
  isActive: boolean;
}

export interface CompanyHolidayRecord {
  id: string;
  name: string;
  holidayDate: string;
  isOptional: boolean;
}

export const shiftsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrgSettings: builder.query<OrgSettingsRecord, void>({
      query: () => '/api/v1/shifts/settings',
      transformResponse: (res: { data: OrgSettingsRecord }) => res.data,
      providesTags: ['Attendance'],
    }),
    updateOrgSettings: builder.mutation<
      OrgSettingsRecord,
      { timezone: string; defaultGraceMinutes?: number; defaultEarlyDepartureMinutes?: number }
    >({
      query: (body) => ({
        url: '/api/v1/shifts/settings',
        method: 'PUT',
        body,
      }),
      transformResponse: (res: { data: OrgSettingsRecord }) => res.data,
      invalidatesTags: ['Attendance'],
    }),
    listShifts: builder.query<WorkShiftRecord[], void>({
      query: () => '/api/v1/shifts',
      transformResponse: (res: { data: WorkShiftRecord[] }) => res.data,
      providesTags: ['Attendance'],
    }),
    createShift: builder.mutation<
      WorkShiftRecord,
      {
        name: string;
        code: string;
        startTime: string;
        endTime: string;
        isOvernight: boolean;
        workingDays: number[];
        allowedBreakMinutes: number;
        lateGraceMinutes: number;
        earlyDepartureMinutes: number;
      }
    >({
      query: (body) => ({
        url: '/api/v1/shifts',
        method: 'POST',
        body,
      }),
      transformResponse: (res: { data: WorkShiftRecord }) => res.data,
      invalidatesTags: ['Attendance'],
    }),
    listHolidays: builder.query<CompanyHolidayRecord[], void>({
      query: () => '/api/v1/shifts/holidays',
      transformResponse: (res: { data: CompanyHolidayRecord[] }) => res.data,
      providesTags: ['Attendance'],
    }),
    createHoliday: builder.mutation<
      CompanyHolidayRecord,
      { name: string; holidayDate: string; isOptional?: boolean }
    >({
      query: (body) => ({
        url: '/api/v1/shifts/holidays',
        method: 'POST',
        body,
      }),
      transformResponse: (res: { data: CompanyHolidayRecord }) => res.data,
      invalidatesTags: ['Attendance'],
    }),
    deleteHoliday: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/v1/shifts/holidays/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Attendance'],
    }),
    assignShift: builder.mutation<
      unknown,
      { employeeId: string; shiftId: string; effectiveFrom: string; effectiveTo?: string | null }
    >({
      query: (body) => ({
        url: '/api/v1/shifts/assignments',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),
  }),
});

export const {
  useGetOrgSettingsQuery,
  useUpdateOrgSettingsMutation,
  useListShiftsQuery,
  useCreateShiftMutation,
  useListHolidaysQuery,
  useCreateHolidayMutation,
  useDeleteHolidayMutation,
  useAssignShiftMutation,
} = shiftsApi;
