'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

const typeColors = {
  exam: 'bg-rose-500/10 border-rose-400/30 text-rose-100',
  assignment: 'bg-indigo-500/10 border-indigo-400/30 text-indigo-100',
  attendance: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-100',
  timetable: 'bg-cyan-500/10 border-cyan-400/30 text-cyan-100',
  course: 'bg-sky-500/10 border-sky-400/30 text-sky-100',
  fee: 'bg-amber-500/10 border-amber-400/30 text-amber-100',
  placement: 'bg-purple-500/10 border-purple-400/30 text-purple-100',
  general: 'bg-slate-500/10 border-slate-400/30 text-slate-100',
  security: 'bg-red-500/10 border-red-400/30 text-red-100',
  system: 'bg-slate-500/10 border-slate-400/30 text-slate-100'
};

const typeIcons = {
  exam: '📝',
  assignment: '📚',
  attendance: '✓',
  timetable: '📅',
  course: '🎓',
  fee: '💳',
  placement: '🎯',
  general: '📢',
  security: '🔒',
  system: '⚙️'
};

function Toast({ toast, onRemove }) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onRemove(toast.id), 300);
    }, 10000);

    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const colorClass = typeColors[toast.type] || typeColors.system;
  const icon = typeIcons[toast.type] || typeIcons.system;

  return (
    <div
      className={`
        backdrop-blur-xl border rounded-xl p-4 w-80 shadow-lg
        transition-all duration-300
        ${colorClass}
        ${isExiting ? 'animate-fadeOut' : 'animate-slideIn'}
      `}
    >
      <div className="flex gap-3 items-start">
        <span className="text-2xl flex-shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-sm">{toast.title || 'Notification'}</p>
            <button
              onClick={() => {
                setIsExiting(true);
                setTimeout(() => onRemove(toast.id), 300);
              }}
              className="flex-shrink-0 text-white/50 hover:text-white/80 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <p className="text-xs opacity-90 mt-1">{toast.message}</p>
          <p className="text-[10px] opacity-60 mt-2">
            {new Date(toast.createdAt).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20 rounded-b-xl overflow-hidden">
        <div
          className="h-full bg-white/40 animate-shrink"
          style={{ animation: 'shrink 10s linear' }}
        />
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useNotification();

  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
}
