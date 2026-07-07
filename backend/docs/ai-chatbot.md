# AI Chatbot API

Endpoint: `POST /api/ai/chat`

Description:
- Authenticated route (uses existing `auth` middleware).
- Proxies user messages to the OpenAI-based chatbot service and executes backend tools (DB queries) via function-calling.

Request JSON:

```json
{
  "message": "What is my attendance?",
  "role": "student",
  "userId": "<user id - optional when authenticated>",
  "history": []
}
```

Notes:
- The route validates role and userId against the authenticated user.
- The service trims conversation history to the last 5 messages.
- Tools available: `getAttendance`, `getCourses`, `getFees`, `getTimetable`, `getExams`, `getAssignments`, `getResults`, `getFacultyInsights`, `getAdminAnalytics`, `getSystemHealth`.
- Tool results are always fetched from MongoDB and returned to the LLM for final formatting. The LLM is not allowed to hallucinate portal-specific data.

Response (success):

```json
{
  "success": true,
  "data": {
    "intent": "attendance_query",
    "response": "Attendance: 85% overall. Check details in portal.",
    "reply": "Attendance: 85% overall. Check details in portal.",
    "role": "student",
    "source": "tool-calling",
    "historyCount": 2
  }
}
```

Error handling:
- Validation errors return HTTP 400 with details.
- Role or user mismatch returns 403.
- If OpenAI client is unavailable, a safe fallback message is returned and logged.

Environment variables:
- `OPENAI_API_KEY` - required for OpenAI client
- `OPENAI_MODEL` - defaults to `gpt-5-mini` in code

Frontend axios example:

```js
const res = await axios.post('/api/ai/chat', {
  message,
  role: user.role,
  userId: user._id,
  history: messages
});

if (res.data.success) {
  setMessages((prev) => [...prev, { role: 'assistant', content: res.data.data.reply }]);
}
```

Security and production notes:
- Keep `OPENAI_API_KEY` in a secure secrets store; do not commit to repo.
- Ensure rate limits and cost controls on OpenAI usage.
- Monitor `ChatbotLog` collection for usage and errors.
