/**
 * Profile Routes
 * Menggantikan: profil.php, update_profil.php
 */

const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { pool } = require('../config/database');
const { requireAuth } = require('../middleware/authMiddleware');
const fs = require('fs').promises;
const path = require('path');

// Semua routes membutuhkan login
router.use(requireAuth);

/**
 * GET /api/profile
 * Ambil data profil user yang sedang login
 */
router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;

        const [rows] = await pool.execute(
            'SELECT id_user, nama, username, role FROM users WHERE id_user = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User tidak ditemukan'
            });
        }

        const user = rows[0];

        res.json({
            success: true,
            user: {
                id: user.id_user,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

/**
 * PUT /api/profile
 * Update profil user (nama, username, password)
 */
router.put('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const originalUsername = req.session.username;
        const { fullname, username, new_password, confirm_password } = req.body;

        // Validasi input
        if (!fullname || !username) {
            return res.status(400).json({
                success: false,
                message: 'Nama dan username tidak boleh kosong'
            });
        }

        // Validasi password baru jika diisi
        if (new_password || confirm_password) {
            if (new_password !== confirm_password) {
                return res.status(400).json({
                    success: false,
                    message: 'Password baru dan konfirmasi tidak cocok'
                });
            }
        }

        // Cek duplikasi username (jika berubah)
        if (username.toLowerCase() !== originalUsername.toLowerCase()) {
            const [existing] = await pool.execute(
                'SELECT id_user FROM users WHERE username = ? AND id_user != ?',
                [username, userId]
            );

            if (existing.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Username '${username}' sudah digunakan oleh pengguna lain`
                });
            }
        }

        // Build update query
        let updateQuery = 'UPDATE users SET nama = ?, username = ?';
        let params = [fullname, username];
        let messages = ['Nama dan Username berhasil diperbarui.'];

        // Tambahkan password ke update jika diisi
        if (new_password) {
            const hashedPassword = await bcrypt.hash(new_password, 10);
            updateQuery += ', password = ?';
            params.push(hashedPassword);
            messages.push('Password berhasil diperbarui.');
        }

        updateQuery += ' WHERE id_user = ?';
        params.push(userId);

        // Execute update
        await pool.execute(updateQuery, params);

        // Update key di watchlist_data.json jika username berubah
        if (username.toLowerCase() !== originalUsername.toLowerCase()) {
            try {
                const watchlistPath = path.join(__dirname, '../../watchlist_data.json');
                const data = await fs.readFile(watchlistPath, 'utf8');
                const watchlists = JSON.parse(data);

                if (watchlists[originalUsername]) {
                    watchlists[username] = watchlists[originalUsername];
                    delete watchlists[originalUsername];
                    await fs.writeFile(watchlistPath, JSON.stringify(watchlists, null, 2));
                    messages.push('Kunci Watchlist juga berhasil diperbarui.');
                }
            } catch (e) {
                // File mungkin tidak ada, abaikan
            }
        }

        // Update session
        req.session.fullname = fullname;
        req.session.username = username;

        res.json({
            success: true,
            message: messages.join(' ')
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

module.exports = router;
