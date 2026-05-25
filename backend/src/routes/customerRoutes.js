import express from 'express';
import { listCustomers, createCustomer, updateCustomer, deleteCustomer } from '../controllers/customerController.js';
import { authMiddleware, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.use(isAdmin);

router.get('/', listCustomers);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

export default router;
