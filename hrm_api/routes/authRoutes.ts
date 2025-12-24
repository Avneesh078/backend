import express from 'express';
import { Router } from 'express';

import { login } from '@/controllers/AuthController';
import { logoutUser } from '@/controllers/UserController';

const router: Router = express.Router();

router.post('/login', login);
router.post('/logout', logoutUser);

export default router;