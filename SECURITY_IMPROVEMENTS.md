# Supabase Security Improvements Plan

## Executive Summary

This document provides a comprehensive plan for implementing critical security improvements to the Supabase project, focusing on OTP expiry configuration, leaked password protection, and PostgreSQL security patches.

**Current Status:**
- PostgreSQL Version: 15.8 (security patches available)
- Custom SMS OTP Expiry: 2 minutes (secure)
- Supabase Auth Email OTP: Requires Dashboard configuration
- Leaked Password Protection: Not yet enabled

---

## 1. OTP Expiry Configuration

### Current Implementation

**Custom SMS OTP (Edge Function):**
- **Current Expiry:** 2 minutes
- **Location:** `supabase/functions/send-otp/index.ts` (line 29)
- **Status:** ✅ Already secure (well under 30 minutes)
- **Recommendation:** Keep as-is (2 minutes is industry best practice for SMS OTP)

**Supabase Built-in Email OTP:**
- **Current Expiry:** Configured in Supabase Dashboard
- **Target Expiry:** 30 minutes or less
- **Status:** ⚠️ Requires Dashboard configuration

### Implementation Steps for Email OTP Expiry

#### Option 1: Using Supabase Dashboard (Recommended)

1. **Navigate to Supabase Dashboard:**
   - Go to: https://supabase.com/dashboard
   - Select your project

2. **Access Authentication Settings:**
   - Click "Authentication" in the left sidebar
   - Click "Settings" tab

3. **Update Email OTP Settings:**
   - Find "MAILER RATE LIMITS" section
   - Locate "OTP expiry duration" setting
   - Set to **1800 seconds (30 minutes)** or less
   - Recommended: **600 seconds (10 minutes)** for better security

4. **Save Changes:**
   - Click "Save" to apply the configuration
   - Changes take effect immediately

#### Option 2: Using Supabase CLI

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# Update auth configuration
supabase secrets set AUTH_OTP_EXPIRY=600

# Or update via config file
# Edit supabase/config.toml:
# [auth.email]
# otp_expiry = 600  # 10 minutes in seconds
```

### Verification

After applying changes:

1. **Test Email OTP Flow:**
   - Trigger an email OTP request
   - Wait for expiry time + 1 minute
   - Attempt to use the code
   - Should receive "OTP expired" error

2. **Check Logs:**
   - Monitor Edge Function logs for OTP verification attempts
   - Verify expiry validation is working correctly

---

## 2. Leaked Password Protection

### Overview

Enable HaveIBeenPwned (HIBP) integration to prevent users from setting passwords that have appeared in known data breaches.

**Benefits:**
- Prevents use of compromised passwords
- Automatic checking during signup and password changes
- No additional code changes required
- Works at the Auth layer level

### Implementation Steps

#### Using Supabase Dashboard (Primary Method)

1. **Navigate to Authentication Settings:**
   - Go to: https://supabase.com/dashboard
   - Select your project
   - Click "Authentication" → "Settings"

2. **Enable Leaked Password Protection:**
   - Scroll to "Security and Protection" section
   - Find "Leaked Password Protection" toggle
   - **Enable the toggle**

3. **Configure Settings (Optional):**
   - **Check on Signup:** ✅ Enabled (recommended)
   - **Check on Password Change:** ✅ Enabled (recommended)
   - **Block Weak Passwords:** ✅ Enabled (recommended)

4. **Save Configuration:**
   - Click "Save" to apply changes
   - Feature activates immediately

#### Using Supabase CLI

```bash
# Update auth configuration via CLI
supabase secrets set AUTH_BREACH_PASSWORD_PROTECTION=true

# Or update via config file
# Edit supabase/config.toml:
# [auth]
# enable_breach_password_protection = true
```

### User Impact

When a user attempts to use a leaked password:

**During Signup:**
```
Error: Password has appeared in a data breach.
Please choose a different, more secure password.
```

**During Password Change:**
```
Error: This password is not secure.
Please choose a different password that hasn't been compromised.
```

### Testing

1. **Test with Known Breached Password:**
   - Attempt signup with "password123" (known breached)
   - Should be rejected with appropriate error message

2. **Test with Secure Password:**
   - Use a strong, unique password
   - Should be accepted without issues

---

## 3. PostgreSQL Security Patches

### Current Status

- **Current Version:** PostgreSQL 15.8
- **Status:** Security patches available
- **Recommendation:** Upgrade to latest 15.x version or 16.x (stable)

### PostgreSQL Version Information

**Available Versions:**
- PostgreSQL 15.10 (latest 15.x with security patches)
- PostgreSQL 16.5 (latest stable release)
- PostgreSQL 17.x (newest, may not be available on Supabase yet)

### Pre-Upgrade Checklist

✅ **Before starting the upgrade:**

1. **Create Full Backup:**
   ```bash
   # Using Supabase Dashboard
   # Navigate to: Database → Backups → Create Backup

   # Or using pg_dump
   pg_dump -h db.PROJECT_REF.supabase.co \
           -U postgres \
           -d postgres \
           --format=custom \
           --file=backup-$(date +%Y%m%d).dump
   ```

2. **Document Current State:**
   - List all installed extensions (already done above)
   - Document all custom functions and triggers
   - Note any custom configurations

3. **Test in Staging (if available):**
   - Perform upgrade on staging environment first
   - Run full test suite
   - Verify all functionality

4. **Review Migration Compatibility:**
   - Check all migrations for compatibility
   - Review custom SQL functions for deprecated syntax
   - Verify extension compatibility with new version

### Upgrade Implementation

#### Option 1: Using Supabase Dashboard (Recommended)

1. **Navigate to Database Settings:**
   - Go to: https://supabase.com/dashboard
   - Select your project
   - Click "Settings" → "Database"

2. **Check for Available Updates:**
   - Look for "PostgreSQL Version" section
   - Check if newer version is available
   - Review release notes

3. **Schedule Upgrade:**
   - Click "Upgrade Database"
   - **Choose upgrade window:** Low-traffic period
   - **Expected Downtime:** 5-15 minutes
   - Confirm upgrade

4. **Monitor Upgrade Process:**
   - Watch upgrade progress in dashboard
   - Check for any errors or warnings
   - Wait for completion notification

#### Option 2: Using Supabase CLI

```bash
# Check current version
supabase db version

# Check for available upgrades
supabase db upgrade --check

# Perform upgrade (requires confirmation)
supabase db upgrade --version 15.10

# Alternative: Upgrade to PostgreSQL 16 (if available)
supabase db upgrade --version 16.5
```

### Post-Upgrade Verification

After upgrade completion:

1. **Verify Database Connectivity:**
   ```sql
   SELECT version();
   -- Should show updated version
   ```

2. **Check Extension Compatibility:**
   ```sql
   SELECT * FROM pg_extension;
   -- Verify all extensions loaded correctly
   ```

3. **Test Core Functionality:**
   - Login/Authentication flows
   - TOTP setup and verification
   - Data queries and mutations
   - Edge Functions connectivity

4. **Run Application Tests:**
   ```bash
   npm run build
   # Run any test suites if available
   ```

5. **Monitor Logs:**
   - Check for any deprecation warnings
   - Monitor for unexpected errors
   - Verify performance metrics

### Rollback Plan

If issues occur during or after upgrade:

1. **Using Supabase Dashboard:**
   - Navigate to: Database → Backups
   - Select pre-upgrade backup
   - Click "Restore Backup"
   - Confirm restoration

2. **Using CLI:**
   ```bash
   supabase db restore backup-TIMESTAMP
   ```

### Known PostgreSQL 15.x → 16.x Changes

**Breaking Changes to Review:**
- Changes to `pg_stat_statements` view
- Updates to replication functionality
- New security features in authentication

**New Features in 16.x:**
- Improved query performance
- Better parallel query execution
- Enhanced security features
- Better VACUUM performance

---

## 4. Implementation Timeline

### Phase 1: Immediate (No Downtime)
- ✅ **Week 1:** Enable Leaked Password Protection (Dashboard toggle)
- ✅ **Week 1:** Configure Email OTP expiry to 10-30 minutes
- ✅ **Week 1:** Test and verify both features

### Phase 2: Scheduled (Minimal Downtime)
- 📅 **Week 2-3:** Plan PostgreSQL upgrade window
- 📅 **Week 3:** Create full database backup
- 📅 **Week 3:** Perform upgrade during low-traffic period (5-15 min downtime)
- 📅 **Week 3:** Post-upgrade verification and monitoring

### Phase 3: Monitoring
- 📊 **Week 4:** Monitor for any issues
- 📊 **Week 4:** Performance benchmarking
- 📊 **Week 4:** Security audit verification

---

## 5. Testing Checklist

### Before Production Deployment

- [ ] Backup created and verified
- [ ] OTP expiry tested (both email and SMS)
- [ ] Leaked password protection tested
- [ ] PostgreSQL upgrade tested in staging
- [ ] All edge functions working
- [ ] Authentication flows verified
- [ ] TOTP setup and verification working
- [ ] Admin access working
- [ ] Build succeeds without errors
- [ ] No console errors in browser

### After Production Deployment

- [ ] Login working correctly
- [ ] OTP codes expire at correct time
- [ ] Leaked passwords rejected
- [ ] Database version confirmed
- [ ] No performance degradation
- [ ] All migrations intact
- [ ] Logs show no errors
- [ ] Monitoring dashboards normal

---

## 6. Additional Security Recommendations

### Consider Implementing:

1. **Rate Limiting Enhancement:**
   - Limit OTP requests per IP/user
   - Prevent brute force attacks

2. **Session Management:**
   - Review session timeout settings
   - Implement idle session timeout

3. **Audit Logging:**
   - Enable pgaudit extension for detailed logging
   - Monitor authentication attempts

4. **MFA Enforcement:**
   - Consider enforcing TOTP for all users (not just admins)
   - Implement backup code regeneration

5. **Database Connection Security:**
   - Review connection string security
   - Enable SSL certificate verification

---

## 7. Support and Resources

### Supabase Documentation:
- Auth Configuration: https://supabase.com/docs/guides/auth
- Database Management: https://supabase.com/docs/guides/database
- Security Best Practices: https://supabase.com/docs/guides/platform/security

### PostgreSQL Resources:
- Release Notes: https://www.postgresql.org/docs/release/
- Security Information: https://www.postgresql.org/support/security/

### Contact:
- Supabase Support: https://supabase.com/support
- Community: https://github.com/supabase/supabase/discussions

---

## 8. Summary

**Immediate Actions (No Code Changes):**
1. ✅ Enable Leaked Password Protection in Dashboard
2. ✅ Configure Email OTP expiry to 10-30 minutes
3. ✅ Test both features

**Scheduled Actions (Requires Maintenance Window):**
1. 📅 Schedule PostgreSQL upgrade (5-15 min downtime)
2. 📅 Perform upgrade during low-traffic period
3. 📅 Verify and monitor

**Current Status:**
- Custom SMS OTP: Already secure (2 minutes)
- Database: PostgreSQL 15.8 (patches available)
- Security Features: Ready to enable

All improvements maintain backward compatibility and preserve existing functionality while significantly enhancing security posture.
