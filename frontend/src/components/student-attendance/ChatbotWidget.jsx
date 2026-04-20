'use client';

import { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

import { chatService } from '@/services/chatService';

export default function AttendanceChatbotWidget() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'assistant', text: 'Hi, I am Campus Assistant. Ask your attendance related questions.' }
  ]);
  const [sending, setSending] = useState(false);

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

  return (
    <>
      <button
        suppressHydrationWarning
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-teal-500 shadow-lg transition-transform hover:scale-105"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="grid h-full w-full place-items-center text-[#04201e]">
          {open ? <X size={22} /> : <MessageCircle size={22} />}
        </span>
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-40 flex h-[500px] w-[360px] flex-col rounded-2xl border border-white/10 bg-[#020617] shadow-[0_18px_45px_-20px_rgba(0,0,0,0.95)]">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-sm font-semibold text-white">Campus Assistant</p>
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
                {item.text}
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-t border-white/10 p-3">
            <input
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
