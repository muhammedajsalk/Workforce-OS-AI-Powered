import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermissions } from '../../middleware/authorize.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { PERMISSIONS } from '../auth/permissions.js';
import {
  assignShiftHandler,
  createHolidayHandler,
  createShiftHandler,
  deleteHolidayHandler,
  getOrgSettingsHandler,
  listEmployeeShiftsHandler,
  listHolidaysHandler,
  listShiftsHandler,
  updateOrgSettingsHandler,
  updateShiftHandler,
} from './shift.controller.js';
import {
  assignShiftSchema,
  createHolidaySchema,
  createShiftSchema,
  updateOrgSettingsSchema,
  updateShiftSchema,
} from './shift.schema.js';

const router = Router();

router.use(authenticate);

// Organization attendance policy & timezone (Admin only for write)
router.get('/settings', requirePermissions(PERMISSIONS.POLICIES_READ), getOrgSettingsHandler);
router.put(
  '/settings',
  requirePermissions(PERMISSIONS.SETTINGS_MANAGE),
  validate(updateOrgSettingsSchema),
  updateOrgSettingsHandler,
);

// Work shifts (Admin & HR Manager for write)
router.get('/', requirePermissions(PERMISSIONS.POLICIES_READ), listShiftsHandler);
router.post(
  '/',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  validate(createShiftSchema),
  createShiftHandler,
);
router.patch(
  '/:id',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  validate(updateShiftSchema),
  updateShiftHandler,
);

// Shift assignments
router.post(
  '/assignments',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  validate(assignShiftSchema),
  assignShiftHandler,
);
router.get(
  '/assignments/:employeeId',
  requirePermissions(PERMISSIONS.POLICIES_READ),
  listEmployeeShiftsHandler,
);

// Company holidays
router.get('/holidays', requirePermissions(PERMISSIONS.POLICIES_READ), listHolidaysHandler);
router.post(
  '/holidays',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  validate(createHolidaySchema),
  createHolidayHandler,
);
router.delete(
  '/holidays/:id',
  requirePermissions(PERMISSIONS.POLICIES_WRITE),
  deleteHolidayHandler,
);

export default router;
