const User = require('../models/User');

const defaultPermissionsByRole = {
  student: ['courses.read', 'attendance.read', 'results.read', 'fees.read'],
  faculty: ['courses.read', 'courses.write', 'attendance.write', 'exams.write', 'results.write'],
  admin: [
    'users.read',
    'users.write',
    'courses.read',
    'courses.write',
    'attendance.write',
    'exams.write',
    'results.write',
    'notifications.write',
    'fees.write',
    'reports.read',
    'approvals.write',
    'logs.read'
  ],
  superadmin: ['*']
};

const authorizePermission = (permission) => async (req, res, next) => {
  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const user = await User.findById(req.user.id).select('role permissions');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid user' });
    }

    const normalizedRole = String(user.role || '').toLowerCase();
    const explicitPermissions = Array.isArray(user.permissions) ? user.permissions : [];
    const baselinePermissions = defaultPermissionsByRole[normalizedRole] || [];
    const effectivePermissions = [...new Set([...baselinePermissions, ...explicitPermissions])];

    if (process.env.NODE_ENV !== 'production') {
      console.log('[RBAC][authorizePermission]', {
        userId: String(user._id),
        role: normalizedRole,
        requiredPermission: permission,
        effectivePermissionCount: effectivePermissions.length
      });
    }

    if (normalizedRole === 'superadmin' || effectivePermissions.includes('*')) {
      return next();
    }

    if (!effectivePermissions.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions',
        userRole: normalizedRole,
        requiredPermission: permission
      });
    }

    return next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Permission check failed' });
  }
};

module.exports = {
  authorizePermission
};
