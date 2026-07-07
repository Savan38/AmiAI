'use client';

import { createContext, useContext, useCallback, useMemo, useState } from 'react';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Add a toast popup (temporary, auto-dismiss)
  const addToast = useCallback((data) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const toast = {
      id,
      ...data,
      createdAt: new Date()
    };

    setToasts((prev) => [...prev, toast]);

    // Auto-dismiss after 10 seconds
    const timer = setTimeout(() => {
      removeToast(id);
    }, 10000);

    return { id, timer };
  }, []);

  // Remove a toast popup
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Add a notification to persistent list
  const addNotification = useCallback((data) => {
    setNotifications((prev) => [data, ...prev]);
    setUnreadCount((prev) => prev + 1);
  }, []);

  // Mark notification as read
  const markAsRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(prev - 1, 0));
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  // Clear all notifications
  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  // Set unread count (for initial load)
  const setInitialUnreadCount = useCallback((count) => {
    setUnreadCount(count);
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      notifications,
      unreadCount,
      addToast,
      removeToast,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearAllNotifications,
      setInitialUnreadCount
    }),
    [toasts, notifications, unreadCount, addToast, removeToast, addNotification, markAsRead, markAllAsRead, clearAllNotifications, setInitialUnreadCount]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};
