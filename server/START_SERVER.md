# 🚀 How to Start the Server

## Quick Start

### 1. Generate Prisma Client (Required after schema changes)

```bash
cd server
npm run prisma:generate
```

### 2. Start the Server

**Development Mode (with hot reload):**
```bash
npm run start:dev
```

**Production Mode:**
```bash
npm run build
npm run start:prod
```

**Regular Start:**
```bash
npm start
```

## Complete Setup (First Time)

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Set Up Environment
```bash
# Copy environment file
cp .env.example .env

# Edit .env and set:
# - DATABASE_URL (MongoDB connection string)
# - JWT_SECRET and JWT_REFRESH_SECRET
```

### 3. Set Up MongoDB

**Option A: Local MongoDB**
- Make sure MongoDB is running on `localhost:27017`
- Connection string: `mongodb://localhost:27017/hms_db`

**Option B: Docker**
```bash
docker run --name hms-mongodb -p 27017:27017 -d mongo:latest
```

**Option C: MongoDB Atlas**
- Use your Atlas connection string in `.env`

### 4. Generate Prisma Client
```bash
npm run prisma:generate
```

### 5. Seed Database (Optional)
```bash
npm run prisma:seed
```

### 6. Start Server
```bash
npm run start:dev
```

Server will start at: `http://localhost:3001`
API Docs: `http://localhost:3001/api/docs`

## Troubleshooting

### Error: "@prisma/client did not initialize yet"
**Solution:** Run `npm run prisma:generate`

### Error: "Cannot connect to database"
**Solution:** 
- Check MongoDB is running
- Verify DATABASE_URL in `.env`
- Test connection: `mongosh "mongodb://localhost:27017/hms_db"`

### Port Already in Use
**Solution:** Change PORT in `.env` or kill the process using port 3001

## Available Scripts

- `npm start` - Start production server
- `npm run start:dev` - Start development server (recommended)
- `npm run start:debug` - Start with debugger
- `npm run build` - Build for production
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio (database GUI)
