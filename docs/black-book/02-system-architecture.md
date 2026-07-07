# 2. System Architecture

## 2.1 High-Level Architecture
The system follows a classic three-tier architecture with a modern web client:

- Presentation Layer: Next.js (App Router) frontend with React components.
- Application Layer: Node.js and Express REST API, Socket.io server, and AI orchestration services.
- Data Layer: MongoDB Atlas for persistent storage, accessed via Mongoose.

The frontend communicates with the backend via HTTPS REST endpoints and WebSocket events. Authentication and authorization are enforced on every request, and role-based middleware restricts access to sensitive endpoints.

## 2.2 Client-Server Model
The application is built on a client-server model:

- The browser renders the React UI and handles user interaction.
- The server processes API requests, validates tokens, and executes business rules.
- The database stores normalized and indexed records for academic and administrative data.

A single backend hosts both REST APIs and Socket.io for real-time interactions. The frontend uses axios for HTTP requests and socket.io-client for real-time subscriptions.

## 2.3 Request-Response Lifecycle
A typical request lifecycle is as follows:

1. The user triggers an action on the UI (e.g., mark attendance).
2. The frontend sends an HTTPS request with a bearer access token.
3. Express middleware validates the token and role permissions.
4. The controller parses input and delegates to services.
5. The service executes core business logic and accesses the database.
6. The response is returned with a structured JSON payload.
7. If the action generates a notification, a Socket.io event is emitted.
8. The client updates UI state based on the response or event.

## 2.4 API Flow Explanation
The API layer is divided into both generic endpoints and role-specific endpoints:

- Generic APIs: /api/auth, /api/users, /api/courses, /api/attendance, etc.
- Role APIs: /api/student, /api/faculty, /api/admin, /api/superadmin

This dual approach provides a clean separation between common CRUD APIs and role-restricted workflows such as dashboards and administrative functions.

## 2.5 Layered Architecture
The backend uses a layered architecture with the following responsibilities:

- Routes: Define HTTP endpoints and attach middleware.
- Controllers: Validate input, map requests to services, and build responses.
- Services: Implement business logic and orchestration across models.
- Models: Mongoose schemas that enforce structure and validation.
- Utilities: Shared functions for tokens, notifications, and AI behaviors.

This structure increases maintainability and supports scaling by isolating concerns.

## 2.6 Architecture Diagram (Text + Mermaid)
The following diagram illustrates the high-level system design:

```mermaid
flowchart LR
  subgraph Client
    A[Next.js App Router UI]
    B[React Components]
    C[Socket.io Client]
  end

  subgraph Server
    D[Express API]
    E[Auth + RBAC Middleware]
    F[Controllers]
    G[Services]
    H[Socket.io Server]
    I[AI Orchestration Service]
  end

  subgraph Data
    J[MongoDB Atlas]
  end

  A -->|HTTP/HTTPS| D
  B -->|HTTP/HTTPS| D
  C <-->|WebSocket| H
  D --> E --> F --> G --> J
  G --> I
  I --> J
  H --> G
```

This design ensures the UI remains decoupled from backend logic while enabling real-time data flow and AI-assisted responses.
