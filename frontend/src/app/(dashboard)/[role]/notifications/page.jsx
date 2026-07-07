'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, CheckCircle } from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';
import { notificationService } from '@/services/notificationService';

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

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, markAsRead, clearAllNotifications, markAllAsRead } = useNotification();
  const [loading, setLoading] = useState(true);
  const [localNotifications, setLocalNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  // Load notifications from backend
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setLoading(true);
        const result = await notificationService.getMyNotifications({ limit: 100 });
        const items = result.items || [];
        
        const mapped = items.map((item) => ({
          id: item._id,
          title: item.title,
          message: item.message,
          type: item.type || 'general',
          read: item.read,
          createdAt: new Date(item.createdAt)
        }));

        setLocalNotifications(mapped);
      } catch (error) {
        console.error('Failed to load notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const allNotifications = localNotifications.length > 0 ? localNotifications : notifications;
  const unreadNotifications = allNotifications.filter((n) => !n.read);
  const readNotifications = allNotifications.filter((n) => n.read);

  const displayedNotifications =
    filter === 'all' ? allNotifications : filter === 'unread' ? unreadNotifications : readNotifications;

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markRead(notificationId);
      markAsRead(notificationId);
      setLocalNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleRemove = async (notificationId) => {
    try {
      await notificationService.removeNotification(notificationId);
      setLocalNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to remove notification:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Mark all locally for UI
      markAllAsRead();
      
      // Backend call for each unread
      await Promise.all(
        unreadNotifications.map((n) => notificationService.markRead(n.id))
      );

      setLocalNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await Promise.all(
        allNotifications.map((n) => notificationService.removeNotification(n.id))
      );
      clearAllNotifications();
      setLocalNotifications([]);
    } catch (error) {
      console.error('Failed to clear all:', error);
    }
  };

  const colorClass = (type) => typeColors[type] || typeColors.system;
  const icon = (type) => typeIcons[type] || typeIcons.system;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="grid h-10 w-10 place-items-center rounded-lg border border-border bg-card hover:bg-card/80 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-sm text-gray-400 mt-1">
              {unreadNotifications.length} unread · {allNotifications.length} total
            </p>
          </div>
        </div>

        {allNotifications.length > 0 && (
          <div className="flex gap-2">
            {unreadNotifications.length > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="px-3 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-card/80 transition-colors flex items-center gap-2"
              >
                <CheckCircle size={16} />
                Mark all read
              </button>
            )}
            <button
              onClick={handleClearAll}
              className="px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-100 text-sm font-medium hover:bg-red-500/20 transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2">
        {['all', 'unread', 'read'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg border transition-all capitalize ${
              filter === f
                ? 'border-cyan-400/50 bg-cyan-500/10 text-cyan-100'
                : 'border-border bg-card/50 text-gray-400 hover:bg-card/80'
            }`}
          >
            {f === 'all' && `All (${allNotifications.length})`}
            {f === 'unread' && `Unread (${unreadNotifications.length})`}
            {f === 'read' && `Read (${readNotifications.length})`}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
          <p className="mt-4 text-gray-400">Loading notifications...</p>
        </div>
      ) : displayedNotifications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No notifications yet</p>
          <p className="text-gray-500 text-sm mt-2">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`border rounded-xl p-4 transition-all hover:border-white/20 ${
                notif.read
                  ? 'bg-white/2 border-border/50'
                  : colorClass(notif.type)
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3 flex-1 min-w-0">
                  <span className="text-3xl flex-shrink-0">{icon(notif.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{notif.title}</h3>
                      {!notif.read && (
                        <span className="flex-shrink-0 h-2 w-2 rounded-full bg-cyan-400 mt-1.5" />
                      )}
                    </div>
                    <p className="text-sm opacity-90 mt-1">{notif.message}</p>
                    <p className="text-xs opacity-60 mt-2">
                      {new Date(notif.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  {!notif.read && (
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card/50 text-gray-400 hover:text-cyan-100 hover:border-cyan-400/50 transition-all"
                      title="Mark as read"
                    >
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => handleRemove(notif.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card/50 text-gray-400 hover:text-red-100 hover:border-red-400/50 transition-all"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
