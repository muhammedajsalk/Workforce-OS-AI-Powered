import { baseApi } from '@/store/api';

export type AttendanceState = 'NOT_CHECKED_IN' | 'CHECKED_IN' | 'CHECKED_OUT';
export type AttendanceEventType = 'IN' | 'OUT';

export interface AttendanceEventRecord {
  id: string;
  attendanceId: string;
  employeeId: string;
  eventType: AttendanceEventType;
  occurredAt: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  attendanceDate: string;
  currentState: AttendanceState;
  firstCheckInAt: string | null;
  lastCheckOutAt: string | null;
  totalWorkedMinutes: number;
  version: number;
  createdAt: string;
  updatedAt: string;
  events: AttendanceEventRecord[];
}

export interface RecordAttendanceEventResponse {
  attendance: AttendanceRecord;
  event: AttendanceEventRecord;
}

export interface GetMyAttendanceParams {
  from?: string;
  to?: string;
}

export interface ListAllAttendanceParams {
  from?: string;
  to?: string;
  search?: string;
  state?: AttendanceState | '';
  missingCheckOut?: boolean;
}

export interface OrgAttendanceRecord extends AttendanceRecord {
  employee: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
    department?: { id: string; name: string; code: string } | null;
  };
}

export interface CorrectionRequestRecord {
  id: string;
  attendanceId: string;
  employeeId: string;
  requestedEventType: AttendanceEventType;
  requestedOccurredAt: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewComment?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  employee: { id: string; employeeCode: string; firstName: string; lastName: string };
  attendance: { id: string; attendanceDate: string; currentState: AttendanceState };
  reviewedBy?: { id: string; email: string; role: string } | null;
}

export interface AttendanceAuditRecord {
  id: string;
  attendanceId: string;
  action: string;
  reason: string;
  originalValue?: Record<string, unknown> | null;
  correctedValue?: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; email: string; role: string };
  attendance: {
    id: string;
    attendanceDate: string;
    employee: { employeeCode: string; firstName: string; lastName: string };
  };
}

interface GetMyAttendanceResponse {
  data: AttendanceRecord[];
}

export const attendanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyAttendance: builder.query<AttendanceRecord[], GetMyAttendanceParams | void>({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.from) search.set('from', params.from);
        if (params?.to) search.set('to', params.to);
        const qs = search.toString();
        return `/api/v1/attendance/me${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (response: GetMyAttendanceResponse) => response.data,
      providesTags: ['Attendance'],
    }),
    recordAttendanceEvent: builder.mutation<
      RecordAttendanceEventResponse,
      { eventType: AttendanceEventType }
    >({
      query: (body) => ({
        url: '/api/v1/attendance/events',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),
    listAllAttendance: builder.query<OrgAttendanceRecord[], ListAllAttendanceParams | void>({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.from) search.set('from', params.from);
        if (params?.to) search.set('to', params.to);
        if (params?.search) search.set('search', params.search);
        if (params?.state) search.set('state', params.state);
        if (params?.missingCheckOut) search.set('missingCheckOut', 'true');
        const qs = search.toString();
        return `/api/v1/attendance${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (response: { data: OrgAttendanceRecord[] }) => response.data,
      providesTags: ['Attendance'],
    }),
    listCorrectionRequests: builder.query<CorrectionRequestRecord[], { status?: string } | void>({
      query: (params) => {
        const qs = params?.status ? `?status=${params.status}` : '';
        return `/api/v1/attendance/correction-requests${qs}`;
      },
      transformResponse: (response: { data: CorrectionRequestRecord[] }) => response.data,
      providesTags: ['Attendance'],
    }),
    decideCorrectionRequest: builder.mutation<
      { data: CorrectionRequestRecord },
      { id: string; decision: 'APPROVED' | 'REJECTED'; reviewComment?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/api/v1/attendance/correction-requests/${id}/decision`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),
    listAttendanceAudit: builder.query<AttendanceAuditRecord[], void>({
      query: () => '/api/v1/attendance/audit',
      transformResponse: (response: { data: AttendanceAuditRecord[] }) => response.data,
      providesTags: ['Attendance'],
    }),
    listDepartmentAttendance: builder.query<
      {
        summary: {
          teamSize: number;
          presentCount: number;
          absentCount: number;
          incompleteCount: number;
        };
        records: OrgAttendanceRecord[];
      },
      ListAllAttendanceParams | void
    >({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.from) search.set('from', params.from);
        if (params?.to) search.set('to', params.to);
        if (params?.search) search.set('search', params.search);
        if (params?.missingCheckOut) search.set('missingCheckOut', 'true');
        const qs = search.toString();
        return `/api/v1/attendance/department${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (response: {
        data: {
          summary: {
            teamSize: number;
            presentCount: number;
            absentCount: number;
            incompleteCount: number;
          };
          records: OrgAttendanceRecord[];
        };
      }) => response.data,
      providesTags: ['Attendance'],
    }),
    listDepartmentCorrectionRequests: builder.query<
      CorrectionRequestRecord[],
      { status?: string } | void
    >({
      query: (params) => {
        const qs = params?.status ? `?status=${params.status}` : '';
        return `/api/v1/attendance/department/correction-requests${qs}`;
      },
      transformResponse: (response: { data: CorrectionRequestRecord[] }) => response.data,
      providesTags: ['Attendance'],
    }),
    decideDepartmentCorrectionRequest: builder.mutation<
      { data: CorrectionRequestRecord },
      { id: string; decision: 'APPROVED' | 'REJECTED'; reviewComment?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/api/v1/attendance/department/correction-requests/${id}/decision`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),
  }),
});

export const {
  useGetMyAttendanceQuery,
  useRecordAttendanceEventMutation,
  useListAllAttendanceQuery,
  useListCorrectionRequestsQuery,
  useDecideCorrectionRequestMutation,
  useListAttendanceAuditQuery,
  useListDepartmentAttendanceQuery,
  useListDepartmentCorrectionRequestsQuery,
  useDecideDepartmentCorrectionRequestMutation,
} = attendanceApi;
