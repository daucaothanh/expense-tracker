import db from '../config/db.js';

// Lấy tất cả giao dịch (dành cho nhân viên/admin) - chỉ xem
export const listAllTransactionsForAdmin = (req, res) => {
    const query = `
        SELECT t.*, c.name as category_name, cust.full_name as customer_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN customers cust ON t.customer_id = cust.id
        ORDER BY t.transaction_date DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Lỗi khi lấy giao dịch cho admin:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(200).json({ success: true, data: results });
    });
};
