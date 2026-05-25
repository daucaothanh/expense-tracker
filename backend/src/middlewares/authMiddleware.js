import db from '../config/db.js';

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để thực hiện chức năng này' });
    }

    const token = authHeader.split(' ')[1];

    const query = `
        SELECT pat.tokenable_id, pat.tokenable_type, 
               CASE 
                   WHEN pat.tokenable_type = 'Employee' THEN e.position_id 
                   ELSE NULL 
               END as position_id
        FROM personal_access_tokens pat
        LEFT JOIN employees e ON pat.tokenable_type = 'Employee' AND pat.tokenable_id = e.id
        WHERE pat.token = ? AND (pat.expires_at IS NULL OR pat.expires_at > CURRENT_TIMESTAMP)
    `;

    db.query(query, [token], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra token:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ' });
        }

        const { tokenable_id, tokenable_type, position_id } = results[0];

        // Gán thông tin người dùng và token vào request
        req.user = {
            id: tokenable_id,
            type: tokenable_type,
            position_id: position_id
        };
        req.token = token;

        next();
    });
};

// Middleware kiểm tra khách hàng
export const isCustomer = (req, res, next) => {
    if (req.user && req.user.type === 'Customer') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Chỉ khách hàng mới có quyền thực hiện chức năng này' });
    }
};

// Middleware kiểm tra nhân viên chung
export const isEmployee = (req, res, next) => {
    if (req.user && req.user.type === 'Employee') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Chỉ nhân viên mới có quyền thực hiện chức năng này' });
    }
};

// Middleware kiểm tra Quản trị viên (position_id = 1)
export const isAdmin = (req, res, next) => {
    if (req.user && req.user.type === 'Employee' && req.user.position_id === 1) {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Bạn không có quyền Quản trị viên để thực hiện chức năng này' });
    }
};
