const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/tokens');
const User = require('../models/User');
const { normalizeRole, isAllowedRole } = require('../constants/roles');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (process.env.NODE_ENV !== 'production') {
      console.log('[AUTH] authorization header present:', Boolean(authHeader));
    }

    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const token = bearerToken || req.cookies.accessToken;
    if (!token) throw new ApiError(401, 'Authentication required');

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).select('-password -refreshToken');
    if (!user) throw new ApiError(401, 'Invalid token');

    const normalizedRole = normalizeRole(user.role || decoded.normalizedRole || decoded.role);
    if (!normalizedRole || !isAllowedRole(normalizedRole)) {
      throw new ApiError(401, 'Invalid token role');
    }

    req.user = {
      id: String(user._id),
      _id: user._id,
      role: normalizedRole,
      normalizedRole,
      name: user.name,
      email: user.email,
      department: user.department,
      permissions: user.permissions || [],
      isActive: user.isActive
    };

    if (process.env.NODE_ENV !== 'production') {
      console.log('USER:', req.user);
      console.log('ROLE:', req.user?.role);
    }

    return next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
};

module.exports = auth;
