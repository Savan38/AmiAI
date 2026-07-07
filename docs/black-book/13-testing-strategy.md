# 13. Testing Strategy

## 13.1 Unit Testing
Unit tests focus on isolated logic such as:

- intent detection in chatbot services,
- utility functions,
- validation helpers,
- permission resolution.

Jest is used for backend unit tests.

## 13.2 API Testing
API tests validate route behavior, authentication, and response contracts. Supertest can be used to ensure:

- endpoints return the correct HTTP status codes,
- protected routes reject unauthorized access,
- valid payloads succeed,
- invalid payloads return descriptive errors.

## 13.3 UI Testing
Frontend testing can validate:

- component rendering,
- button interactions,
- modal forms,
- role-based visibility,
- theme toggle persistence.

## 13.4 Example Test Cases

### Authentication
- Login with valid credentials returns access and refresh tokens.
- Login with invalid password fails.
- Expired token is rejected by middleware.

### Attendance
- Faculty can mark attendance for students.
- Duplicate attendance on the same date is blocked.

### Timetable
- Overlapping room bookings are rejected.
- Overlapping faculty bookings are rejected.
- Start time and duration calculate end time correctly.

### Chatbot
- Student chatbot request uses student prompt.
- Faculty chatbot request uses faculty prompt.
- Empty AI response returns safe fallback.

### Notifications
- Notification event updates unread count.
- Socket notifications appear in UI.

## 13.5 Regression Coverage
The project should maintain regression tests for:

- RBAC permissions,
- timetable conflict logic,
- result calculation,
- fee payment flow,
- chatbot response formatting.
