import { AttendanceEventRecord } from './attendance.api';

export function formatMinutes(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) {
    return '0h 00m';
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${String(mins).padStart(2, '0')}m`;
}

export function formatTime(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

export function getTodayUtcDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Calculates total break minutes between completed OUT -> IN pairs
 * from a chronologically ordered list of attendance events.
 */
export function calculateBreakMinutes(events: AttendanceEventRecord[]): number {
  if (!events || events.length < 2) return 0;
  let breakMs = 0;
  for (let i = 0; i < events.length - 1; i++) {
    const current = events[i];
    const next = events[i + 1];
    if (current.eventType === 'OUT' && next.eventType === 'IN') {
      const diff = new Date(next.occurredAt).getTime() - new Date(current.occurredAt).getTime();
      if (diff > 0) {
        breakMs += diff;
      }
    }
  }
  return Math.floor(breakMs / 60000);
}

export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') return fallback;
  const record = err as { data?: { error?: { message?: string }; message?: string } };
  return record.data?.error?.message || record.data?.message || fallback;
}
