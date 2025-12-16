/**
 * Admin Routes
 * Menggantikan: aksi_admin.php, dashboard_admin.php (API only)
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { requireAdmin } = require('../middleware/authMiddleware');

// Semua routes membutuhkan admin
router.use(requireAdmin);

/**
 * GET /api/admin/users
 * Daftar semua user
 */
router.get('/users', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id_user, nama, username, role FROM users ORDER BY role DESC, username ASC'
        );

        // Hitung statistik
        const totalUsers = rows.length;
        const totalAdmin = rows.filter(u => u.role === 'admin').length;

        res.json({
            success: true,
            users: rows,
            stats: {
                total_users: totalUsers,
                total_admin: totalAdmin
            }
        });

    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

/**
 * PUT /api/admin/users/:id/role
 * Ubah role user
 */
router.put('/users/:id/role', async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        const currentAdminId = req.session.userId;

        // Validasi input
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role tidak valid'
            });
        }

        // Cegah admin mengubah role dirinya sendiri
        if (parseInt(id) === currentAdminId) {
            return res.status(403).json({
                success: false,
                message: 'Anda tidak dapat mengubah peran Anda sendiri'
            });
        }

        // Update role
        const [result] = await pool.execute(
            'UPDATE users SET role = ? WHERE id_user = ?',
            [role, id]
        );

        if (result.affectedRows > 0) {
            res.json({
                success: true,
                message: `Peran berhasil diubah menjadi ${role.charAt(0).toUpperCase() + role.slice(1)}`
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan'
            });
        }

    } catch (error) {
        console.error('Update role error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

module.exports = router;
