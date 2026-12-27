import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermissions } from '../../middleware/authorize.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { PERMISSIONS } from '../auth/permissions.js';
import {
  createEmployeeController,
  deleteEmployeeController,
  getEmployeeController,
  linkUserAccountController,
  listEmployeesController,
  updateEmployeeController,
  updateEmployeeStatusController,
} from './employee.controller.js';
import {
  createEmployeeSchema,
  employeeIdParamSchema,
  linkUserAccountSchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
} from './employee.schema.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requirePermissions(PERMISSIONS.EMPLOYEES_WRITE),
  validate({ body: createEmployeeSchema }),
  createEmployeeController,
);

router.get(
  '/',
  requirePermissions(PERMISSIONS.EMPLOYEES_READ),
  validate({ query: listEmployeesQuerySchema }),
  listEmployeesController,
);

router.get(
  '/:id',
  validate({ params: employeeIdParamSchema }),
  getEmployeeController,
);

router.patch(
  '/:id',
  requirePermissions(PERMISSIONS.EMPLOYEES_WRITE),
  validate({ params: employeeIdParamSchema, body: updateEmployeeSchema }),
  updateEmployeeController,
);

router.patch(
  '/:id/status',
  requirePermissions(PERMISSIONS.EMPLOYEES_WRITE),
  validate({ params: employeeIdParamSchema, body: updateEmployeeStatusSchema }),
  updateEmployeeStatusController,
);

router.post(
  '/:id/link-user',
  requirePermissions(PERMISSIONS.EMPLOYEES_WRITE),
  validate({ params: employeeIdParamSchema, body: linkUserAccountSchema }),
  linkUserAccountController,
);

router.delete(
  '/:id',
  requirePermissions(PERMISSIONS.EMPLOYEES_WRITE),
  validate({ params: employeeIdParamSchema }),
  deleteEmployeeController,
);

export default router;
