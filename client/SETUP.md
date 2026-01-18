# 🚀 Hospital Management System - Frontend Setup Guide

Complete setup guide for the HMS frontend client.

## 📋 Prerequisites

- **Node.js** v20 or higher
- **npm** or **yarn**

## 🔧 Installation Steps

### 1. Install Dependencies

```bash
cd client
npm install
```

### 2. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local and configure:
# - VITE_API_URL (backend API URL, default: http://localhost:3001/api)
```

### 3. Start Development Server

```bash
npm run dev
```

Application will start at `http://localhost:5173` (or the port shown)

### 4. Build for Production

```bash
npm run build
```

Build output will be in the `dist/` directory.

## 🔐 Environment Variables

See `.env.example` for all available environment variables:

- `VITE_API_URL` - Backend API URL (default: `http://localhost:3001/api`)
- `VITE_APP_NAME` - Application name
- `VITE_APP_URL` - Application URL

## 📁 Project Structure

```
client/
├── src/
│   ├── app/               # Next.js app router pages
│   ├── components/        # Reusable components
│   │   ├── ui/           # ShadCN UI components
│   │   └── layout/       # Layout components
│   ├── sections/         # Feature sections
│   │   ├── auth/         # Authentication views
│   │   ├── patients/     # Patient management
│   │   ├── opd/          # OPD module
│   │   ├── ipd/          # IPD module
│   │   ├── billing/      # Billing module
│   │   ├── laboratory/   # Laboratory module
│   │   └── reports/      # Reports module
│   ├── contexts/         # React contexts
│   ├── hooks/            # Custom hooks
│   ├── layouts/          # Layout components
│   ├── pages/            # Page components
│   ├── routes/           # Route configuration
│   ├── services/         # API services
│   └── types/            # TypeScript types
└── public/               # Static assets
```

## 🎨 Features

### Authentication
- ✅ Sign in page
- ✅ Sign up page
- ✅ Protected routes
- ✅ JWT token management
- ✅ Auto-logout on token expiry

### Modules
- ✅ Dashboard with real-time stats
- ✅ Patient management
- ✅ OPD management
- ✅ IPD management
- ✅ Billing system
- ✅ Laboratory module
- ✅ Reports & analytics

## 🔑 Default Credentials

After backend setup:
- **Email**: `admin@hospital.com`
- **Password**: `admin123`

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Preview production build

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run fm:check         # Check Prettier formatting
npm run fm:fix           # Fix Prettier formatting
npm run fix:all          # Fix all linting and formatting

# Type Checking
npm run tsc:watch        # Watch TypeScript files
npm run tsc:print        # Print TypeScript config
```

## 🐛 Troubleshooting

### Build Errors
- Run `npm run lint:fix` to fix linting issues
- Check TypeScript errors: `npx tsc --noEmit`

### API Connection Issues
- Verify backend server is running
- Check `VITE_API_URL` in `.env.local`
- Check CORS settings in backend

### Port Already in Use
- Vite will automatically use next available port
- Or specify port: `npm run dev -- --port 3000`

## 📚 Tech Stack

- **React** 19.1.0
- **TypeScript** 5.8.2
- **Vite** 6.2.5
- **Material-UI** 7.0.1
- **React Router** 7.4.1
- **Axios** (for API calls)

## 🔗 Related Documentation

- [Backend Setup Guide](../server/SETUP.md)
- [Database Setup Guide](../server/DATABASE_SETUP.md)

---

**Ready to start?** Follow the steps above! 🚀
