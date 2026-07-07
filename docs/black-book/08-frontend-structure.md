# 8. Frontend Structure

## 8.1 Folder Organization
The frontend is organized into clearly separated folders for routing, UI components, data services, and context. This ensures maintainability and predictable navigation for developers.

### High-Level Structure

- src/app: App Router routes and layouts.
- src/components: Reusable UI components and feature panels.
- src/context: React context providers (auth, notifications, sockets).
- src/services: API client modules and service abstractions.
- src/utils: Utilities and shared helpers.
- src/hooks: Custom hooks (authentication and other logic).

### Example Structure (Simplified)

```
src/
  app/
    (dashboard)/
    auth/
    layout.jsx
    globals.css
  components/
    AppShell.jsx
    Topbar.jsx
    Sidebar.jsx
    CampusChatbot.jsx
    ThemeToggle.jsx
    ui/
  context/
    AuthContext.jsx
    NotificationContext.jsx
    SocketContext.jsx
  services/
    api.js
    authService.js
    adminService.js
    facultyService.js
    studentService.js
  utils/
    notificationToast.js
    chatbotConstants.js
```

## 8.2 Layout System
The App Router layout controls overall page composition. There are two primary layouts:

- Root layout: Wraps global providers (auth, notification, socket, theme) and global UI.
- Dashboard layout: Provides sidebar, topbar, and role-aware content areas.

Nested layouts allow consistent navigation across modules while enabling per-role customization.

## 8.3 Reusable Components
The UI follows a reusable component strategy:

- Shared components: Card, ActionModal, Date/Time pickers, ChatbotMessage.
- Navigation components: Topbar, Sidebar, AppShell.
- Feature panels: FacultyTimetablePanel, AdminReportsPanel, NotificationsPanel.

This modular approach allows features to evolve without impacting unrelated sections.

## 8.4 State Management Approach
The system primarily uses React Context for cross-cutting state:

- AuthContext: Stores user identity and authentication state.
- NotificationContext: Stores notifications and unread counts.
- SocketContext: Manages the socket client instance.

Local component state is used for form inputs, modal controls, and UI interactions. API data fetching is handled via service modules and useEffect hooks.

## 8.5 Service Layer
The frontend uses a service layer that wraps axios requests to the backend. Each module has a dedicated service file that encapsulates endpoint calls and response transformations. This ensures:

- Cleaner component code.
- Centralized error handling.
- Easier refactoring of endpoints.

## 8.6 Styling Strategy
Tailwind CSS provides utility-based styling, while global CSS variables in globals.css define shared colors. Dark mode is the primary theme; light mode is supported through class-based overrides.
