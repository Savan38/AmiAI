# Amity University - University Management System

Production-oriented monorepo for a university management platform with role-based dashboards, secure authentication, real-time notifications, and an AI Campus Assistant.

## Tech Stack

- Frontend: Next.js App Router, React, Tailwind CSS, Axios, Socket.io client
- Backend: Node.js, Express, MongoDB (Mongoose), Socket.io
- AI: OpenAI API integration with intent + role-aware data responses
- Security: Helmet, CORS, rate-limiting, Mongo sanitization, RBAC
- Auth: JWT access (15m), refresh token (7d), HTTP-only cookies, forgot/reset password

## Repository Structure

- frontend: Next.js app with role routes and chatbot widget
- backend: Express API with controller-service-repository architecture
- tests: root-level test artifacts and integration notes

## Quick Start

### 1. Configure environment

- Copy frontend/.env.example to frontend/.env.local
- Copy backend/.env.example to backend/.env
- Set MongoDB Atlas URI and secrets

### 2. Install dependencies

```bash
cd frontend && npm install
cd ../backend && npm install
```

### 3. Seed sample data

```bash
cd backend
npm run seed
```

### 4. Run development servers

```bash
cd backend && npm run dev
cd frontend && npm run dev
```

Frontend runs on http://localhost:3000 and backend on http://localhost:5000 by default.

## Auth and Roles

Roles:

- student
- faculty
- admin
- superadmin

Demo users are pre-configured in seeding and in frontend fallback auth context.

## API Modules

REST endpoints are available under /api:

- auth
- users
- courses
- attendance
- assignments
- exams
- results
- fees
- notifications
- chatbot
- reports
- audit

## Real-time Events

Socket.io channels:

- join:user (per-user channel)
- join:role (role channel)
- notification:new
- notification:role
- chatbot:update

## Chatbot

Campus Assistant flow:

1. User message -> intent detection
2. Intent -> role/data scoped query
3. Optional OpenAI synthesis -> safe response
4. Fallback response if AI/data unavailable
5. Chat log persisted in chatbot_logs

## Deployment

Frontend (Vercel):

- Set NEXT_PUBLIC_API_URL
- Set NEXT_PUBLIC_SOCKET_URL

Backend (Render/Railway):

- Set MONGODB_URI, JWT secrets, OPENAI_API_KEY, SMTP vars
- Ensure FRONTEND_ORIGIN matches frontend URL

## Testing

Backend tests:

```bash
cd backend
npm test
```

Includes:

- API health test
- Route 404 behavior
- Chatbot intent detection test

## Notes

- File upload pipeline is ready through Multer at /uploads.
- Add cloud storage (S3/GCS) in production for assignment/resume files.
- Extend table sorting/pagination on frontend using server-side query params.
