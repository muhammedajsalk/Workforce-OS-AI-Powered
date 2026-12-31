import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermissions } from '../../middleware/authorize.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { PERMISSIONS } from '../auth/permissions.js';
import {
  checkInHandler,
  checkOutHandler,
  createAttendanceEventHandler,
  getMyAttendanceHandler,
} from './attendance.controller.js';
import {
  createAttendanceEventSchema,
  emptyAttendanceActionSchema,
  getMyAttendanceSchema,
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

export default router;
