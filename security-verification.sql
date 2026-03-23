-- ============================================================================
-- Supabase Security Verification Script
-- ============================================================================
-- This script helps verify the security configuration of your Supabase project
-- Run this after implementing security improvements
-- ============================================================================

-- 1. Check PostgreSQL Version
-- ============================================================================
SELECT
    version() as postgres_version,
    current_setting('server_version_num')::int / 10000 as major_version,
    current_setting('server_version_num')::int % 10000 / 100 as minor_version;

-- Expected: PostgreSQL 15.10+ or 16.5+

-- 2. Check Installed Extensions
-- ============================================================================
SELECT
    e.extname as extension_name,
    e.extversion as version,
    n.nspname as schema
FROM pg_extension e
JOIN pg_namespace n ON n.oid = e.extnamespace
ORDER BY e.extname;

-- Verify critical extensions are installed:
-- - pgsodium (encryption)
-- - pgcrypto (cryptographic functions)
-- - pg_stat_statements (query monitoring)

-- 3. Check Database Security Settings
-- ============================================================================
SELECT
    name,
    setting,
    unit,
    short_desc
FROM pg_settings
WHERE name IN (
    'ssl',
    'password_encryption',
    'log_connections',
    'log_disconnections',
    'log_duration',
    'log_statement'
)
ORDER BY name;

-- 4. Verify RLS (Row Level Security) Status
-- ============================================================================
SELECT
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- All tables should have RLS enabled

-- 5. Check RLS Policies
-- ============================================================================
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verify that all tables have appropriate policies

-- 6. Check User 2FA Configuration
-- ============================================================================
SELECT
    COUNT(*) as total_users,
    COUNT(CASE WHEN enabled = true THEN 1 END) as users_with_2fa_enabled,
    COUNT(CASE WHEN method = 'totp' THEN 1 END) as users_with_totp,
    COUNT(CASE WHEN method = 'otp' THEN 1 END) as users_with_sms_otp
FROM user_2fa_secrets;

-- 7. Check Admin Users and Their 2FA Status
-- ============================================================================
SELECT
    ur.user_id,
    ur.role,
    COALESCE(tfa.method, 'none') as two_factor_method,
    COALESCE(tfa.enabled, false) as two_factor_enabled,
    CASE
        WHEN ur.role = 'admin' AND (tfa.method != 'totp' OR tfa.enabled = false)
        THEN '⚠️ SECURITY RISK: Admin without TOTP'
        WHEN ur.role = 'admin' AND tfa.method = 'totp' AND tfa.enabled = true
        THEN '✅ Secure'
        ELSE '✅ OK'
    END as security_status
FROM user_roles ur
LEFT JOIN user_2fa_secrets tfa ON ur.user_id = tfa.user_id
ORDER BY ur.role, security_status;

-- All admins should have TOTP enabled

-- 8. Check for Users Without 2FA
-- ============================================================================
SELECT
    ur.user_id,
    ur.role,
    ur.created_at,
    CASE
        WHEN tfa.user_id IS NULL THEN 'No 2FA configured'
        WHEN tfa.enabled = false THEN '2FA configured but disabled'
        ELSE 'OK'
    END as status
FROM user_roles ur
LEFT JOIN user_2fa_secrets tfa ON ur.user_id = tfa.user_id
WHERE tfa.user_id IS NULL OR tfa.enabled = false
ORDER BY ur.role, ur.created_at DESC;

-- 9. Verify User Metadata Structure (for OTP storage)
-- ============================================================================
-- Note: This requires auth.users table access
-- Run this query as a superuser or service role
/*
SELECT
    id,
    email,
    (raw_user_meta_data->>'current_otp') IS NOT NULL as has_stored_otp,
    (raw_user_meta_data->>'otp_expires_at')::timestamp as otp_expiry,
    CASE
        WHEN (raw_user_meta_data->>'otp_expires_at')::timestamp IS NOT NULL
            AND (raw_user_meta_data->>'otp_expires_at')::timestamp > now()
        THEN 'Active OTP'
        WHEN (raw_user_meta_data->>'otp_expires_at')::timestamp IS NOT NULL
        THEN 'Expired OTP'
        ELSE 'No OTP'
    END as otp_status
FROM auth.users
WHERE (raw_user_meta_data->>'current_otp') IS NOT NULL
   OR (raw_user_meta_data->>'otp_expires_at') IS NOT NULL
ORDER BY email;
*/

-- 10. Check Database Connections and Activity
-- ============================================================================
SELECT
    datname as database,
    count(*) as connections,
    count(*) FILTER (WHERE state = 'active') as active,
    count(*) FILTER (WHERE state = 'idle') as idle
FROM pg_stat_activity
WHERE datname IS NOT NULL
GROUP BY datname;

-- 11. Check for Long-Running Queries (potential security issue)
-- ============================================================================
SELECT
    pid,
    now() - pg_stat_activity.query_start AS duration,
    query,
    state,
    usename
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes'
  AND state != 'idle';

-- 12. Verify Table Ownership and Permissions
-- ============================================================================
SELECT
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 13. Check for Missing Indexes (Performance & Security)
-- ============================================================================
SELECT
    schemaname,
    tablename,
    attname as column_name
FROM pg_stats
WHERE schemaname = 'public'
  AND null_frac > 0.1  -- More than 10% nulls
ORDER BY tablename, attname;

-- 14. Security Summary Report
-- ============================================================================
WITH security_checks AS (
    SELECT
        'PostgreSQL Version' as check_name,
        CASE
            WHEN current_setting('server_version_num')::int >= 150010 THEN '✅ Up to date'
            WHEN current_setting('server_version_num')::int >= 150000 THEN '⚠️ Updates available'
            ELSE '❌ Outdated'
        END as status
    UNION ALL
    SELECT
        'RLS Enabled on All Tables',
        CASE
            WHEN COUNT(*) = 0 THEN '❌ No tables found'
            WHEN COUNT(*) = COUNT(*) FILTER (WHERE rowsecurity = true) THEN '✅ All tables protected'
            ELSE '⚠️ Some tables without RLS'
        END
    FROM pg_tables
    WHERE schemaname = 'public'
    UNION ALL
    SELECT
        'Admin Users Have TOTP',
        CASE
            WHEN COUNT(*) FILTER (WHERE role = 'admin') =
                 COUNT(*) FILTER (WHERE role = 'admin' AND method = 'totp' AND enabled = true)
            THEN '✅ All admins secured'
            ELSE '⚠️ Some admins without TOTP'
        END
    FROM user_roles ur
    LEFT JOIN user_2fa_secrets tfa ON ur.user_id = tfa.user_id
    WHERE ur.role = 'admin'
    UNION ALL
    SELECT
        'Extensions Installed',
        CASE
            WHEN COUNT(*) >= 3 THEN '✅ Core extensions present'
            ELSE '⚠️ Check extensions'
        END
    FROM pg_extension
    WHERE extname IN ('pgsodium', 'pgcrypto', 'pg_stat_statements')
)
SELECT * FROM security_checks;

-- ============================================================================
-- End of Security Verification Script
-- ============================================================================
--
-- RECOMMENDATIONS:
-- 1. Review any ⚠️ warnings in the summary
-- 2. Address any ❌ critical issues immediately
-- 3. Run this script monthly to monitor security posture
-- 4. Keep a log of results for compliance/audit purposes
-- ============================================================================
