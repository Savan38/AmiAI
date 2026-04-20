const { verifyAccessToken } = require('../utils/tokens');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const decoded = verifyAccessToken(token);
    const normalizedRole = normalizeRole(decoded.normalizedRole || decoded.role);

    if (!normalizedRole || !isAllowedRole(normalizedRole)) {
      return res.status(401).json({ success: false, message: 'Invalid token payload: role missing' });
    }

    if (process.env.NODE_ENV !== 'production') {
      console.log('[RBAC][verifyToken] decoded:', {
        id: decoded.id || decoded.sub,
        role: decoded.role,
        normalizedRole
      });
    }

    req.user = {
      id: decoded.id || decoded.sub,
      role: normalizedRole,
      normalizedRole
    };

    if (process.env.NODE_ENV !== 'production') {
      console.log('USER:', req.user);
      console.log('ROLE:', req.user?.role);
    }

    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const list = roles.length === 1 && Array.isArray(roles[0]) ? roles[0] : roles;
  const normalizedAllowed = list.map((role) => normalizeRole(role));
  const userRole = normalizeRole(req.user.normalizedRole || req.user.role);

  if (process.env.NODE_ENV !== 'production') {
    console.log('[RBAC][authorizeRoles] userRole:', userRole, 'allowedRoles:', normalizedAllowed);
  }

  if (!normalizedAllowed.includes(userRole)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Access denied',
      userRole,
      allowedRoles: normalizedAllowed
    });
  }

  return next();
};

module.exports = {
  verifyToken,
  authorizeRoles
};
