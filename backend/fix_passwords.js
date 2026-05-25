import mysql from 'mysql2';
import bcrypt from 'bcryptjs';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'expense_tracker'
});

db.connect(async (err) => {
    if (err) throw err;
    console.log("Connected to DB");
    
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('123456', salt);
    
    db.query('UPDATE customers SET password = ? WHERE email = ?', [hash, 'customer@test.com'], (err) => {
        if (err) throw err;
        console.log("Updated customer@test.com");
        
        db.query('UPDATE employees SET password = ? WHERE email = ?', [hash, 'nguyencongloi122004@gmail.com'], (err) => {
            if (err) throw err;
            console.log("Updated nguyencongloi122004@gmail.com");
            process.exit(0);
        });
    });
});
