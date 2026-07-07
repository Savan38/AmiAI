'use client';

import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';

import { chatService } from '@/services/chatService';
import AIChatbotButton from '@/components/AIChatbotButton';
import ChatbotMessage from '@/components/ChatbotMessage';
import { BOT_NAME, WELCOME_MESSAGE } from '@/utils/chatbotConstants';

export default function AttendanceChatbotWidget() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'assistant', text: WELCOME_MESSAGE }
  ]);
  const [sending, setSending] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    setMessage('');
    setSending(true);

    try {
      const response = await chatService.sendMessage(trimmed);
      setMessages((prev) => [...prev, { sender: 'assistant', text: response }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'assistant', text: 'Unable to respond right now. Please retry.' }]);
    } finally {
      setSending(false);
    }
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
        // fall through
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
      setMessage('Schedule ');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  return (
    <>
      <AIChatbotButton onClick={() => setOpen((v) => !v)} isOpen={open} />

      {open && (
        <div className="fixed bottom-24 right-6 z-40 flex h-[500px] w-[360px] flex-col rounded-2xl border border-white/10 bg-[#020617] shadow-[0_18px_45px_-20px_rgba(0,0,0,0.95)]">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-sm font-semibold text-white">{BOT_NAME}</p>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
            {messages.map((item, index) => (
              <div
                key={`${item.sender}-${index}`}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  item.sender === 'user'
                    ? 'ml-auto bg-teal-500/20 text-teal-300'
                    : 'bg-[#0f172a] text-gray-200'
                }`}
              >
                <ChatbotMessage content={item.text} onAction={handleReminderAction} />
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-t border-white/10 p-3">
            <input
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
              placeholder="Type your message..."
              className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0f172a] px-3 text-sm text-white outline-none placeholder:text-gray-500"
            />
            <button
              className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500 text-[#04201e] disabled:opacity-50"
              onClick={sendMessage}
              disabled={sending || !message.trim()}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
