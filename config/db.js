// =====================================================
// Database Configuration - MySQL Connection Pool
// =====================================================
const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for efficient database access
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'organic_fertilizer_db',
    waitForConnections: true,
    connectionLimit: 10,       // Max simultaneous connections
    queueLimit: 0              // Unlimited queue
});

// Test database connection on startup
pool.getConnection()
    .then(conn => {
        console.log('✅ MySQL Database connected successfully');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

module.exports = pool;
