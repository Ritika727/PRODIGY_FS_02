const mysql = require('mysql2/promise');
require('dotenv').config();

// A connection pool is used instead of a single connection so multiple
// requests can talk to MySQL at the same time without waiting in line.
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Quick sanity check on startup so a bad .env fails loudly instead of silently.
pool.getConnection()
    .then((conn) => {
        console.log('MySQL connected successfully.');
        conn.release();
    })
    .catch((err) => {
        console.error('MySQL connection failed:', err.message);
    });

module.exports = pool;
