import express from 'express';
import { registerCustomer, loginCustomer, loginEmployee, logout, updateProfile } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', registerCustomer);
router.post('/login/customer', loginCustomer);
router.post('/login/employee', loginEmployee);
router.post('/logout', authMiddleware, logout);
router.put('/profile', authMiddleware, updateProfile);

export default router;
