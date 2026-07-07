'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Send } from 'lucide-react';

import { chatbotService } from '@/services/chatbotService';
import { useAuth } from '@/hooks/useAuth';
import AIChatbotButton from '@/components/AIChatbotButton';
import ChatbotMessage from '@/components/ChatbotMessage';
import { BOT_NAME, WELCOME_MESSAGE } from '@/utils/chatbotConstants';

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
    {
      role: 'assistant',
      text: WELCOME_MESSAGE,
      timestamp: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const { user } = useAuth();

  const quick = useMemo(() => (user ? quickByRole[user.role] : quickByRole.student), [user]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const send = async (content) => {
    if (!content.trim()) return;

    const userMessage = {
      role: 'user',
      text: content,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const history = messages
        .slice(-5)
        .map((item) => ({ role: item.role, content: item.text }));

      const payload = await chatbotService.sendMessage({
        message: content,
        role: user?.role,
        userId: user?._id || user?.id,
        history
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: payload.reply || payload.response,
          timestamp: new Date().toISOString()
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I could not fetch live data right now. Please try again shortly.',
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    await send(input);
  };

  const handleReminderAction = async (action, reminderText) => {
    if (!reminderText) return;

    if (action === 'copy') {
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(reminderText);
          return;
        }
      } catch {
        // fall through to manual copy
      }

      const textarea = document.createElement('textarea');
      textarea.value = reminderText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      } finally {
        document.body.removeChild(textarea);
      }
      return;
    }

    if (action === 'email') {
      const subject = encodeURIComponent('Reminder');
      const body = encodeURIComponent(reminderText);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
      return;
    }

    if (action === 'schedule') {
      setInput('Schedule ');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  return (
    <>
      <AIChatbotButton onClick={() => setOpen((v) => !v)} isOpen={open} />

      {open && (
        <div className="fixed bottom-28 right-6 z-40 flex h-[520px] w-[380px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          {/* Header - z-30 */}
          <div className="z-30 flex items-center justify-between border-b border-border px-4 py-3 flex-shrink-0">
            <div>
              <p className="font-display text-lg font-semibold">{BOT_NAME}</p>
              <p className="text-xs text-green-400">Online</p>
            </div>
          </div>

          {/* Quick buttons - z-20 */}
          <div className="z-20 flex flex-wrap gap-2 px-4 py-2 flex-shrink-0 border-b border-border">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-border bg-muted px-3 py-1 text-[11px] hover:bg-muted/80 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages container - z-10 */}
          <div ref={scrollRef} className="z-10 flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}`}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'ml-auto rounded-br-sm bg-primary/20 text-primary'
                    : 'rounded-bl-sm bg-secondary text-gray-100'
                }`}
              >
                <ChatbotMessage content={msg.text} onAction={handleReminderAction} />
                <p className={`mt-1 text-[10px] ${msg.role === 'user' ? 'text-primary/70' : 'text-gray-400'}`}>
                  {formatTimestamp(msg.timestamp)}
                </p>
              </div>
            ))}
            {loading && <p className="text-xs text-gray-400">Assistant is typing...</p>}
          </div>

          {/* Input area - z-20 with reserved space on right */}
          <form onSubmit={onSubmit} className="z-20 flex gap-2 border-t border-border px-4 py-3 flex-shrink-0 bg-card">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary transition-all"
            />
            <button
              disabled={!input.trim() || loading}
              className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-primary text-black disabled:opacity-50 hover:bg-primary/90 transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
