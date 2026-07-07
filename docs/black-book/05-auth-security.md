# 5. Authentication and Security

## 5.1 JWT-Based Authentication Flow
The system uses JSON Web Tokens (JWT) for stateless authentication. Two token types are used:

- Access Token: Short-lived token used for API requests.
- Refresh Token: Long-lived token used to issue new access tokens.

### Access Token Lifecycle
1. User submits credentials to /api/auth/login.
2. Server validates credentials and issues an access token.
3. The client attaches the access token in the Authorization header for all protected requests.
4. Middleware verifies the token on each request.

### Refresh Token Lifecycle
1. A refresh token is issued at login and stored securely (cookie-based or client storage).
2. When access token expires, the client calls /api/auth/refresh.
3. The server validates the refresh token and issues a new access token.

This flow reduces risk by limiting access token lifetime while maintaining user convenience.

## 5.2 Login System
The login flow uses encrypted password hashing (bcrypt). The backend verifies the user, normalizes role values, and returns a structured response. Passwords are never stored in plain text. The login endpoint is also protected by rate limiting and input validation.

## 5.3 Role-Based Access Control (RBAC)
RBAC ensures that each role accesses only the data and actions they are permitted to use. The system defines four primary roles:

- student
- faculty
- admin
- superadmin

Authorization is enforced at multiple levels:

1. Role middleware (rbac.js) checks if the role is allowed for a route.
2. Permission middleware (permission.middleware.js) enforces fine-grained permissions.
3. Role middleware (role.middleware.js) checks explicit permissions assigned to users or roles.

## 5.4 Protected Routes
Every sensitive API endpoint is protected using middleware:

- verifyToken: Decodes and validates access tokens.
- auth: Ensures that a user is authenticated and attached to req.user.
- authorizeRoles: Restricts access to specified roles.
- authorizePermission: Enforces explicit permission checks.

Client-side routes are also guarded by RoleGuard and role-based layouts. Unauthorized users are redirected to an error or login page.

## 5.5 Token Storage Strategy
The system uses a hybrid approach:

- Access tokens are sent in the Authorization header.
- Refresh tokens are stored securely (cookie or localStorage, depending on environment).

This design enables secure token renewal and supports mobile or web clients without server-side sessions.

## 5.6 Security Practices
The backend includes several defensive measures:

- bcrypt hashing for passwords.
- Helmet for secure HTTP headers.
- CORS policy restricting access to trusted origins.
- express-rate-limit to prevent brute-force attacks.
- express-mongo-sanitize to avoid query injection.
- hpp to protect against HTTP parameter pollution.

The frontend uses validation and strict role routing to reduce misuse of UI functions.

## 5.7 Validation and Error Safety
Validation is performed using Zod for structured schema checks. Invalid input returns consistent JSON errors with HTTP 400 status codes. The system also uses centralized error handling to avoid leaking sensitive information.

## 5.8 Auditability
Administrative actions generate audit logs stored in the AuditLog collection. This enables forensic review, accountability, and compliance reporting.
