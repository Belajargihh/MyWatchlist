/**
 * Watchlist Routes
 * CRUD operations using MySQL database
 * Features: Add, List, Update watched status, Delete
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { requireAuth } = require('../middleware/authMiddleware');

// Semua routes membutuhkan login
router.use(requireAuth);

/**
 * GET /api/watchlist
 * Ambil watchlist user yang sedang login
 */
router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;

        const [rows] = await pool.execute(
            `SELECT id_watchlist, media_id, media_type, is_watched, added_at, watched_at 
             FROM watchlist 
             WHERE id_user = ? 
             ORDER BY added_at DESC`,
            [userId]
        );

        // Transform data untuk frontend
        const watchlist = rows.map(row => ({
            id: row.media_id,
            watchlist_id: row.id_watchlist,
            type: row.media_type,
            is_watched: row.is_watched === 1,
            added_at: row.added_at,
            watched_at: row.watched_at
        }));

        res.json({
            success: true,
            watchlist
        });

    } catch (error) {
        console.error('Get watchlist error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server'
        });
    }
});

/**
 * POST /api/watchlist
 * Tambah item ke watchlist
 */
router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { tmdb_id, media_type } = req.body;

        if (!tmdb_id) {
            return res.status(400).json({
                success: false,
                message: 'ID tidak valid'
            });
        }

        // Cek duplikasi
        const [existing] = await pool.execute(
            'SELECT id_watchlist FROM watchlist WHERE id_user = ? AND media_id = ? AND media_type = ?',
            [userId, tmdb_id.toString(), media_type || 'movie']
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Sudah ada di watchlist'
            });
        }

        // Insert baru
        await pool.execute(
            'INSERT INTO watchlist (id_user, media_id, media_type, is_watched) VALUES (?, ?, ?, 0)',
            [userId, tmdb_id.toString(), media_type || 'movie']
        );

        res.json({
            success: true,
            message: 'Berhasil ditambahkan ke watchlist'
        });

    } catch (error) {
        console.error('Add to watchlist error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menambahkan ke watchlist'
        });
    }
});

/**
 * PUT /api/watchlist/:id/watched
 * Toggle status telah ditonton
 */
router.put('/:id/watched', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { type } = req.query;
        const { is_watched } = req.body;

        // Validasi is_watched
        const watchedValue = is_watched ? 1 : 0;
        const watchedAt = is_watched ? new Date() : null;

        const [result] = await pool.execute(
            `UPDATE watchlist 
             SET is_watched = ?, watched_at = ? 
             WHERE id_user = ? AND media_id = ? AND media_type = ?`,
            [watchedValue, watchedAt, userId, id.toString(), type || 'movie']
        );

        if (result.affectedRows > 0) {
            res.json({
                success: true,
                message: is_watched ? 'Ditandai sebagai telah ditonton' : 'Ditandai sebagai belum ditonton',
                is_watched: watchedValue === 1
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Item tidak ditemukan di watchlist'
            });
        }

    } catch (error) {
        console.error('Update watched status error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate status'
        });
    }
});

/**
 * DELETE /api/watchlist/:id
 * Hapus item dari watchlist
 */
router.delete('/:id', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.params;
        const { type } = req.query;

        const [result] = await pool.execute(
            'DELETE FROM watchlist WHERE id_user = ? AND media_id = ? AND media_type = ?',
            [userId, id.toString(), type || 'movie']
        );

        if (result.affectedRows > 0) {
            res.json({
                success: true,
                message: 'Item berhasil dihapus dari watchlist'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Item tidak ditemukan'
            });
        }

    } catch (error) {
        console.error('Delete from watchlist error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus dari watchlist'
        });
    }
});

module.exports = router;
