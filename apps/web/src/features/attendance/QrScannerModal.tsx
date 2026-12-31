'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QrScannerModalProps {
  eventType: 'IN' | 'OUT';
  isSubmitting: boolean;
  onScanSuccess: (token: string) => void;
  onClose: () => void;
}

export function QrScannerModal({
  eventType,
  isSubmitting,
  onScanSuccess,
  onClose,
}: QrScannerModalProps) {
  const [manualToken, setManualToken] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    const elementId = 'workforce-qr-reader';
    const scanner = new Html5Qrcode(elementId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (handledRef.current) return;
          handledRef.current = true;
          scanner
            .stop()
            .catch(() => {})
            .finally(() => onScanSuccess(decodedText.trim()));
        },
        () => {},
      )
      .catch(() => {
        setCameraError(
          'Camera access unavailable or denied. You can paste the office QR token below.',
        );
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border border-[#E5E8EC] rounded-lg w-full max-w-md p-5 space-y-4">
        <h3 className="text-[16px] font-semibold text-[#18212F]">
          QR Verification — {eventType === 'IN' ? 'Check In' : 'Check Out'}
        </h3>

        <div
          id="workforce-qr-reader"
          className="w-full rounded-md overflow-hidden bg-[#F6F7F8] border border-[#E5E8EC]"
        />

        {cameraError && (
          <p className="text-[12px] text-[#B7791F]">{cameraError}</p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualToken.trim()) onScanSuccess(manualToken.trim());
          }}
          className="space-y-3"
        >
          <input
            type="text"
            placeholder="Or paste office QR token..."
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            className="w-full px-3 py-2 text-[13px] border border-[#E5E8EC] rounded-md"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[13px] font-medium border border-[#E5E8EC] rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !manualToken.trim()}
              className="px-4 py-2 text-[13px] font-medium bg-[#244C68] text-[#FFFFFF] rounded-md hover:bg-[#193B52] disabled:opacity-50"
            >
              {isSubmitting ? 'Verifying...' : 'Verify & Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
