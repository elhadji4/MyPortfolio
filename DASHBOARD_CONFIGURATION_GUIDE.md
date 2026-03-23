# Supabase Dashboard Configuration Guide

## Quick Reference for Security Settings

This guide provides step-by-step instructions for configuring security settings in the Supabase Dashboard.

---

## 1. Configure Email OTP Expiry (30 Minutes or Less)

### Steps:

1. **Navigate to Dashboard:**
   ```
   https://supabase.com/dashboard/project/YOUR_PROJECT_ID
   ```

2. **Go to Authentication Settings:**
   - Click **"Authentication"** in the left sidebar
   - Click **"Settings"** tab (or **"Configuration"**)

3. **Find Email Settings:**
   - Scroll to **"Email"** or **"Auth Providers"** section
   - Look for **"Email settings"** or **"Rate Limits"**

4. **Update OTP Expiry:**
   - Find field: **"OTP Expiry Duration"** or **"Email OTP Expiry"**
   - Current value: Likely 3600 seconds (1 hour)
   - **New recommended value:** `600` seconds (10 minutes)
   - Alternative values:
     - `300` = 5 minutes (very secure, may be too short)
     - `900` = 15 minutes (recommended for most cases)
     - `1800` = 30 minutes (maximum recommended)

5. **Save Changes:**
   - Click **"Save"** button at bottom of section
   - Confirmation message should appear
   - Changes take effect immediately

### Verification:

```bash
# Test the OTP flow
# 1. Request password reset or signup
# 2. Wait for expiry time + 1 minute
# 3. Try to use the code
# Expected: "OTP expired" or similar error
```

---

## 2. Enable Leaked Password Protection (HaveIBeenPwned)

### Steps:

1. **Navigate to Dashboard:**
   ```
   https://supabase.com/dashboard/project/YOUR_PROJECT_ID
   ```

2. **Go to Authentication Settings:**
   - Click **"Authentication"** in the left sidebar
   - Click **"Settings"** tab

3. **Find Security Section:**
   - Scroll to **"Security and Protection"** section
   - Or look for **"Password Protection"** heading

4. **Enable Protection:**
   - Find toggle: **"Enable Leaked Password Protection"**
   - Alternative labels:
     - "Check passwords against HaveIBeenPwned"
     - "Breach password protection"
   - **Turn ON the toggle** (should turn blue/green)

5. **Configure Options (if available):**
   - ✅ **Check on signup:** Enabled
   - ✅ **Check on password change:** Enabled
   - ✅ **Block weak passwords:** Enabled
   - Minimum password length: Keep at 6+ (or increase to 8+)

6. **Save Changes:**
   - Click **"Save"** button
   - Feature activates immediately

### Verification:

```bash
# Test with a known breached password
# 1. Try to signup with password: "password123"
# Expected: Error about password being in a data breach

# Test with a secure password
# 1. Try to signup with a strong unique password
# Expected: Success
```

### User Error Messages:

When leaked password is detected:
```
"Password has been found in a data breach. Please choose a more secure password."
```

or

```
"This password is not secure. Please use a different password."
```

---

## 3. Upgrade PostgreSQL Version

### Steps:

1. **Create Backup First (CRITICAL):**
   - Click **"Database"** in left sidebar
   - Click **"Backups"** tab
   - Click **"Create Backup"** button
   - Wait for backup to complete
   - Verify backup is listed

2. **Navigate to Database Settings:**
   - Click **"Settings"** in left sidebar
   - Click **"Database"** tab

3. **Check Current Version:**
   - Look for **"PostgreSQL Version"** section
   - Note current version: e.g., "15.8"

4. **Check for Updates:**
   - Look for **"Updates Available"** banner
   - Or button: **"Check for updates"**
   - Review available versions

5. **Schedule Upgrade:**
   - Click **"Upgrade Database"** button
   - Review upgrade information:
     - New version number
     - Expected downtime: 5-15 minutes
     - Breaking changes (if any)

6. **Choose Upgrade Window:**
   - **Recommended:** Select a low-traffic period
   - Options may include:
     - Immediate
     - Scheduled (choose date/time)
   - Consider scheduling during:
     - Late night (2-4 AM local time)
     - Weekend early morning
     - Known low-traffic periods

7. **Confirm Upgrade:**
   - Read warnings carefully
   - Type confirmation text if required
   - Click **"Confirm Upgrade"** or **"Start Upgrade"**

8. **Monitor Progress:**
   - Dashboard will show upgrade progress
   - Do not close the browser window
   - Watch for completion notification
   - Expected time: 5-15 minutes

9. **Post-Upgrade Verification:**
   - Once complete, refresh the page
   - Check "PostgreSQL Version" shows new version
   - Click **"Database"** → **"SQL Editor"**
   - Run: `SELECT version();`
   - Verify new version is active

### If Upgrade Fails:

1. **Check Error Messages:**
   - Dashboard will display error details
   - Note the error message

2. **Contact Support:**
   - Click **"Help"** in dashboard
   - Submit support ticket with:
     - Error message
     - Project ID
     - Attempted upgrade version

3. **Rollback (if needed):**
   - Click **"Database"** → **"Backups"**
   - Select pre-upgrade backup
   - Click **"Restore"**
   - Confirm restoration

---

## 4. Additional Security Settings to Review

### Password Requirements:

**Location:** Authentication → Settings → Password Policy

Recommended settings:
- ✅ **Minimum length:** 8 characters
- ✅ **Require lowercase:** Enabled
- ✅ **Require uppercase:** Enabled
- ✅ **Require numbers:** Enabled
- ✅ **Require special characters:** Enabled (optional but recommended)

### Session Settings:

**Location:** Authentication → Settings → Sessions

Recommended settings:
- **Session timeout:** 3600 seconds (1 hour) or less
- **Refresh token lifetime:** 604800 seconds (7 days)
- **Refresh token reuse interval:** 10 seconds

### Rate Limiting:

**Location:** Authentication → Settings → Rate Limits

Recommended settings:
- **Email signups:** 3-5 per hour per IP
- **Password resets:** 3 per hour per email
- **Anonymous signins:** 30 per hour per IP

### Email Templates:

**Location:** Authentication → Email Templates

Review and customize:
- ✅ Confirm email template
- ✅ Reset password template
- ✅ Magic link template
- ✅ Change email template

Ensure they:
- Display your brand
- Include security warnings
- Have clear CTAs
- Mention expiry times

---

## 5. Verification Checklist

After implementing all changes:

### Email OTP Expiry:
- [ ] Setting changed to 30 minutes or less
- [ ] Tested: OTP expires after configured time
- [ ] Users receive clear expiry information
- [ ] Old OTPs properly invalidated

### Leaked Password Protection:
- [ ] Feature enabled in dashboard
- [ ] Tested: Breached passwords rejected
- [ ] Tested: Secure passwords accepted
- [ ] Error messages are user-friendly

### PostgreSQL Upgrade:
- [ ] Backup created before upgrade
- [ ] Upgrade completed successfully
- [ ] Version verified with `SELECT version();`
- [ ] All tables accessible
- [ ] All edge functions working
- [ ] Authentication flows working
- [ ] No errors in logs

### Additional Security:
- [ ] Password policy configured
- [ ] Session timeouts set
- [ ] Rate limits enabled
- [ ] Email templates reviewed

---

## 6. Monitoring and Maintenance

### Daily:
- Monitor authentication logs for unusual activity
- Check error rates in Edge Functions

### Weekly:
- Review failed login attempts
- Check for new Supabase security announcements

### Monthly:
- Run security verification script (see security-verification.sql)
- Review and rotate any compromised credentials
- Update dependencies and packages
- Check for PostgreSQL security patches

### Quarterly:
- Full security audit
- Review and update security policies
- Test disaster recovery procedures
- Update documentation

---

## 7. Getting Help

### Supabase Support:
- **Dashboard:** Click "Help" button in bottom right
- **Discord:** https://discord.supabase.com
- **Documentation:** https://supabase.com/docs
- **GitHub Issues:** https://github.com/supabase/supabase/issues

### Emergency Contacts:
- **Security Issues:** security@supabase.io
- **Critical Bugs:** Use dashboard support with "Critical" priority
- **Account Issues:** support@supabase.io

---

## 8. Common Issues and Solutions

### Issue: Can't find OTP Expiry setting

**Solution:**
- Try: Authentication → Settings → Email settings
- Or: Authentication → Configuration → Rate Limits
- Or: Use Supabase CLI to check/set value

### Issue: Leaked Password Protection not working

**Solution:**
- Clear browser cache
- Verify toggle is ON (blue/green)
- Wait 5 minutes for changes to propagate
- Test with known breached password ("password123")

### Issue: Database upgrade stuck

**Solution:**
- Wait at least 20 minutes (may take longer than expected)
- Check Supabase status page: https://status.supabase.com
- If stuck >30 minutes, contact support immediately
- Have backup ready for rollback

### Issue: Users locked out after changes

**Solution:**
- Check if OTP expiry is too short (<5 minutes)
- Verify email delivery is working
- Check rate limits aren't too restrictive
- Review authentication logs for specific errors

---

## 9. Security Best Practices

1. **Always create backups before major changes**
2. **Test in staging environment first (if available)**
3. **Schedule maintenance during low-traffic periods**
4. **Monitor logs closely after changes**
5. **Document all configuration changes**
6. **Keep security settings documentation updated**
7. **Regularly review and update security policies**
8. **Enable all available security features**
9. **Use strong, unique passwords for admin accounts**
10. **Enable MFA for all admin accounts**

---

## 10. Next Steps

After completing this guide:

1. ✅ Mark completed items in SECURITY_IMPROVEMENTS.md
2. ✅ Run security-verification.sql script
3. ✅ Document any issues encountered
4. ✅ Update internal security documentation
5. ✅ Notify team of changes
6. ✅ Schedule next security review

---

**Last Updated:** 2025-12-29

**Applies to:** Supabase Dashboard (All recent versions)

**Review Schedule:** Quarterly or when Supabase releases major updates
