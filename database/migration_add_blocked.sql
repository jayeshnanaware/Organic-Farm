-- =====================================================
-- Migration: Add is_blocked column to users table
-- Run this if you already have the database set up
-- =====================================================

USE organic_fertilizer_db;

-- Add is_blocked column (safe to run multiple times)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_blocked TINYINT(1) NOT NULL DEFAULT 0 
AFTER role;

-- Verify
SELECT 'Migration complete: is_blocked column added to users table' AS status;
