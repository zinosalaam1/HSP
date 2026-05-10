-- ============================================================
-- Create Admin User
-- Run this AFTER creating your admin account via the app's
-- Register page, then find the user UUID in Auth > Users
-- and run this to promote them to admin.
-- ============================================================

-- Replace 'your-user-uuid-here' with the actual UUID from
-- Supabase Dashboard > Authentication > Users
UPDATE profiles
SET role = 'admin'
WHERE email = 'admin@hsp.com';

-- Or by UUID:
-- UPDATE profiles SET role = 'admin' WHERE id = 'your-user-uuid-here';
