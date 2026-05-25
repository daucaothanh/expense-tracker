import db from '../config/db.js';

// Lấy tất cả danh mục
export const listCategories = (req, res) => {
    const query = 'SELECT * FROM categories ORDER BY id ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Lỗi khi lấy danh mục:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(200).json({ success: true, data: results });
    });
};

// Tạo danh mục mới
export const createCategory = (req, res) => {
    const { name } = req.body;
    if (!name || name.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống' });
    }

    const query = 'INSERT INTO categories (name) VALUES (?)';
    db.query(query, [name.trim()], (err, results) => {
        if (err) {
            console.error('Lỗi khi tạo danh mục:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(201).json({ success: true, message: 'Tạo danh mục thành công', id: results.insertId });
    });
};

// Cập nhật danh mục
export const updateCategory = (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống' });
    }

    const query = 'UPDATE categories SET name = ? WHERE id = ?';
    db.query(query, [name.trim(), id], (err, results) => {
        if (err) {
            console.error('Lỗi khi cập nhật danh mục:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }
        res.status(200).json({ success: true, message: 'Cập nhật danh mục thành công' });
    });
};

// Xóa danh mục
export const deleteCategory = (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM categories WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Lỗi khi xóa danh mục:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }
        res.status(200).json({ success: true, message: 'Xóa danh mục thành công' });
    });
};
