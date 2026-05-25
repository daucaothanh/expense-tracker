import db from './src/config/db.js';

db.query('SELECT id, full_name, email, status, created_at FROM customers', (err, results) => {
  if (err) {
    console.error('Error querying customers:', err);
    process.exit(1);
  }
  console.log(results);
  process.exit(0);
});
