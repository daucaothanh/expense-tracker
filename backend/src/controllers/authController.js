import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// @desc    Đăng ký khách hàng mới
// @route   POST /api/auth/register
export const registerCustomer = (req, res) => {
    const { full_name, email, password } = req.body;

    // 1. Kiểm tra đầu vào
    if (!full_name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    if (full_name.length < 5) {
        return res.status(400).json({ success: false, message: 'Họ tên phải có ít nhất 5 ký tự' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Email không đúng định dạng' });
    }

    if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    // 2. Kiểm tra email đã tồn tại chưa
    const checkEmailQuery = 'SELECT id FROM customers WHERE email = ?';
    db.query(checkEmailQuery, [email], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email này đã được sử dụng' });
        }

        bcrypt.genSalt(10, (err, salt) => {
            if (err) {
                console.error('Lỗi tạo salt:', err);
                return res.status(500).json({ success: false, message: 'Lỗi mã hóa mật khẩu' });
            }

            bcrypt.hash(password, salt, (err, hashedPassword) => {
                if (err) {
                    console.error('Lỗi hash mật khẩu:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi mã hóa mật khẩu' });
                }

                const insertQuery = 'INSERT INTO customers (full_name, email, password, status) VALUES (?, ?, ?, 1)';
                db.query(insertQuery, [full_name, email, hashedPassword], (err, results) => {
                    if (err) {
                        console.error('Lỗi lưu khách hàng:', err);
                        return res.status(500).json({ success: false, message: 'Lỗi máy chủ', error: err.message });
                    }

                    res.status(201).json({ 
                        success: true, 
                        message: 'Đăng ký tài khoản thành công',
                        data: {
                            id: results.insertId,
                            full_name,
                            email
                        }
                    });
                });
            });
        });
    });
};

// @desc    Đăng nhập khách hàng
// @route   POST /api/auth/login/customer
export const loginCustomer = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    const query = 'SELECT * FROM customers WHERE email = ?';
    db.query(query, [email], (err, results) => {
        if (err) {
            console.error('Lỗi đăng nhập khách hàng:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
        }

        const user = results[0];

        if (user.status === 0) {
            return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa hoặc tạm dừng' });
        }

        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) {
                console.error('Lỗi kiểm tra mật khẩu:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }

            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
            }

            const token = crypto.randomBytes(40).toString('hex');
            const insertTokenQuery = 'INSERT INTO personal_access_tokens (tokenable_id, tokenable_type, token) VALUES (?, ?, ?)';
            
            db.query(insertTokenQuery, [user.id, 'Customer', token], (err) => {
                if (err) {
                    console.error('Lỗi lưu token:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
                }

                res.status(200).json({
                    success: true,
                    message: 'Đăng nhập thành công',
                    token,
                    user: {
                        id: user.id,
                        full_name: user.full_name,
                        email: user.email,
                        role: 'Customer'
                    }
                });
            });
        });
    });
};

// @desc    Đăng nhập nhân viên
// @route   POST /api/auth/login/employee
export const loginEmployee = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    const query = `
        SELECT e.*, p.name as position_name 
        FROM employees e 
        LEFT JOIN positions p ON e.position_id = p.id 
        WHERE e.email = ?
    `;

    db.query(query, [email], (err, results) => {
        if (err) {
            console.error('Lỗi đăng nhập nhân viên:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
        }

        const employee = results[0];

        if (employee.status === 0) {
            return res.status(403).json({ success: false, message: 'Tài khoản nhân viên đã bị tạm dừng' });
        }

        bcrypt.compare(password, employee.password, (err, isMatch) => {
            if (err) {
                console.error('Lỗi kiểm tra mật khẩu:', err);
                return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
            }

            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
            }

            const token = crypto.randomBytes(40).toString('hex');
            const insertTokenQuery = 'INSERT INTO personal_access_tokens (tokenable_id, tokenable_type, token) VALUES (?, ?, ?)';
            
            db.query(insertTokenQuery, [employee.id, 'Employee', token], (err) => {
                if (err) {
                    console.error('Lỗi lưu token:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
                }

                res.status(200).json({
                    success: true,
                    message: 'Đăng nhập nhân viên thành công',
                    token,
                    user: {
                        id: employee.id,
                        full_name: employee.full_name,
                        email: employee.email,
                        position: employee.position_name,
                        role: 'Employee'
                    }
                });
            });
        });
    });
};

// @desc    Đăng xuất (Xóa token hiện tại)
// @route   POST /api/auth/logout
export const logout = (req, res) => {
    const token = req.token;

    if (!token) {
        return res.status(400).json({ success: false, message: 'Không tìm thấy token đăng nhập' });
    }

    const query = 'DELETE FROM personal_access_tokens WHERE token = ?';
    db.query(query, [token], (err) => {
        if (err) {
            console.error('Lỗi đăng xuất:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đăng xuất' });
        }

        res.status(200).json({ success: true, message: 'Đăng xuất thành công' });
    });
};

// @desc    Cập nhật thông tin cá nhân (Cho cả Khách hàng và Nhân viên)
// @route   PUT /api/auth/profile
export const updateProfile = (req, res) => {
    const { id, type } = req.user;
    const { full_name, email, password } = req.body;

    if (!full_name || !email) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập họ tên và email' });
    }

    const table = type === 'Customer' ? 'customers' : 'employees';

    // 1. Kiểm tra email trùng
    const checkEmailQuery = `SELECT id FROM ${table} WHERE email = ? AND id != ?`;
    db.query(checkEmailQuery, [email, id], (err, results) => {
        if (err) {
            console.error('Lỗi kiểm tra email khi cập nhật profile:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'Email này đã được sử dụng' });
        }

        // 2. Xử lý cập nhật
        let updateQuery = `UPDATE ${table} SET full_name = ?, email = ?`;
        let queryParams = [full_name, email];

        if (password && password.trim() !== '') {
            if (password.length < 6) {
                return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
            }

            bcrypt.hash(password, 10, (err, hashedPassword) => {
                if (err) {
                    console.error('Lỗi mã hóa mật khẩu khi cập nhật profile:', err);
                    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
                }

                updateQuery += ', password = ? WHERE id = ?';
                queryParams.push(hashedPassword, id);
                execute_profile_update(updateQuery, queryParams, res);
            });
        } else {
            updateQuery += ' WHERE id = ?';
            queryParams.push(id);
            execute_profile_update(updateQuery, queryParams, res);
        }
    });
};

// Hàm hỗ trợ thực thi update profile
const execute_profile_update = (query, params, res) => {
    db.query(query, params, (err) => {
        if (err) {
            console.error('Lỗi thực thi cập nhật profile:', err);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
        }
        res.status(200).json({ success: true, message: 'Cập nhật thông tin cá nhân thành công' });
    });
};
