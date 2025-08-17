# Security Migration Guide

## Admin Password Migration

The admin login system has been updated to use bcrypt password hashing for security. Existing admin accounts with plain text passwords need to be migrated.

### Automatic Migration Steps:

1. **New Admin Accounts**: All new admin accounts created via `/api/add-admin` will automatically use bcrypt hashing.

2. **Existing Admin Accounts**: The login system now supports both hashed and plain text passwords during the transition period:
   - If `password_hash` field exists: Uses bcrypt verification
   - If only `password` field exists: Uses plain text (temporary fallback)

### Database Schema Update:

Add the `password_hash` column to the users table if it doesn't exist:

```sql
ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) AFTER password;
```

### Migration Script:

To migrate existing plain text passwords to hashed passwords:

```sql
-- Example: Update a specific admin user
-- Replace 'admin_username' and 'plain_password' with actual values
UPDATE users 
SET password_hash = '$2b$12$[bcrypt_hash_here]', password = NULL 
WHERE username = 'admin_username';
```

### Security Features Added:

1. **Password Hashing**: All new passwords use bcrypt with salt rounds = 12
2. **Environment Variables**: Database credentials and session secrets now use environment variables
3. **Secure Cookies**: Production cookies are now secure, httpOnly, and use strict sameSite
4. **Session Security**: Session secrets are no longer hardcoded
5. **Development Logging**: Debug logging is disabled in production

### Production Deployment:

1. Create `.env` file from `env.example`
2. Set strong DB_PASSWORD and SESSION_SECRET
3. Set NODE_ENV=production
4. Migrate existing admin passwords
5. Deploy with docker-compose

### Security Best Practices Applied:

- ✅ Password hashing with bcrypt
- ✅ Environment variable configuration
- ✅ Secure session management
- ✅ Production-ready cookie settings
- ✅ Disabled debug logging in production
- ✅ SQL injection protection (parameterized queries)
