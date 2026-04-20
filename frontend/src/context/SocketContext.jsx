'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';

import { useAuth } from '@/hooks/useAuth';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return;

    const endpoint = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const client = io(endpoint, {
      withCredentials: true,
      auth: { token }
    });

    client.emit('join:user', user.id);
    client.emit('join:role', user.role);
    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
    };
  }, [user]);

  const value = useMemo(() => socket, [socket]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
