import express from 'express';
import { 
    addEmployee, 
    updateEmployee, 
    deleteEmployee, 
    getAllEmployees,
    getCustomerSummaryByEmployee 
} from '../controllers/employeeController.js';
import { authMiddleware, isEmployee, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tất cả các route này yêu cầu đăng nhập và phải là Nhân viên
router.use(authMiddleware);
router.use(isEmployee);

// Các chức năng chỉ dành cho Quản trị viên (position_id = 1)
router.get('/', isAdmin, getAllEmployees);
router.post('/', isAdmin, addEmployee);
router.put('/:id', isAdmin, updateEmployee);
router.delete('/:id', isAdmin, deleteEmployee);

// Mọi nhân viên đều có thể xem thống kê của khách hàng
router.get('/customer-summary/:customer_id', getCustomerSummaryByEmployee);

export default router;
