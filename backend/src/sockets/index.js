const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/tokens');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

let ioInstance = null;

const extractToken = (socket) => {
  const authToken = socket.handshake?.auth?.token;
  if (authToken) return String(authToken).trim();

  const authHeader = socket.handshake?.headers?.authorization || '';
  if (String(authHeader).startsWith('Bearer ')) {
    return String(authHeader).slice(7).trim();
  }

  return null;
};

const initSocket = (httpServer, corsOrigin) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true
    }
  });

  ioInstance.use((socket, next) => {
    try {
      const token = extractToken(socket);
      if (!token) return next(new Error('Unauthorized socket: token missing'));

      const decoded = verifyAccessToken(token);
      const userId = decoded.id || decoded.sub;
      const role = normalizeRole(decoded.normalizedRole || decoded.role);

      if (!userId || !role || !isAllowedRole(role)) {
        return next(new Error('Unauthorized socket: invalid token payload'));
      }

      socket.data.user = {
        id: String(userId),
        role
      };
      return next();
    } catch {
      return next(new Error('Unauthorized socket: invalid token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userId = socket.data?.user?.id;
    const role = socket.data?.user?.role;

    if (userId) socket.join(`user:${userId}`);
    if (role) socket.join(`role:${role}`);

    socket.emit('notification', {
      type: 'SYSTEM',
      role: String(role || '').toUpperCase(),
      title: 'Realtime Connected',
      message: 'Live notifications are active for your account.',
      timestamp: new Date()
    });

    socket.on('join:user', (userId) => {
      if (!userId || String(userId) !== String(socket.data?.user?.id)) return;
      socket.join(`user:${String(userId)}`);
    });

    // Backward-compatible alias used by some clients.
    socket.on('joinRoom', (roomUserId) => {
      if (!roomUserId || String(roomUserId) !== String(socket.data?.user?.id)) return;
      socket.join(`user:${String(roomUserId)}`);
    });

    socket.on('join:role', (role) => {
      const normalizedRole = normalizeRole(role);
      if (!normalizedRole || normalizedRole !== socket.data?.user?.role) return;
      socket.join(`role:${normalizedRole}`);
    });

    socket.on('joinRole', (role) => {
      const normalizedRole = normalizeRole(role);
      if (!normalizedRole || normalizedRole !== socket.data?.user?.role) return;
      socket.join(`role:${normalizedRole}`);
    });

    socket.on('disconnect', () => {});
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket not initialized');
  }
  return ioInstance;
};

module.exports = { initSocket, getIO };
