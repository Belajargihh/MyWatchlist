/**
 * Database Configuration
 * Koneksi ke MySQL menggunakan mysql2 dengan connection pool
 */

const mysql = require('mysql2/promise');

// Konfigurasi database (sama seperti koneksi.php sebelumnya)
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'mywatchlist',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Buat connection pool
const pool = mysql.createPool(dbConfig);

// Test koneksi saat startup
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

module.exports = { pool, testConnection };
