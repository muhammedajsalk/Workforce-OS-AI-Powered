'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  MapPin,
  QrCode,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useLogoutMutation } from '@/features/auth/auth.api';
import {
  useCreateGeofenceMutation,
  useIssueQrTokenMutation,
  useListDevicesQuery,
  useListGeofencesQuery,
  useListSecurityFlagsQuery,
  useReviewSecurityFlagMutation,
  useUpdateDeviceApprovalMutation,
} from '@/features/attendance/attendance.api';
import { extractApiErrorMessage, formatDate, formatTime } from '@/features/attendance/attendance.utils';
import { useAppSelector } from '@/store/hooks';

export default function AttendanceSecurityPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout] = useLogoutMutation();
  const isAuthorized = user?.role === 'admin' || user?.role === 'hr_manager';

  useEffect(() => {
    if (user && !isAuthorized) router.replace('/attendance');
  }, [user, isAuthorized, router]);

  const [issueQr, { data: qrData, isLoading: isIssuingQr }] = useIssueQrTokenMutation();
  const { data: geofences } = useListGeofencesQuery(undefined, { skip: !isAuthorized });
  const [createGeofence, { isLoading: isCreatingGeo }] = useCreateGeofenceMutation();
  const { data: devices } = useListDevicesQuery(undefined, { skip: !isAuthorized });
  const [updateDevice] = useUpdateDeviceApprovalMutation();
  const { data: flags } = useListSecurityFlagsQuery(undefined, { skip: !isAuthorized });
  const [reviewFlag] = useReviewSecurityFlagMutation();

  const [geoName, setGeoName] = useState('HQ Office');
  const [geoLat, setGeoLat] = useState('10.0159');
  const [geoLon, setGeoLon] = useState('76.3419');
  const [geoRadius, setGeoRadius] = useState(150);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    if (!autoRefresh || !isAuthorized) return;
    issueQr({ officeId: 'HQ' });
    const interval = setInterval(() => {
      issueQr({ officeId: 'HQ' });
    }, 55_000);
    return () => clearInterval(interval);
  }, [autoRefresh, isAuthorized, issueQr]);

  useEffect(() => {
    if (!qrData?.token) {
      setQrImageUrl(null);
      return;
    }
    const qrUrl = `${window.location.origin}/attendance?qr=${encodeURIComponent(qrData.token)}`;
    QRCode.toDataURL(qrUrl, { width: 220, margin: 2 })
      .then(setQrImageUrl)
      .catch(() => setQrImageUrl(null));
  }, [qrData]);

  async function handleAddGeofence(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await createGeofence({
        name: geoName,
        latitude: Number(geoLat),
        longitude: Number(geoLon),
        radiusMeters: Number(geoRadius),
      }).unwrap();
      setFeedback('Office geofence saved.');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Failed to save geofence.'));
    }
  }

  function handleDownloadQr() {
    if (!qrData) return;
    if (qrImageUrl) {
      const a = document.createElement('a');
      a.href = qrImageUrl;
      a.download = `office-qr-${new Date().toISOString().slice(0, 19)}.png`;
      a.click();
      return;
    }
    const blob = new Blob([qrData.token], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `office-qr-token-${new Date().toISOString().slice(0, 19)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (!user || !isAuthorized) return null;

  return (
    <AppShell
      userEmail={user.email}
      userRole={user.role}
      pageTitle="QR & Security Management"
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {feedback && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#EEF7F3] border border-[#CBE5D8] text-[#18845B] text-[13px]">
            <CheckCircle2 className="w-4 h-4" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#FDF4F4] border border-[#EBCACA] text-[#C44545] text-[13px]">
            <AlertTriangle className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Dynamic Office QR Code */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#244C68]" />
              <div>
                <h2 className="text-[16px] font-semibold text-[#18212F]">
                  Dynamic Office QR Code
                </h2>
                <p className="text-[12px] text-[#687385]">
                  Short-lived (60s), server-signed, single-use QR token for office check-in/out.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-[13px] text-[#18212F]">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                Auto-refresh (55s)
              </label>
              <button
                type="button"
                disabled={isIssuingQr}
                onClick={() => issueQr({ officeId: 'HQ' })}
                className="px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52] disabled:opacity-50"
              >
                {isIssuingQr ? 'Generating...' : 'Generate Dynamic QR'}
              </button>
              {qrData && (
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-medium border border-[#E5E8EC] hover:bg-[#F6F7F8]"
                >
                  <Download className="w-4 h-4" />
                  Download Token
                </button>
              )}
            </div>
          </div>

          {qrData && (
            <div className="p-4 rounded-md bg-[#F6F7F8] border border-[#E5E8EC] flex flex-col sm:flex-row items-center gap-4">
              {qrImageUrl && (
                <img
                  src={qrImageUrl}
                  alt="Office Attendance QR Code"
                  className="w-44 h-44 rounded border border-[#E5E8EC] bg-[#FFFFFF] p-1"
                />
              )}
              <div className="space-y-2 flex-1 min-w-0">
                <p className="text-[12px] text-[#687385]">
                  Expires at: <strong className="text-[#18212F]">{formatTime(qrData.expiresAt)}</strong>
                </p>
                <code className="block text-[12px] break-all bg-[#FFFFFF] p-2.5 rounded border border-[#E5E8EC] text-[#18212F]">
                  {qrData.token}
                </code>
              </div>
            </div>
          )}
        </section>

        {/* Office Geofence Configuration */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#687385]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">
              Office Geofence Configuration
            </h2>
          </div>
          <form onSubmit={handleAddGeofence} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={geoName}
              onChange={(e) => setGeoName(e.target.value)}
              placeholder="Office Name"
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="number"
              step="any"
              required
              value={geoLat}
              onChange={(e) => setGeoLat(e.target.value)}
              placeholder="Latitude"
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="number"
              step="any"
              required
              value={geoLon}
              onChange={(e) => setGeoLon(e.target.value)}
              placeholder="Longitude"
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <input
              type="number"
              min={20}
              required
              value={geoRadius}
              onChange={(e) => setGeoRadius(Number(e.target.value))}
              placeholder="Radius (m)"
              className="px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
            />
            <button
              type="submit"
              disabled={isCreatingGeo}
              className="px-4 py-2 rounded-md text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] hover:bg-[#193B52]"
            >
              Add Geofence
            </button>
          </form>

          {geofences && geofences.length > 0 && (
            <div className="divide-y divide-[#E5E8EC] text-[13px]">
              {geofences.map((g) => (
                <div key={g.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium text-[#18212F]">{g.name}</span>
                  <span className="text-[#687385] tabular-nums">
                    {g.latitude}, {g.longitude} · {g.radiusMeters}m radius
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Registered Employee Devices */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#687385]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">
              Registered Employee Devices
            </h2>
          </div>
          {!devices || devices.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No employee devices registered yet.</p>
          ) : (
            <div className="divide-y divide-[#E5E8EC] text-[13px]">
              {devices.map((d) => (
                <div key={d.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-[#18212F]">
                      {d.employee.firstName} {d.employee.lastName}
                    </span>{' '}
                    <span className="text-[#687385]">· {d.deviceName || d.deviceFingerprint}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateDevice({ id: d.id, isApproved: !d.isApproved })}
                    className={`px-3 py-1 rounded text-[12px] font-medium ${
                      d.isApproved
                        ? 'bg-[#EEF7F3] text-[#18845B] border border-[#CBE5D8]'
                        : 'bg-[#FEF7EC] text-[#B7791F] border border-[#F3DFC1]'
                    }`}
                  >
                    {d.isApproved ? 'Approved (Click to Revoke)' : 'Pending (Click to Approve)'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Suspicious Activity / Security Flags */}
        <section className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#C44545]" />
            <h2 className="text-[16px] font-semibold text-[#18212F]">
              Suspicious Activity &amp; Security Flags
            </h2>
          </div>
          {!flags || flags.length === 0 ? (
            <p className="text-[13px] text-[#687385]">No security flags detected.</p>
          ) : (
            <div className="divide-y divide-[#E5E8EC] text-[13px]">
              {flags.map((f) => (
                <div key={f.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-[#C44545]">{f.flagType}</span>{' '}
                    <span className="text-[#18212F]">
                      · {f.employee.firstName} {f.employee.lastName} ({f.employee.employeeCode})
                    </span>
                    <p className="text-[12px] text-[#687385]">
                      {formatDate(f.createdAt)} {formatTime(f.createdAt)} · Severity: {f.severity}
                    </p>
                  </div>
                  {f.status === 'PENDING' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewFlag({ id: f.id, status: 'REVIEWED' })}
                        className="px-3 py-1 rounded text-[12px] bg-[#244C68] text-[#FFFFFF]"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewFlag({ id: f.id, status: 'DISMISSED' })}
                        className="px-3 py-1 rounded text-[12px] border border-[#E5E8EC]"
                      >
                        Dismiss
                      </button>
                    </div>
                  ) : (
                    <span className="text-[12px] text-[#687385]">{f.status}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
