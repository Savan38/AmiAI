# 3. Technology Stack (Detailed)

## 3.1 Frontend Stack

### 3.1.1 Next.js (App Router)
Next.js is used as the application framework because it provides a production-ready rendering pipeline, server-side rendering capabilities, file-based routing, and improved performance through automatic code splitting. The App Router also enables nested layouts and shared UI, which is ideal for a role-based dashboard. It reduces boilerplate for routing and provides a natural separation between page-level layouts and reusable components.

### 3.1.2 React (Component Architecture)
React enables modular, reusable UI components and reactive state management. The portal is organized into dashboards, widgets, cards, and panels, each implemented as a component. This component architecture makes it easy to isolate functionality (e.g., attendance panel, timetable panel) and reuse design patterns across roles.

### 3.1.3 Tailwind CSS (Utility-First Styling)
Tailwind CSS is used for rapid UI development with consistent, utility-first classes. It enables dark and light theme variations using the class strategy. Custom CSS variables define a consistent color system and ensure the dark theme remains the primary visual experience. The utility-first approach reduces custom CSS and ensures a consistent design language across components.

### 3.1.4 Supporting Frontend Libraries
- axios: HTTP client for API communication with standard request/response handling.
- socket.io-client: Real-time subscriptions for notifications.
- next-themes: Theme persistence and dark/light class toggling.
- lucide-react: Consistent iconography for UI elements.
- react-datepicker and react-day-picker: Date and time selection widgets.
- react-hot-toast: Toast notifications for real-time events.
- zod: Schema-based validation for frontend forms when needed.
- date-fns: Lightweight date utility functions for formatting and manipulation.

## 3.2 Backend Stack

### 3.2.1 Node.js
Node.js provides a non-blocking, event-driven runtime, making it ideal for concurrent API requests and real-time communication. This architecture supports high throughput for dashboard data queries and notification events.

### 3.2.2 Express.js
Express.js is used to define routes and attach middleware for authentication, RBAC, validation, and error handling. Its minimal structure allows the project to implement a clean layered architecture without unnecessary framework complexity.

### 3.2.3 Supporting Backend Libraries
- mongoose: ODM for schema-based modeling of MongoDB collections.
- jsonwebtoken: JWT issuance and verification for access and refresh tokens.
- bcryptjs: Secure password hashing and verification.
- cookie-parser: Parsing and handling of refresh tokens in cookies.
- helmet: HTTP security headers to harden the server.
- cors: Controlled cross-origin access between frontend and backend.
- express-rate-limit and hpp: Request throttling and parameter pollution protection.
- express-mongo-sanitize: Input sanitization to prevent injection attacks.
- multer: File uploads (assignments, course materials, etc.).
- nodemailer: Email utilities for password reset and notifications.
- socket.io: Real-time event handling at the server side.
- zod: Schema validation in API controllers.
- morgan: Request logging for debugging and auditability.

## 3.3 Database Stack

### 3.3.1 MongoDB Atlas
MongoDB Atlas is used as a managed NoSQL database. The system uses collections for users, courses, attendance, results, fees, and more. MongoDB supports flexible schemas while Mongoose enforces application-level structure. Indexes are configured for frequently queried fields such as userId, courseId, and date, improving performance for dashboards and queries.

## 3.4 Other Tools and Utilities

- Socket.io (frontend + backend): Enables real-time notification delivery to users and roles.
- OpenAI API: Provides AI chatbot functionality with role-based prompts and data-driven responses.
- Jest and Supertest: Provide API testing coverage for backend services.

This stack is selected to balance scalability, maintainability, and development efficiency while supporting both academic and administrative requirements.
