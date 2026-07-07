# 10. Chatbot System (Advanced)

## 10.1 Purpose of the Chatbot
The AI chatbot acts as an intelligent assistant embedded inside the portal. It helps users retrieve information faster, reduces navigation overhead, and provides role-specific answers for academic and administrative queries.

## 10.2 Role-Based Responses
The chatbot behavior varies by role:

- Student: Attendance, timetable, exams, fees, results, assignments, and course-related support.
- Faculty: Course schedules, attendance, assignments, result uploads, and student insights.
- Admin: Analytics, user counts, approval workflows, financial summaries, and institutional reporting.

This role-specific design is implemented through role-aware prompts and restricted tool access.

## 10.3 Data Sources
The chatbot can draw information from:

- MongoDB collections such as Course, Attendance, Exam, Result, Fee, and Notification.
- Backend service functions that resolve live portal data.
- Structured AI tool responses returned through the OpenAI integration.

The system is designed to avoid hallucination by instructing the model to use only real data returned from backend tools.

## 10.4 Prompt Engineering
Prompt design is a core part of the chatbot architecture. The backend creates role-specific system prompts that instruct the model to:

- Use only real data.
- Avoid guessing values.
- Prefer compact tables for multi-item responses.
- Keep responses concise.
- Provide one brief next-step suggestion when useful.

This reduces the likelihood of incorrect or verbose answers.

## 10.5 Architecture

```mermaid
flowchart TD
  U[User in Frontend Chat Widget] --> F[Chatbot UI]
  F --> R[chatbotService / chatService]
  R --> B[Express Chatbot Controller]
  B --> S[AI Chat Service]
  S --> D[(MongoDB / Portal Data)]
  S --> O[OpenAI API]
  O --> S
  S --> B --> F --> U
```

## 10.6 UI + Backend Interaction
- The frontend displays a floating chat widget with role-based quick prompts.
- The user submits a message and optional chat history.
- The backend determines the intent and role, queries data if needed, and sends the prompt to the AI model.
- Responses are streamed back or returned as JSON, then displayed in the chat panel.

## 10.7 Chat Logging
Every interaction is stored in ChatbotLog with:

- userId
- role
- prompt
- intent
- response

This supports auditing, analysis, and future prompt improvements.

## 10.8 Limitations
- The chatbot depends on the quality and completeness of backend data.
- It cannot answer beyond the scope of the portal data without risking hallucination.
- Complex multi-step administrative decisions still require human oversight.

## 10.9 Future Improvements
- Conversation memory scoped by role.
- Richer tool calling for more modules.
- Analytics on user intents and failure cases.
- Voice input and multilingual support.
