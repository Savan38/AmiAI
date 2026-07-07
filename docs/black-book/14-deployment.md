# 14. Deployment

## 14.1 Hosting Overview
The application is designed for separate frontend and backend deployment.

- Frontend: Vercel or equivalent Next.js hosting.
- Backend: Render, Railway, EC2, or similar Node.js hosting.
- Database: MongoDB Atlas.

## 14.2 Environment Variables
Typical environment variables include:

- MONGODB_URI
- JWT_ACCESS_SECRET
- JWT_REFRESH_SECRET
- OPENAI_API_KEY
- FRONTEND_ORIGIN
- SMTP credentials
- SOCKET/APP-related secrets if required

## 14.3 Build Process

### Frontend
1. Install dependencies.
2. Configure environment variables.
3. Run `next build`.
4. Deploy build output.

### Backend
1. Install dependencies.
2. Configure `.env` file.
3. Run migrations or seed scripts if required.
4. Start server using `npm run start` or `npm run dev` in non-production.

## 14.4 MongoDB Atlas Setup
- Create a cluster.
- Configure user access.
- Whitelist deployment IPs or use permissive network rules during development.
- Store the connection string securely.

## 14.5 Production Considerations
- Enable HTTPS.
- Restrict CORS to trusted domains.
- Configure file storage for uploads in production.
- Monitor logs and error rates.
- Use backups and restore plans for critical collections.
