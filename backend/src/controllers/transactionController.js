import db from '../config/db.js';

// @desc    Lấy tất cả giao dịch của khách hàng đang đăng nhập
// @route   GET /api/transactions
export const getAllTransactions = (req, res) => {
    const customer_id = req.user.id;

    const query = `
        SELECT t.*, c.name as category_name 
        FROM transactions t 
        LEFT JOIN categories c ON t.category_id = c.id 
        WHERE t.customer_id = ?
        ORDER BY t.transaction_date DESC
    `;

    db.query(query, [customer_id], (err, results) => {
        if (err) {
            console.error('Lỗi khi lấy danh sách giao dịch:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(200).json({ success: true, data: results });
    });
};

// @desc    Thêm giao dịch mới
// @route   POST /api/transactions
export const addTransaction = (req, res) => {
    const customer_id = req.user.id;
    const { title, amount, category_id, transaction_date } = req.body;

    if (!title || !amount || !transaction_date) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    const query = 'INSERT INTO transactions (customer_id, title, amount, category_id, transaction_date) VALUES (?, ?, ?, ?, ?)';
    const values = [customer_id, title, amount, category_id, transaction_date];

    db.query(query, values, (err, results) => {
        if (err) {
            console.error('Lỗi khi thêm giao dịch:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(201).json({ success: true, message: 'Thêm khoản chi tiêu thành công', id: results.insertId });
    });
};

// @desc    Xóa giao dịch
// @route   DELETE /api/transactions/:id
export const deleteTransaction = (req, res) => {
    const customer_id = req.user.id;
    const transaction_id = req.params.id;

    // Kiểm tra xem giao dịch có thuộc về khách hàng này không trước khi xóa
    const checkQuery = 'SELECT id FROM transactions WHERE id = ? AND customer_id = ?';
    db.query(checkQuery, [transaction_id, customer_id], (err, results) => {
        if (err) {
            console.error('Lỗi khi kiểm tra giao dịch trước khi xóa:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy khoản chi tiêu hoặc bạn không có quyền xóa' });
        }

        const deleteQuery = 'DELETE FROM transactions WHERE id = ?';
        db.query(deleteQuery, [transaction_id], (err) => {
            if (err) {
                console.error('Lỗi khi xóa giao dịch:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }
            res.status(200).json({ success: true, message: 'Đã xóa khoản chi tiêu thành công' });
        });
    });
};

// @desc    Thống kê tổng chi tiêu tháng hiện tại
// @route   GET /api/transactions/summary
export const getTransactionSummary = (req, res) => {
    const customer_id = req.user.id;

    // Truy vấn 1: Tổng tiền trong tháng hiện tại
    const totalQuery = `
        SELECT SUM(amount) as total_month 
        FROM transactions 
        WHERE customer_id = ?
        AND MONTH(transaction_date) = MONTH(CURRENT_DATE()) 
        AND YEAR(transaction_date) = YEAR(CURRENT_DATE())
    `;

    db.query(totalQuery, [customer_id], (err, totalResults) => {
        if (err) {
            console.error('Lỗi khi tính tổng chi tiêu:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }

        // Truy vấn 2: Chi tiêu theo từng danh mục trong tháng hiện tại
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
                console.error('Lỗi khi thống kê theo danh mục:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
            }

            res.status(200).json({
                success: true,
                summary: {
                    total_month: totalResults[0].total_month || 0,
                    by_category: categoryResults
                }
            });
        });
    });
};
