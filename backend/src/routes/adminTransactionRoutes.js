import express from 'express';
import { listAllTransactionsForAdmin } from '../controllers/adminTransactionController.js';
import { authMiddleware, isEmployee } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.use(isEmployee);

router.get('/', listAllTransactionsForAdmin);

export default router;
