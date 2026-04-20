const User = require('../models/User');
const Role = require('../models/Role');

const resolveUserId = (req) => req.user?.id || req.user?._id;
const defaultPermissionsByRole = {
  student: ['courses.read', 'attendance.read', 'results.read', 'fees.read'],
  faculty: ['courses.read', 'courses.write', 'attendance.write', 'results.write'],
  admin: ['courses.read', 'courses.write', 'attendance.write', 'results.write', 'fees.write', 'notifications.write'],
  superadmin: ['*']
};

const roleMiddleware = (...requiredPermissions) => async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (requiredPermissions.length === 0) {
      return next();
    }

    if (req.user.role === 'superadmin') {
      return next();
    }

    const userId = resolveUserId(req);
    const user = await User.findById(userId).select('role permissions');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid user' });
    }

    let effectivePermissions = Array.isArray(user.permissions) ? user.permissions : [];
    if (effectivePermissions.length === 0) {
      const role = await Role.findOne({ $or: [{ name: user.role }, { roleName: user.role }] }).select('permissions');
      effectivePermissions = role?.permissions || [];
    }

    if (effectivePermissions.length === 0) {
      effectivePermissions = defaultPermissionsByRole[user.role] || [];
    }

    const hasAll = effectivePermissions.includes('*') || requiredPermissions.every((permission) => effectivePermissions.includes(permission));
    if (!hasAll) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }

    return next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Role validation failed' });
  }
};

module.exports = {
  roleMiddleware
};
