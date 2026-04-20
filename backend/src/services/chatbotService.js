const { getOpenAIClient } = require('../config/openai');
const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const Exam = require('../models/Exam');
const Fee = require('../models/Fee');
const Assignment = require('../models/Assignment');
const Result = require('../models/Result');
const Notification = require('../models/Notification');
const ChatbotLog = require('../models/ChatbotLog');

const intents = [
  'attendance_query',
  'timetable_query',
  'exam_query',
  'fee_query',
  'assignment_query',
  'result_query',
  'admin_report_query'
];

const detectIntent = (prompt) => {
  const text = prompt.toLowerCase();
  if (/attendance/.test(text)) return 'attendance_query';
  if (/timetable|class/.test(text)) return 'timetable_query';
  if (/exam|test|quiz/.test(text)) return 'exam_query';
  if (/fee|payment|dues/.test(text)) return 'fee_query';
  if (/assignment/.test(text)) return 'assignment_query';
  if (/result|grade|marks/.test(text)) return 'result_query';
  if (/report|analytics|defaulter|approval|count/.test(text)) return 'admin_report_query';
  return 'fallback';
};

const getRoleScopedData = async (intent, user) => {
  switch (intent) {
    case 'attendance_query':
      return Attendance.find({}).limit(15).populate('courseId', 'name code').lean();
    case 'timetable_query':
      return Course.find({ active: true }).select('code name schedule room').limit(10).lean();
    case 'exam_query':
      return Exam.find({}).sort({ date: 1 }).limit(10).populate('courseId', 'code name').lean();
    case 'fee_query':
      return Fee.find({}).sort({ dueDate: 1 }).limit(10).lean();
    case 'assignment_query':
      return Assignment.find({}).sort({ dueDate: 1 }).limit(10).populate('courseId', 'code name').lean();
    case 'result_query':
      return Result.find({}).limit(10).populate('courseId', 'code').populate('examId', 'name').lean();
    case 'admin_report_query': {
      const [userCount, unreadNoticeCount, upcomingExams] = await Promise.all([
        Notification.countDocuments({}),
        Notification.countDocuments({ read: false }),
        Exam.countDocuments({ status: 'upcoming' })
      ]);
      return { userRole: user.role, userCount, unreadNoticeCount, upcomingExams };
    }
    default:
      return null;
  }
};

const fallbackResponse = (role) => {
  const rolePrompt = {
    student: 'Try asking about attendance, timetable, exams, fees, assignments, or results.',
    faculty: 'Try asking about classes, assignments, attendance summary, or evaluations.',
    admin: 'Try asking about student counts, pending approvals, or fee defaulters.',
    superadmin: 'Try asking about system health, audit logs, or active users.'
  };
  return `I can help with campus data. ${rolePrompt[role] || rolePrompt.student}`;
};

const askLLM = async (intent, role, prompt, dataset) => {
  const client = getOpenAIClient();
  if (!client) return null;

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
          'You are Campus Assistant. Answer only using provided data. If data is insufficient, say so clearly. Keep it concise and role-aware.'
      },
      {
        role: 'user',
        content: `Role: ${role}\nIntent: ${intent}\nQuestion: ${prompt}\nData: ${JSON.stringify(dataset)}`
      }
    ]
  });

  return completion.choices?.[0]?.message?.content || null;
};

const chat = async (prompt, user) => {
  const intent = detectIntent(prompt);

  if (!intents.includes(intent)) {
    const response = fallbackResponse(user.role);
    await ChatbotLog.create({ userId: user._id, role: user.role, prompt, intent: 'fallback', response });
    return { intent: 'fallback', response };
  }

  const dataset = await getRoleScopedData(intent, user);
  let response = await askLLM(intent, user.role, prompt, dataset);

  if (!response) {
    response = `Intent: ${intent}\n\nSummary:\n${JSON.stringify(dataset, null, 2).slice(0, 1800)}`;
  }

  await ChatbotLog.create({ userId: user._id, role: user.role, prompt, intent, response });
  return { intent, response };
};

module.exports = { chat, detectIntent };
