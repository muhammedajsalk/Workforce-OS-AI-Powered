import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermissions } from '../../middleware/authorize.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { PERMISSIONS } from '../auth/permissions.js';
import {
  checkInHandler,
  checkOutHandler,
  createAttendanceEventHandler,
  createCorrectionRequestHandler,
  createGeofenceHandler,
  decideCorrectionRequestHandler,
  decideDepartmentCorrectionRequestHandler,
  getAttendanceReportHandler,
  getMyAttendanceHandler,
  issueQrTokenHandler,
  listAllAttendanceHandler,
  listAttendanceAuditHandler,
  listCorrectionRequestsHandler,
  listDepartmentAttendanceHandler,
  listDepartmentCorrectionRequestsHandler,
  listDevicesHandler,
  listGeofencesHandler,
  listSecurityFlagsHandler,
  reviewSecurityFlagHandler,
  updateDeviceHandler,
  verifyQrScanHandler,
} from './attendance.controller.js';
import { attendanceRateLimit } from './attendance.verification.js';
import {
  createAttendanceEventSchema,
  createCorrectionRequestSchema,
  decideCorrectionRequestSchema,
  emptyAttendanceActionSchema,
  getMyAttendanceSchema,
  listAllAttendanceSchema,
  listCorrectionRequestsSchema,
} from './attendance.schema.js';

const router = Router();

router.use(authenticate);

router.post(
  '/events',
  requirePermissions(PERMISSIONS.ATTENDANCE_WRITE_OWN),
  validate(createAttendanceEventSchema),
  createAttendanceEventHandler,
);

router.post(
  '/check-in',
  requirePermissions(PERMISSIONS.ATTENDANCE_WRITE_OWN),
  validate(emptyAttendanceActionSchema),
  checkInHandler,
);

router.post(
  '/check-out',
  requirePermissions(PERMISSIONS.ATTENDANCE_WRITE_OWN),
  validate(emptyAttendanceActionSchema),
  checkOutHandler,
);

router.get(
  '/me',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_OWN),
  validate(getMyAttendanceSchema),
  getMyAttendanceHandler,
);

router.get(
  '/',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_ALL),
  validate(listAllAttendanceSchema),
  listAllAttendanceHandler,
);

router.post(
  '/correction-requests',
  requirePermissions(PERMISSIONS.ATTENDANCE_WRITE_OWN),
  validate(createCorrectionRequestSchema),
  createCorrectionRequestHandler,
);

router.get(
  '/correction-requests',
  requirePermissions(PERMISSIONS.ATTENDANCE_CORRECT),
  validate(listCorrectionRequestsSchema),
  listCorrectionRequestsHandler,
);

router.post(
  '/correction-requests/:id/decision',
  requirePermissions(PERMISSIONS.ATTENDANCE_CORRECT),
  validate(decideCorrectionRequestSchema),
  decideCorrectionRequestHandler,
);

router.get(
  '/audit',
  requirePermissions(PERMISSIONS.AUDIT_READ),
  listAttendanceAuditHandler,
);

router.get(
  '/department',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_DEPARTMENT),
  validate(listAllAttendanceSchema),
  listDepartmentAttendanceHandler,
);

router.get(
  '/department/correction-requests',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_DEPARTMENT, PERMISSIONS.APPROVALS_MANAGE),
  validate(listCorrectionRequestsSchema),
  listDepartmentCorrectionRequestsHandler,
);

router.post(
  '/department/correction-requests/:id/decision',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_DEPARTMENT, PERMISSIONS.APPROVALS_MANAGE),
  validate(decideCorrectionRequestSchema),
  decideDepartmentCorrectionRequestHandler,
);

router.post(
  '/verify-scan',
  requirePermissions(PERMISSIONS.ATTENDANCE_WRITE_OWN),
  attendanceRateLimit(15, 60_000),
  verifyQrScanHandler,
);

router.post(
  '/security/qr-token',
  requirePermissions(PERMISSIONS.ATTENDANCE_CORRECT),
  issueQrTokenHandler,
);

router.get(
  '/security/geofences',
  requirePermissions(PERMISSIONS.POLICIES_READ),
  listGeofencesHandler,
);

router.post(
  '/security/geofences',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  createGeofenceHandler,
);

router.get(
  '/security/devices',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_ALL),
  listDevicesHandler,
);

router.patch(
  '/security/devices/:id',
  requirePermissions(PERMISSIONS.ATTENDANCE_CORRECT),
  updateDeviceHandler,
);

router.get(
  '/security/flags',
  requirePermissions(PERMISSIONS.ATTENDANCE_READ_ALL),
  listSecurityFlagsHandler,
);

router.post(
  '/security/flags/:id/review',
  requirePermissions(PERMISSIONS.ATTENDANCE_CORRECT),
  reviewSecurityFlagHandler,
);

router.get('/reports', getAttendanceReportHandler);

export default router;
