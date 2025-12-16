/**
 * MyWatchlist Server
 * Main entry point - Express server setup
 */

const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const watchlistRoutes = require('./routes/watchlist');
const adminRoutes = require('./routes/admin');

// Import database
const { testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE SETUP
// ============================================

// CORS - Allow frontend requests
app.use(cors({
    origin: true,
    credentials: true
}));

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: 'mywatchlist-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set true jika menggunakan HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 jam
    }
}));

// Serve static files dari folder 'public'
app.use(express.static(path.join(__dirname, '../public')));

// ============================================
// API ROUTES
// ============================================

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/admin', adminRoutes);

// ============================================
// CATCH-ALL ROUTE
// ============================================

// Serve index.html untuk routes yang tidak dikenali (SPA fallback)
app.get('*', (req, res) => {
    // Jika bukan API request, serve index.html
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, '../public/index.html'));
    } else {
        res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
    }
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan internal server'
    });
});

// ============================================
// START SERVER
// ============================================

async function startServer() {
    // Test database connection
    await testConnection();

    app.listen(PORT, () => {
        console.log('');
        console.log('🎬 ================================');
        console.log('   MyWatchlist Server Started!');
        console.log('🎬 ================================');
        console.log('');
        console.log(`🌐 Server running at: http://localhost:${PORT}`);
        console.log(`📁 Static files from: ./public`);
        console.log(`🔌 API endpoint: http://localhost:${PORT}/api`);
        console.log('');
        console.log('Press Ctrl+C to stop the server');
        console.log('');
    });
}

startServer();
