// routes/userRoutes.ts
import express from 'express';
import { Router } from 'express';
const router: Router = express.Router();

import { 
  logoutUser, 
  loginUser, 
  update, 
  getUser, 
  getAllUsers, 
  deleteUser, 
  curr_user, 
  getConfig, 
  resetPassword, 
  register
} from '../controllers/UserController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';
import { login } from '@/controllers/AuthController.js';
import { employeeAuth } from '@/middlewares/employeeAuth.js';
import { adminAuth } from '@/middlewares/adminAuth.js';

router.post('/register', register);
router.put('/update/:id', update);
router.get('/:id', getUser);
router.get('/',getAllUsers);
router.get('/current/user/:id', curr_user);
router.delete('/:id', deleteUser);
router.get('/config/value', getConfig);
router.put('/reset-password/:id', resetPassword);

export default router;
