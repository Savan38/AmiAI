# 12. Validation and Error Handling

## 12.1 Frontend Validation
The frontend validates data before submission to reduce invalid API calls. Examples include:

- Required field checks for forms.
- Timetable slot validation for start time, duration, and working hours.
- File upload constraints.
- Role-specific visibility checks before actions are shown.

Form errors are displayed inline or through modal alerts, ensuring the user understands what needs to be corrected.

## 12.2 Backend Validation
The backend uses layered validation:

- Zod schemas for request body parsing.
- Middleware-based validation for authentication and permissions.
- Model-level validation using Mongoose schema rules.
- Service-level validation for business constraints such as timetable conflicts.

## 12.3 Error Message Strategy
The system uses clear and actionable error messages. Examples include:

- Authentication required.
- Invalid or expired token.
- Insufficient permissions.
- Course not found.
- Timetable slot conflict.
- Working hours violation.

Error responses avoid exposing sensitive internals.

## 12.4 Edge Cases Handled
- Missing access token.
- Expired token.
- Unauthorized role access.
- Duplicate enrollment.
- Duplicate attendance for the same day.
- Timetable overlap by room or faculty.
- Empty chatbot response fallback.
- Failed network requests and socket disconnects.

## 12.5 Centralized Error Handling
Express error handlers normalize responses and reduce duplication. This improves maintainability and keeps frontend handling predictable.
