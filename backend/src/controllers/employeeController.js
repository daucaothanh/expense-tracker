import db from '../config/db.js';
import bcrypt from 'bcryptjs';

// @desc    Lấy danh sách tất cả nhân viên (Chỉ Admin)
// @route   GET /api/employees
export const getAllEmployees = (req, res) => {
    const query = `
        SELECT e.id, e.full_name, e.email, e.position_id, e.status, e.created_at, p.name as position_name 
        FROM employees e 
        LEFT JOIN positions p ON e.position_id = p.id
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Lỗi lấy danh sách nhân viên:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }
        res.status(200).json({ success: true, data: results });
    });
};

// @desc    Thêm nhân viên mới (Chỉ dành cho Quản trị viên)
// @route   POST /api/employees
export const addEmployee = (req, res) => {
    const { full_name, email, password, position_id } = req.body;

    if (!full_name || !email || !position_id) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin nhân viên' });
    }

    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Email không đúng định dạng' });
    }

    // Kiểm tra email tồn tại
    const checkEmailQuery = 'SELECT id FROM employees WHERE email = ?';
    db.query(checkEmailQuery, [email], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email nhân viên:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email nhân viên này đã được sử dụng' });
        }

        // Nếu không có mật khẩu gửi lên, dùng mặc định '123456'
        const passwordToUse = (password && password.trim().length > 0) ? password : '123456';

        // Mã hóa mật khẩu
        bcrypt.hash(passwordToUse, 10, (err, hashedPassword) => {
            if (err) {
                console.error('Lỗi mã hóa mật khẩu nhân viên:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }

            const insertQuery = 'INSERT INTO employees (full_name, email, password, position_id, status) VALUES (?, ?, ?, ?, 1)';
            db.query(insertQuery, [full_name, email, hashedPassword, position_id], (err, results) => {
                if (err) {
                    console.error('Lỗi thêm nhân viên mới:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
                }

                res.status(201).json({ 
                    success: true, 
                    message: 'Thêm nhân viên mới thành công (mật khẩu mặc định là 123456 nếu không cung cấp)',
                    data: { id: results.insertId, full_name, email, position_id }
                });
            });
        });
    });
};

// @desc    Xem thống kê chi tiêu của một khách hàng bất kỳ (Dành cho mọi nhân viên)
// @route   GET /api/employees/customer-summary/:customer_id
export const getCustomerSummaryByEmployee = (req, res) => {
    const { customer_id } = req.params;

    // Truy vấn tổng tiền của khách hàng trong tháng hiện tại
    const totalQuery = `
        SELECT SUM(amount) as total_month 
        FROM transactions 
        WHERE customer_id = ?
        AND MONTH(transaction_date) = MONTH(CURRENT_DATE()) 
        AND YEAR(transaction_date) = YEAR(CURRENT_DATE())
    `;

    db.query(totalQuery, [customer_id], (err, totalResults) => {
        if (err) {
            console.error('Lỗi khi nhân viên lấy tổng chi tiêu khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        // Truy vấn chi tiêu theo danh mục của khách hàng trong tháng hiện tại
        const categoryQuery = `
            SELECT c.name as category, SUM(t.amount) as total 
            FROM transactions t 
            JOIN categories c ON t.category_id = c.id 
            WHERE t.customer_id = ?
            AND MONTH(t.transaction_date) = MONTH(CURRENT_DATE()) 
            AND YEAR(t.transaction_date) = YEAR(CURRENT_DATE()) 
            GROUP BY c.name
        `;

        db.query(categoryQuery, [customer_id], (err, categoryResults) => {
            if (err) {
                console.error('Lỗi khi nhân viên lấy thống kê danh mục khách hàng:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }

            res.status(200).json({
                success: true,
                customer_id,
                summary: {
                    total_month: totalResults[0].total_month || 0,
                    by_category: categoryResults
                }
            });
        });
    });
};

// @desc    Cập nhật thông tin nhân viên (Chỉ Admin)
// @route   PUT /api/employees/:id
export const updateEmployee = (req, res) => {
    const { id } = req.params;
    const { full_name, email, position_id, status } = req.body;

    if (!full_name || !email || !position_id) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đủ các thông tin bắt buộc' });
    }

    // Kiểm tra email trùng (loại trừ ID hiện tại)
    const checkEmailQuery = 'SELECT id FROM employees WHERE email = ? AND id != ?';
    db.query(checkEmailQuery, [email, id], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email khi cập nhật:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email này đã được sử dụng bởi nhân viên khác' });
        }

        const updateQuery = 'UPDATE employees SET full_name = ?, email = ?, position_id = ?, status = ? WHERE id = ?';
        const queryParams = [full_name, email, position_id, status, id];

        db.query(updateQuery, queryParams, (err, results) => {
            if (err) {
                console.error('Lỗi khi cập nhật nhân viên:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }
            
            if (results.affectedRows === 0) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
            }
            
            res.status(200).json({ success: true, message: 'Cập nhật thông tin nhân viên thành công (Mật khẩu không thay đổi ở đây)' });
        });
    });
};

// Xóa hàm execute_update không còn cần thiết

// @desc    Xóa nhân viên (Chỉ Admin)
// @route   DELETE /api/employees/:id
export const deleteEmployee = (req, res) => {
    const { id } = req.params;

    // Không được tự xóa chính mình (Admin hiện tại)
    if (parseInt(id) === req.user.id) {
        return res.status(400).json({ success: false, message: 'Bạn không thể tự xóa chính mình' });
    }

    const query = 'DELETE FROM employees WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Lỗi khi xóa nhân viên:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên để xóa' });
        }

        res.status(200).json({ success: true, message: 'Xóa nhân viên thành công' });
    });
};
