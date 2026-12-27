import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  changePasswordController,
  loginController,
  logoutController,
  refreshController,
} from './auth.controller.js';
import { changePasswordSchema, loginSchema } from './auth.schema.js';

const router = Router();

router.post('/login', validate({ body: loginSchema }), loginController);
router.post('/refresh', refreshController);
router.post('/logout', logoutController);
router.post(
  '/change-password',
  authenticate,
  validate({ body: changePasswordSchema }),
  changePasswordController,
);

export default router;
