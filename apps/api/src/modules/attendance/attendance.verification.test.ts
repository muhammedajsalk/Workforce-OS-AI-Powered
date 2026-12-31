import { describe, expect, it } from 'vitest';
import { AppError } from '../../utils/app-error.js';
import {
  calculateDistanceMeters,
  generateQrToken,
  verifyQrToken,
} from './attendance.verification.js';

describe('Attendance Verification & Security Utilities', () => {
  it('generates and verifies a valid short-lived QR token', () => {
    const { token } = generateQrToken('office-hq', 60);
    const payload = verifyQrToken(token);
    expect(payload.officeId).toBe('office-hq');
    expect(payload.jti).toBeTruthy();
  });

  it('rejects expired QR tokens', () => {
    const { token } = generateQrToken('office-hq', -10);
    try {
      verifyQrToken(token);
      expect.fail('Expected AppError');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(401);
      expect((err as AppError).code).toBe('QR_TOKEN_EXPIRED');
    }
  });

  it('rejects tampered QR tokens', () => {
    const { token } = generateQrToken('office-hq', 60);
    const tampered = `${token.slice(0, -4)}xxxx`;
    try {
      verifyQrToken(tampered);
      expect.fail('Expected AppError');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(401);
      expect((err as AppError).code).toBe('INVALID_QR_TOKEN');
    }
  });

  it('calculates Haversine distance in meters', () => {
    const dist = calculateDistanceMeters(10.0, 76.0, 10.001, 76.001);
    expect(dist).toBeGreaterThan(100);
    expect(dist).toBeLessThan(200);
  });
});
