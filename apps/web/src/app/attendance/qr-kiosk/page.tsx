'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { useIssueQrTokenMutation } from '@/features/attendance/attendance.api';
import { formatTime } from '@/features/attendance/attendance.utils';
import { useAppSelector } from '@/store/hooks';

export default function QrKioskPage() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const isAuthorized = user?.role === 'admin' || user?.role === 'hr_manager';

  const [issueQr, { data: qrData }] = useIssueQrTokenMutation();
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (user && !isAuthorized) {
      router.replace('/attendance');
    }
  }, [user, isAuthorized, router]);

  useEffect(() => {
    if (!isAuthorized) return;
    issueQr({ officeId: 'HQ' });
    const interval = setInterval(() => {
      issueQr({ officeId: 'HQ' });
    }, 55_000);
    return () => clearInterval(interval);
  }, [isAuthorized, issueQr]);

  useEffect(() => {
    if (!qrData?.token) return;
    const qrUrl = `${window.location.origin}/attendance?qr=${encodeURIComponent(qrData.token)}`;
    QRCode.toDataURL(qrUrl, { width: 320, margin: 2 })
      .then(setQrImageUrl)
      .catch(() => setQrImageUrl(null));
  }, [qrData]);

  if (!user || !isAuthorized) return null;

  return (
    <main className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-6">
      <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-xl p-8 max-w-md w-full text-center space-y-5">
        <div>
          <h1 className="text-[22px] font-semibold text-[#18212F]">Workforce OS</h1>
          <p className="text-[13px] text-[#687385] mt-1">
            Scan with your phone on /attendance to Check In or Check Out
          </p>
        </div>

        <div className="flex justify-center">
          {qrImageUrl ? (
            <img
              src={qrImageUrl}
              alt="Office Attendance QR Code"
              className="w-72 h-72 rounded-lg border border-[#E5E8EC] p-2 bg-[#FFFFFF]"
            />
          ) : (
            <div className="w-72 h-72 rounded-lg border border-[#E5E8EC] flex items-center justify-center text-[13px] text-[#687385]">
              Generating QR...
            </div>
          )}
        </div>

        {qrData && (
          <p className="text-[12px] text-[#687385]">
            Auto-refreshes every 55s · Expires at{' '}
            <strong className="text-[#18212F]">{formatTime(qrData.expiresAt)}</strong>
          </p>
        )}
      </div>
    </main>
  );
}
