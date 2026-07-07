import toast from 'react-hot-toast';

import { normalizeRole } from '@/utils/rbac';

const TOAST_DURATION_MS = 10000;

const formatTime = (value) => {
  const parsed = new Date(value || Date.now());
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toLocaleString();
  }
  return parsed.toLocaleString();
};

const showNotificationToast = (data, badgeColor) => {
  toast.custom(
    (t) => (
      <div
        className={`w-[350px] cursor-pointer rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl transition-all duration-300 ${
          t.visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
        }`}
        onClick={() => toast.dismiss(t.id)}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">{data.title || 'Notification'}</p>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeColor}`}>
            {String(data.type || 'SYSTEM').toUpperCase()}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600">{data.message || ''}</p>
        <p className="mt-2 text-xs text-slate-400">{formatTime(data.timestamp || data.time)}</p>
      </div>
    ),
    {
      duration: TOAST_DURATION_MS
    }
  );
};

export const handleNotification = (data, currentUserRole) => {
  const type = String(data?.type || 'SYSTEM').toUpperCase();
  const role = normalizeRole(data?.role);
  const userRole = normalizeRole(currentUserRole);

  if (role && userRole && role !== userRole) {
    return false;
  }

  switch (type) {
    case 'ATTENDANCE':
      showNotificationToast(data, 'bg-emerald-100 text-emerald-700');
      break;
    case 'TIMETABLE':
      showNotificationToast(data, 'bg-cyan-100 text-cyan-700');
      break;
    case 'EXAM':
      showNotificationToast(data, 'bg-rose-100 text-rose-700');
      break;
    case 'ASSIGNMENT':
      showNotificationToast(data, 'bg-indigo-100 text-indigo-700');
      break;
    case 'FEES':
      showNotificationToast(data, 'bg-amber-100 text-amber-700');
      break;
    case 'COURSE':
      showNotificationToast(data, 'bg-sky-100 text-sky-700');
      break;
    case 'SYSTEM':
    default:
      showNotificationToast(data, 'bg-slate-100 text-slate-700');
      break;
  }

  return true;
};
