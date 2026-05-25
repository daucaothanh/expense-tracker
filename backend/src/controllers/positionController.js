import db from '../config/db.js';

// Lấy danh sách positions (công khai)
export const listPositions = (req, res) => {
    const query = 'SELECT id, name FROM positions ORDER BY id ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Lỗi khi lấy positions:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }
        res.status(200).json({ success: true, data: results });
    });
};
