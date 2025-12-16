-- ==================================================
-- MyWatchlist Database Schema
-- Updated: Include watchlist table with watched status
-- ==================================================

-- 1. DROP existing tables if needed (careful in production!)
-- DROP TABLE IF EXISTS watchlist;
-- DROP TABLE IF EXISTS users;

-- ==================================================
-- TABLE: users
-- ==================================================
CREATE TABLE IF NOT EXISTS `users` (
  `id_user` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample Users (password: 123456)
INSERT INTO `users` (`nama`, `username`, `password`, `role`) VALUES
('Billy Admin', 'Billy', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('User Biasa', 'user1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user')
ON DUPLICATE KEY UPDATE `nama` = VALUES(`nama`);

-- ==================================================
-- TABLE: watchlist
-- ==================================================
CREATE TABLE IF NOT EXISTS `watchlist` (
  `id_watchlist` int(11) NOT NULL AUTO_INCREMENT,
  `id_user` int(11) NOT NULL,
  `media_id` varchar(50) NOT NULL COMMENT 'TMDB ID or AniList ID',
  `media_type` enum('movie','tv','anime') NOT NULL DEFAULT 'movie',
  `is_watched` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0=belum ditonton, 1=sudah ditonton',
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `watched_at` timestamp NULL DEFAULT NULL COMMENT 'Waktu ketika ditandai sudah ditonton',
  PRIMARY KEY (`id_watchlist`),
  UNIQUE KEY `unique_user_media` (`id_user`, `media_id`, `media_type`),
  KEY `fk_user` (`id_user`),
  CONSTRAINT `fk_watchlist_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==================================================
-- SAMPLE DATA for watchlist (Optional)
-- ==================================================
-- INSERT INTO `watchlist` (`id_user`, `media_id`, `media_type`, `is_watched`) VALUES
-- (1, '550', 'movie', 0),       -- Fight Club
-- (1, '278', 'movie', 1),       -- Shawshank Redemption (sudah ditonton)
-- (1, '153518', 'anime', 0);    -- SPY x FAMILY
