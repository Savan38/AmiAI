const ApiError = require('../utils/ApiError');
const { normalizeRole } = require('../constants/roles');

const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, 'Authentication required'));

  const list = roles.length === 1 && Array.isArray(roles[0]) ? roles[0] : roles;
  const allowed = list.map((role) => normalizeRole(role));
  const userRole = normalizeRole(req.user.role || req.user.normalizedRole);

  if (!allowed.includes(userRole)) {
    return next(new ApiError(403, 'Insufficient permissions'));
  }

  return next();
};

module.exports = allowRoles;
