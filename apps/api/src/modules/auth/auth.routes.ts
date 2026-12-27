import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import { loginController, logoutController, refreshController } from './auth.controller.js';
import { loginSchema } from './auth.schema.js';

const router = Router();

router.post('/login', validate({ body: loginSchema }), loginController);
router.post('/refresh', refreshController);
router.post('/logout', logoutController);

export default router;
