import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Use a pool to avoid PROTOCOL_CONNECTION_LOST and handle reconnects
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection((err, connection) => {
    if (err) {
        console.error('Lỗi kết nối MySQL: ', err);
        return;
    }
    console.log('Đã kết nối MySQL thành công với ID: ' + connection.threadId);
    connection.release();
});

export default pool;