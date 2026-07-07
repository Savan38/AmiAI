'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { createSocketClient } from '@/utils/socket';
import { handleNotification } from '@/utils/notificationToast';
import { useNotification } from '@/context/NotificationContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const client = createSocketClient(token);

    client.emit('joinRoom', user.id);
    client.emit('joinRole', user.role);
    client.emit('join:user', user.id);
    client.emit('join:role', user.role);
    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
    };
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    const onNotification = (data) => {
      // SINGLE notification handler: react-hot-toast popup (center white)
      handleNotification(data, user?.role);

      // Also store in notification center page
      addNotification({
        id: data.id || `notif-${Date.now()}`,
        title: data.title,
        message: data.message,
        type: data.type,
        read: false,
        createdAt: data.timestamp || new Date()
      });
    };

    socket.on('notification', onNotification);

    return () => {
      socket.off('notification', onNotification);
    };
  }, [socket, user?.role, addNotification]);

  const value = useMemo(() => socket, [socket]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
