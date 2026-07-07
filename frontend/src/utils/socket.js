import { io } from 'socket.io-client';

export const createSocketClient = (token) => {
  const endpoint = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

  return io(endpoint, {
    withCredentials: true,
    auth: token ? { token } : undefined
  });
};
