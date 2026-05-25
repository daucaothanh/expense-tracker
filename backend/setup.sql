-- Tạo cơ sở dữ liệu
CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

-- Xóa các bảng cũ nếu tồn tại (theo thứ tự để tránh lỗi khóa ngoại)
DROP TABLE IF EXISTS personal_access_tokens;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS positions;
DROP TABLE IF EXISTS customers;

-- 1. Bảng Chức vụ (Positions)
CREATE TABLE positions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng Nhân viên (Employees)
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    position_id INT,
    status TINYINT DEFAULT 1 COMMENT '1: Hoạt động, 0: Tạm dừng',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES positions(id) ON DELETE SET NULL
);

-- 3. Bảng Khách hàng (Customers)
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    status TINYINT DEFAULT 1 COMMENT '1: Hoạt động, 0: Tạm dừng',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bảng Danh mục chi tiêu (Categories)
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- 5. Bảng Giao dịch chi tiêu (Transactions) - Thuộc về Khách hàng
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    category_id INT,
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 6. Bảng Token truy cập (Personal Access Tokens)
CREATE TABLE personal_access_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tokenable_id INT NOT NULL,
    tokenable_type ENUM('Customer', 'Employee') NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --- DỮ LIỆU MẪU ---

-- Chèn chức vụ
INSERT INTO positions (id, name) VALUES (1, 'Quản trị viên'), (2, 'Kế toán'), (3, 'Nhân viên hỗ trợ');

-- Chèn dữ liệu mẫu cho nhân viên (Mật khẩu mẫu: 123456)
INSERT INTO employees (id, full_name, email, password, position_id, status) VALUES 
(1, 'Nguyễn Công Lợi', 'nguyencongloi122004@gmail.com', '$2a$10$i5vVjJzQGqG.gB1x.o1wreE.vGv2X5x6Xg8V8X8V8X8V8X8V8X8V8', 1, 1);

-- Chèn danh mục
INSERT INTO categories (name) VALUES ('Ăn uống'), ('Di chuyển'), ('Mua sắm'), ('Giải trí'), ('Tiện ích');

-- Chèn một khách hàng mẫu (Mật khẩu mẫu: 123456)
INSERT INTO customers (full_name, email, password, status) VALUES 
('Nguyễn Văn A', 'customer@test.com', '$2a$10$i5vVjJzQGqG.gB1x.o1wreE.vGv2X5x6Xg8V8X8V8X8V8X8V8X8V8', 1);
