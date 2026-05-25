import express from 'express';
import { 
    getAllTransactions, 
    addTransaction, 
    deleteTransaction, 
    getTransactionSummary 
} from '../controllers/transactionController.js';
import { authMiddleware, isCustomer } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tất cả các route này yêu cầu đăng nhập và phải là khách hàng
router.use(authMiddleware);
router.use(isCustomer);

router.get('/', getAllTransactions);
router.post('/', addTransaction);
router.delete('/:id', deleteTransaction);
router.get('/summary', getTransactionSummary);

export default router;
