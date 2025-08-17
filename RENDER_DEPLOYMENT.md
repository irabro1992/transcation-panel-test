# Render.com Deployment Guide

## 🚀 Render.com မှာ Transaction Application တက်ရန်

### Prerequisites:
1. Render.com account
2. GitHub repository
3. Environment variables configured

## Step 1: Repository Setup

1. **Push code to GitHub:**
```bash
git add .
git commit -m "Production ready for Render deployment"
git push origin main
```

## Step 2: Database Setup

Render မှာ PostgreSQL database service ဖန်တီးပါ:

1. Render Dashboard → "New" → "PostgreSQL"
2. Name: `transaction-db`
3. Plan: Free/Starter
4. Note down the connection details

## Step 3: Database Migration

PostgreSQL database မှာ tables များ create လုပ်ပါ:

```bash
# Connect to your Render PostgreSQL database
psql [your_database_url]

# Run the migration script
\i database-migration.sql
```

## Step 4: Backend Service Deployment

1. Render Dashboard → "New" → "Web Service"
2. Connect your GitHub repository
3. Settings:
   - **Name**: `transaction-backend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./Backend/Dockerfile.production`
   - **Plan**: Free/Starter

4. **Environment Variables:**
```
NODE_ENV=production
DB_TYPE=postgresql
DB_HOST=[from_postgres_service]
DB_PORT=5432
DB_USER=[from_postgres_service]
DB_PASSWORD=[from_postgres_service]
DB_NAME=[from_postgres_service]
SESSION_SECRET=[generate_64_character_secret]
BCRYPT_SALT_ROUNDS=12
```

## Step 5: Frontend Service Deployment

1. Render Dashboard → "New" → "Web Service"
2. Connect your GitHub repository
3. Settings:
   - **Name**: `transaction-frontend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./Frontend/Dockerfile.production`
   - **Plan**: Free/Starter

4. **Environment Variables:**
```
NODE_ENV=production
DB_TYPE=postgresql
DB_HOST=[from_postgres_service]
DB_PORT=5432
DB_USER=[from_postgres_service]
DB_PASSWORD=[from_postgres_service]
DB_NAME=[from_postgres_service]
SESSION_SECRET=[same_as_backend]
BCRYPT_SALT_ROUNDS=12
BACKEND_URL=[backend_service_url]
```

## Step 6: Configure Services

### Backend URLs:
- Admin Panel: `https://your-backend.onrender.com`
- Health Check: `https://your-backend.onrender.com/health`

### Frontend URLs:
- User Interface: `https://your-frontend.onrender.com`
- Health Check: `https://your-frontend.onrender.com/health`

## Step 7: Security Configuration

### Production Environment Variables:

Create strong secrets:
```bash
# Generate SESSION_SECRET (64+ characters)
openssl rand -base64 48

# Example environment variables
NODE_ENV=production
SESSION_SECRET=your_super_secure_64_character_session_secret_here_xxxx
DB_TYPE=postgresql
```

## Step 8: Post-Deployment

1. **Health Checks**: Verify `/health` endpoints
2. **Database Connection**: Check logs for successful DB connection
3. **Admin Login**: Test admin panel login
4. **User Registration**: Test user signup/login

## Monitoring & Logs

- **Render Dashboard**: Monitor service health
- **Logs**: View real-time logs for debugging
- **Metrics**: Monitor performance and uptime

## Auto-Deploy Setup

Render automatically deploys when you push to your main branch:

```bash
git add .
git commit -m "Update application"
git push origin main
# Render will automatically deploy
```

## Troubleshooting

### Common Issues:

1. **Database Connection**: Check environment variables
2. **CORS Issues**: Update CORS settings for production URLs
3. **Session Issues**: Verify SESSION_SECRET is same across services
4. **Static Files**: Ensure proper asset serving

### Debug Commands:

```bash
# Check service logs
curl https://your-app.onrender.com/health

# Test database connection
# (Check Render service logs)
```

## Production Checklist:

- ✅ Environment variables configured
- ✅ Database migrated to PostgreSQL
- ✅ Health checks working
- ✅ HTTPS enabled (automatic on Render)
- ✅ Secure session configuration
- ✅ Password hashing implemented
- ✅ Debug logging disabled
- ✅ Production Docker containers
- ✅ Auto-deployment configured

## URLs After Deployment:

- **Frontend (Users)**: `https://transaction-frontend.onrender.com`
- **Backend (Admin)**: `https://transaction-backend.onrender.com`
- **Database**: Managed PostgreSQL on Render

## Notes:

- Render Free tier may sleep after 15 minutes of inactivity
- First request after sleep may take 30+ seconds
- Consider upgrading to paid plan for production use
- Monitor usage and performance metrics
