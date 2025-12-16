/**
 * Authentication Routes
 * Menggantikan: login.php, registrasi.php, logout.php
 */

const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { pool } = require('../config/database');

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username dan password harus diisi'
            });
        }

        // Cari user di database
        const [rows] = await pool.execute(
            'SELECT id_user, username, password, nama, role FROM users WHERE username = ?',
            [username]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Username atau password salah'
            });
        }

        const user = rows[0];

        // Verifikasi password dengan bcrypt
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Username atau password salah'
            });
        }

        // Set session
        req.session.loggedin = true;
        req.session.userId = user.id_user;
        req.session.username = user.username;
        req.session.fullname = user.nama;
        req.session.role = user.role;

        res.json({
            success: true,
            message: 'Login berhasil',
            user: {
                id: user.id_user,
                username: user.username,
                fullname: user.nama,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

/**
 * POST /api/auth/register
 * Register user baru
 */
router.post('/register', async (req, res) => {
    try {
        const { nama, username, password, konfirmasi_password } = req.body;

        // Validasi input
        if (!nama || !username || !password || !konfirmasi_password) {
            return res.status(400).json({
                success: false,
                message: 'Semua field harus diisi'
            });
        }

        if (password !== konfirmasi_password) {
            return res.status(400).json({
                success: false,
                message: 'Password dan konfirmasi password tidak cocok'
            });
        }

        // Cek apakah username sudah ada
        const [existing] = await pool.execute(
            'SELECT username FROM users WHERE username = ?',
            [username]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Username sudah digunakan'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user baru
        await pool.execute(
            'INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)',
            [nama, username, hashedPassword, 'user']
        );

        res.json({
            success: true,
            message: 'Pendaftaran berhasil! Silakan login.'
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

/**
 * POST /api/auth/logout
 * Logout user (destroy session)
 */
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Gagal logout'
            });
        }
        res.json({
            success: true,
            message: 'Logout berhasil'
        });
    });
});

/**
 * GET /api/auth/check
 * Cek status login user
 */
router.get('/check', (req, res) => {
    if (req.session && req.session.loggedin === true) {
        res.json({
            success: true,
            loggedin: true,
            user: {
                id: req.session.userId,
                username: req.session.username,
                fullname: req.session.fullname,
                role: req.session.role
            }
        });
    } else {
        res.json({
            success: true,
            loggedin: false,
            user: null
        });
    }
});

module.exports = router;
