# Transaction Management System

A secure transaction management application with user interface and admin panel.

## 🏗️ Architecture

- **Frontend** (Port 3000): User-facing transaction interface
- **Backend** (Port 4100): Admin panel for managing users and transactions
- **Database**: MySQL (development) / PostgreSQL (production)

## 🚀 Quick Start

### Development Setup

1. **Clone repository:**
```bash
git clone <repository-url>
cd Transaction-main
```

2. **Environment setup:**
```bash
# Copy environment template
cp env.example .env

# Edit .env with your values
DB_PASSWORD=your_secure_password
SESSION_SECRET=your_64_character_secret
NODE_ENV=development
```

3. **Run with Docker:**
```bash
docker-compose up --build
```

4. **Access applications:**
- Frontend: http://localhost:3000
- Backend: http://localhost:4100
- Database: localhost:3310

### Production Deployment (Render.com)

See [RENDER_DEPLOYMENT.md](RENDER_DEPLOYMENT.md) for complete deployment guide.

## 🔐 Security Features

- ✅ **Password Hashing**: bcrypt with 12 salt rounds
- ✅ **Environment Variables**: No hardcoded secrets
- ✅ **Secure Sessions**: httpOnly, secure cookies in production
- ✅ **SQL Injection Protection**: Parameterized queries
- ✅ **Production Logging**: Debug logs disabled in production

## 📱 Features

### User Interface (Frontend)
- User registration and authentication
- Balance management
- Deposit and withdrawal transactions
- Order system with lucky orders
- Transaction history
- Profile management

### Admin Panel (Backend)
- Admin authentication
- User management (CRUD)
- Transaction monitoring
- Deposit/withdrawal management
- Lucky order configuration
- System analytics

## 🗄️ Database Schema

### Main Tables:
- `signUp`: User accounts and balances
- `users`: Admin accounts
- `deposit`: Deposit transactions
- `withdrawals`: Withdrawal transactions
- `start_actions`: User order actions
- `user_settings`: Lucky order configurations
- `sessions`: Session management

## 🛠️ Technologies

- **Backend**: Node.js, Express.js, EJS
- **Database**: MySQL 8.0 / PostgreSQL
- **Authentication**: bcrypt, express-session
- **Deployment**: Docker, Render.com
- **Security**: Environment variables, secure cookies

## 📋 Environment Variables

```env
# Database Configuration
DB_TYPE=mysql|postgresql
DB_HOST=database_host
DB_PORT=database_port
DB_USER=database_user
DB_PASSWORD=database_password
DB_NAME=database_name

# Security
SESSION_SECRET=64_character_secret
NODE_ENV=development|production
BCRYPT_SALT_ROUNDS=12
```

## 🔧 Development

### Local Development:
```bash
# Backend
cd Backend
npm install
npm start

# Frontend
cd Frontend
npm install
npm start
```

### Database Migration:
```bash
# For PostgreSQL (Production)
psql [database_url] < database-migration.sql

# For MySQL (Development)
mysql -u root -p [database_name] < dump.sql
```

## 📊 Health Checks

- Backend: `GET /health`
- Frontend: `GET /health`

Returns:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "backend|frontend"
}
```

## 🚨 Security Migration

See [SECURITY_MIGRATION.md](SECURITY_MIGRATION.md) for:
- Admin password migration from plain text to bcrypt
- Database schema updates
- Production security checklist

## 📝 API Endpoints

### Backend (Admin)
- `POST /login` - Admin login
- `POST /api/add-admin` - Create admin account
- `GET /users` - List users
- `GET /deposits` - View deposits
- `GET /withdrawals` - View withdrawals

### Frontend (User)
- `POST /login` - User login
- `POST /signup` - User registration
- `POST /deposit` - Make deposit
- `POST /withdraw` - Make withdrawal
- `POST /order` - Place order

## 🎯 Production Checklist

- ✅ Environment variables configured
- ✅ Strong passwords and secrets
- ✅ Database migrated and secured
- ✅ HTTPS enabled
- ✅ Session security configured
- ✅ Debug logging disabled
- ✅ Health checks working
- ✅ Auto-deployment configured

## 📞 Support

For deployment or configuration assistance, refer to the documentation files:
- [RENDER_DEPLOYMENT.md](RENDER_DEPLOYMENT.md)
- [SECURITY_MIGRATION.md](SECURITY_MIGRATION.md)
