import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/app-error.js';

export interface QrTokenPayload {
  jti: string;
  officeId: string;
  iat: number;
  exp: number;
}

function getQrSigningKey(): string {
  return env.JWT_ACCESS_SECRET;
}

/**
 * Generates a short-lived, server-signed dynamic QR token.
 */
export function generateQrToken(officeId: string, ttlSeconds = 60): {
  token: string;
  expiresAt: string;
} {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: QrTokenPayload = {
    jti: crypto.randomUUID(),
    officeId,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getQrSigningKey())
    .update(encoded)
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  };
}

/**
 * Verifies a server-signed QR token's signature and expiration.
 */
export function verifyQrToken(token: string): QrTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new AppError('Invalid QR token format', 401, 'INVALID_QR_TOKEN');
  }

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getQrSigningKey())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new AppError('Invalid QR token signature', 401, 'INVALID_QR_TOKEN');
  }

  let payload: QrTokenPayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as QrTokenPayload;
  } catch {
    throw new AppError('Malformed QR token payload', 401, 'INVALID_QR_TOKEN');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || nowSec > payload.exp) {
    throw new AppError('QR token has expired', 401, 'QR_TOKEN_EXPIRED');
  }

  return payload;
}

/**
 * Haversine distance in meters between two WGS84 coordinates.
 * Used as a risk indicator only — GPS coordinates are never definitive proof of presence.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const rateLimitStore = new Map<string, number[]>();

export function attendanceRateLimit(maxRequests = 10, windowMs = 60_000) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const key = req.user?.id || req.ip || 'anonymous';
    const now = Date.now();
    const timestamps = (rateLimitStore.get(key) ?? []).filter((t) => now - t < windowMs);

    if (timestamps.length >= maxRequests) {
      next(
        new AppError(
          'Too many attendance verification requests. Please wait before retrying.',
          429,
          'TOO_MANY_REQUESTS',
        ),
      );
      return;
    }

    timestamps.push(now);
    rateLimitStore.set(key, timestamps);
    next();
  };
}
