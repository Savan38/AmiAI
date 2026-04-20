'use client';

import { useMemo, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

import { chatbotService } from '@/services/chatbotService';
import { useAuth } from '@/hooks/useAuth';

const quickByRole = {
  student: ['What is my attendance?', 'Show upcoming exams', 'Fee status?', 'Today timetable'],
  faculty: ['Today classes?', 'Pending assignments?', 'Attendance summary'],
  admin: ['Total students count?', 'Pending approvals?', 'Fee defaulters?'],
  superadmin: ['System health?', 'Recent audit logs?', 'Active users?']
};

export function CampusChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'assistant', text: 'Hello, I am Campus Assistant. Ask me anything about your portal data.' }
  ]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const quick = useMemo(() => (user ? quickByRole[user.role] : quickByRole.student), [user]);

  const send = async (content) => {
    if (!content.trim()) return;

    setMessages((prev) => [...prev, { sender: 'user', text: content }]);
    setInput('');
    setLoading(true);

    try {
      const payload = await chatbotService.sendMessage(content);
      setMessages((prev) => [...prev, { sender: 'assistant', text: payload.response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: 'I could not fetch live data right now. Please try again shortly.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    await send(input);
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-black shadow-lg"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-40 h-[520px] w-[380px] rounded-2xl border border-border bg-card p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="font-display text-lg font-semibold">Campus Assistant</p>
              <p className="text-xs text-green-400">Online</p>
            </div>
          </div>

          <div className="mb-2 flex flex-wrap gap-2">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-border bg-muted px-3 py-1 text-[11px]"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="mb-3 h-[340px] space-y-2 overflow-y-auto rounded-lg border border-border p-2">
            {messages.map((msg, index) => (
              <div
                key={`${msg.sender}-${index}`}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  msg.sender === 'user'
                    ? 'ml-auto rounded-br-sm bg-primary/20 text-primary'
                    : 'rounded-bl-sm bg-secondary text-gray-100'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {loading && <p className="text-xs text-gray-400">Assistant is typing...</p>}
          </div>

          <form onSubmit={onSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none"
            />
            <button
              disabled={!input.trim() || loading}
              className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-black disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
