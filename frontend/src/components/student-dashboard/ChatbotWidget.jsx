'use client';

import { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

import { chatService } from '@/services/chatService';

export default function ChatbotWidget() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'assistant', text: 'Hi, I am your Campus Assistant. Ask anything related to your academics.' }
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
      setMessages((prev) => [...prev, { sender: 'assistant', text: 'Unable to connect right now. Please retry.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        suppressHydrationWarning
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-[#052321] shadow-[0_0_28px_-5px_rgba(30,203,186,0.45)] transition-transform hover:scale-105"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-40 flex h-[500px] w-[360px] flex-col rounded-lg border border-border bg-card shadow-[0_24px_60px_-18px_rgba(0,0,0,0.8)]">
          <div className="border-b border-border px-4 py-3">
            <p className="font-display text-base font-semibold text-foreground">Campus Assistant</p>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
            {messages.map((item, index) => (
              <div
                key={`${item.sender}-${index}`}
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  item.sender === 'user'
                    ? 'ml-auto bg-primary/20 text-primary'
                    : 'bg-[#111a2d] text-gray-200'
                }`}
              >
                {item.text}
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-t border-border p-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
              placeholder="Type your message..."
              className="h-10 flex-1 rounded-lg border border-border bg-[#10192b] px-3 text-sm text-foreground outline-none"
            />
            <button
              className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-[#052321] disabled:opacity-50"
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
