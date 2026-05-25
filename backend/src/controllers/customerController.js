import db from '../config/db.js';
import bcrypt from 'bcryptjs';

// Lấy tất cả khách hàng
export const listCustomers = (req, res) => {
    const query = 'SELECT id, full_name, email, status, created_at FROM customers ORDER BY id ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Lỗi khi lấy khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(200).json({ success: true, data: results });
    });
};

// Tạo khách hàng mới (mật khẩu mặc định khachhang123)
export const createCustomer = (req, res) => {
    const { full_name, email } = req.body;

    if (!full_name || !email) {
        return res.status(400).json({ success: false, message: 'Vui lòng cung cấp họ tên và email' });
    }

    const checkQuery = 'SELECT id FROM customers WHERE email = ?';
    db.query(checkQuery, [email], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email khi tạo khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email này đã được sử dụng' });
        }

        const defaultPassword = 'khachhang123';
        bcrypt.hash(defaultPassword, 10, (err, hashedPassword) => {
            if (err) {
                console.error('Lỗi hash mật khẩu mặc định:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }

            const insertQuery = 'INSERT INTO customers (full_name, email, password, status) VALUES (?, ?, ?, 1)';
            db.query(insertQuery, [full_name, email, hashedPassword], (err, results2) => {
                if (err) {
                    console.error('Lỗi khi lưu khách hàng:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
                }

                res.status(201).json({ success: true, message: 'Tạo khách hàng thành công', id: results2.insertId });
            });
        });
    });
};

// Cập nhật khách hàng (full_name, email, status)
export const updateCustomer = (req, res) => {
    const { id } = req.params;
    const { full_name, email, status } = req.body;

    if (!full_name || !email) {
        return res.status(400).json({ success: false, message: 'Vui lòng cung cấp họ tên và email' });
    }

    const checkQuery = 'SELECT id FROM customers WHERE email = ? AND id != ?';
    db.query(checkQuery, [email, id], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email khi cập nhật khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email này đã được sử dụng' });
        }

        const query = 'UPDATE customers SET full_name = ?, email = ?, status = ? WHERE id = ?';
        db.query(query, [full_name, email, status ? 1 : 0, id], (err, results2) => {
            if (err) {
                console.error('Lỗi khi cập nhật khách hàng:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
            }
            if (results2.affectedRows === 0) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy khách hàng' });
            }
            res.status(200).json({ success: true, message: 'Cập nhật khách hàng thành công' });
        });
    });
};

// Xóa khách hàng
export const deleteCustomer = (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM customers WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Lỗi khi xóa khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy khách hàng' });
        }
        res.status(200).json({ success: true, message: 'Xóa khách hàng thành công' });
    });
};
