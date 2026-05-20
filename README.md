# AI School OS — Enterprise School Management Platform

Real-time AI-powered School Operating System designed for schools in the Democratic Republic of Congo (DRC).

## Architecture

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript + Socket.IO
- **Database**: PostgreSQL (Supabase compatible)
- **Real-time**: Socket.IO + Supabase Realtime
- **Auth**: JWT + bcrypt + RBAC

## Features

- **Authentication**: JWT with refresh tokens, role-based access control
- **Dashboard**: Real-time analytics with charts and live data
- **Academic Management**: Classes, courses, grades, attendance, schedules
- **Financial Management**: Fees, payments, invoices, mobile money support
- **Bilingual**: Full French/English support with instant switching
- **Dark/Light Mode**: Premium SaaS UI with glassmorphism effects
- **AI Assistant**: Intelligent assistant for data analysis and recommendations
- **Notifications**: In-app, email, and SMS notification system
- **PDF Generation**: Report cards, receipts, certificates
- **Real-time Updates**: Live dashboards via Socket.IO

## Default Accounts

### Super Admin
- **Email**: michee@super2026.com
- **Password**: michee@super2026!

### School Admin
- **Email**: michee@admin2026.com
- **Password**: michee@admin2026!

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Supabase)

### Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your database URL
npm install
npm run seed   # Initialize database and seed admin accounts
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

#### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret
JWT_REFRESH_SECRET=your-refresh-secret
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Deployment

- **Frontend**: Vercel
- **Backend**: Render
- **Database**: Supabase PostgreSQL

## Project Structure

```
school-ai-os/
├── frontend/          # Next.js frontend
│   └── src/
│       ├── app/       # App router pages
│       ├── components/ # UI components
│       ├── contexts/  # React contexts
│       └── lib/       # Utilities, API, i18n
├── backend/           # Express API
│   └── src/
│       ├── routes/    # API routes
│       ├── middleware/ # Auth middleware
│       ├── config/    # Database, logger
│       ├── seeds/     # Database seeding
│       └── types/     # TypeScript types
└── database/          # SQL schema
```

## Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Express.js, TypeScript |
| Database | PostgreSQL / Supabase |
| Auth | JWT, bcrypt |
| Real-time | Socket.IO |
| Charts | Recharts |
| Icons | Lucide React |
| PDF | PDFKit |

## License

Proprietary — All rights reserved.
