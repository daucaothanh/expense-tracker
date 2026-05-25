import mysql from 'mysql2';
import bcrypt from 'bcryptjs';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'expense_tracker'
});

db.connect((err) => {
    if (err) throw err;
    console.log("Connected to DB");
    
    db.query('SELECT * FROM customers WHERE email = ?', ['customer@test.com'], (err, results) => {
        if (err) throw err;
        
        if (results.length === 0) {
            console.log("Không tìm thấy user customer@test.com trong database.");
            process.exit(0);
        }
        
        const user = results[0];
        console.log("Found user:", user);
        
        bcrypt.compare('123456', user.password, (err, isMatch) => {
            if (err) throw err;
            console.log("Mật khẩu 123456 có khớp không?", isMatch);
            process.exit(0);
        });
    });
});
