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
  }),
});

export const { useGetMyAttendanceQuery, useRecordAttendanceEventMutation } = attendanceApi;
