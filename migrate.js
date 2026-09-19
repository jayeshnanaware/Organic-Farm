// Migration script - adds is_blocked column to existing DB
require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'organic_fertilizer_db'
    });

    try {
        // Check if column already exists
        const [cols] = await conn.query(
            `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'is_blocked'`,
            [process.env.DB_NAME || 'organic_fertilizer_db']
        );

        if (cols.length > 0) {
            console.log('✅ Column is_blocked already exists. No migration needed.');
        } else {
            await conn.query(`
                ALTER TABLE users
                ADD COLUMN is_blocked TINYINT(1) NOT NULL DEFAULT 0 AFTER role
            `);
            console.log('✅ Migration complete: is_blocked column added to users table.');
        }

        // Verify admin account exists
        const [admins] = await conn.query(`SELECT id, name, email, role FROM users WHERE role = 'admin'`);
        if (admins.length > 0) {
            console.log(`\n👤 Admin accounts found:`);
            admins.forEach(a => console.log(`   - ${a.name} (${a.email})`));
        } else {
            console.log('\n⚠️  No admin account found. Please run the schema.sql seed data.');
        }

        console.log('\n🌿 Migration finished. You can now start the server with: npm run dev');
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
    } finally {
        await conn.end();
    }
})();
