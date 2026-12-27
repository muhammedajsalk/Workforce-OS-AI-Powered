import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermissions } from '../../middleware/authorize.middleware.js';
import { requireDepartmentScope } from '../../middleware/scope.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { PERMISSIONS } from '../auth/permissions.js';
import {
  assignEmployeesController,
  assignManagerController,
  createDepartmentController,
  deleteDepartmentController,
  getDepartmentController,
  listDepartmentsController,
  updateDepartmentController,
} from './department.controller.js';
import {
  assignEmployeesSchema,
  assignManagerSchema,
  createDepartmentSchema,
  departmentIdParamSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from './department.schema.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requirePermissions(PERMISSIONS.DEPARTMENTS_WRITE),
  validate({ body: createDepartmentSchema }),
  createDepartmentController,
);

router.get(
  '/',
  requirePermissions(PERMISSIONS.DEPARTMENTS_READ),
  validate({ query: listDepartmentsQuerySchema }),
  listDepartmentsController,
);

router.get(
  '/:id',
  requirePermissions(PERMISSIONS.DEPARTMENTS_READ),
  validate({ params: departmentIdParamSchema }),
  requireDepartmentScope((req) => req.params.id as string),
  getDepartmentController,
);

router.patch(
  '/:id',
  requirePermissions(PERMISSIONS.DEPARTMENTS_WRITE),
  validate({ params: departmentIdParamSchema, body: updateDepartmentSchema }),
  updateDepartmentController,
);

router.patch(
  '/:id/manager',
  requirePermissions(PERMISSIONS.DEPARTMENTS_WRITE),
  validate({ params: departmentIdParamSchema, body: assignManagerSchema }),
  assignManagerController,
);

router.post(
  '/:id/employees',
  requirePermissions(PERMISSIONS.DEPARTMENTS_WRITE),
  validate({ params: departmentIdParamSchema, body: assignEmployeesSchema }),
  assignEmployeesController,
);

router.delete(
  '/:id',
  requirePermissions(PERMISSIONS.DEPARTMENTS_WRITE),
  validate({ params: departmentIdParamSchema }),
  deleteDepartmentController,
);

export default router;
