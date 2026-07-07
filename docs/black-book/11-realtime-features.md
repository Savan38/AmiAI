# 11. Real-Time Features

## 11.1 Socket.io Usage
Socket.io is used to push instant updates from the server to the client without requiring manual refreshes. It supports room-based delivery by user and by role.

## 11.2 Connection Flow
1. The frontend creates a socket client after authentication.
2. The token is attached to the handshake.
3. The server validates the access token before accepting the connection.
4. The user joins user-specific and role-specific rooms.
5. Real-time events are emitted to relevant rooms.

## 11.3 Notifications
Notifications are emitted for events such as:

- timetable updates
- exam schedules
- assignment uploads
- attendance marking
- fee reminders
- placement updates
- security and system events

The notification stack includes:

- immediate toast notification for awareness
- persistent notification center for history
- unread count tracking

## 11.4 Live Updates
Live updates reduce the need for polling. The system can reflect changes in near real time when:

- the server emits a notification event,
- the client receives the event,
- local state updates immediately,
- notification panels and counters re-render.

## 11.5 Benefits
- Faster feedback to users.
- Better operational visibility.
- Improved student and faculty communication.
- Reduced page reloads and improved UX.

## 11.6 Reliability Considerations
- Token validation protects socket connections.
- Rooms are isolated by role and user ID.
- Fallback behavior ensures the app still functions if socket connectivity is temporarily unavailable.
