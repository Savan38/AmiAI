const ROLES = ['student', 'faculty', 'admin', 'superadmin'];

const normalizeRole = (value) => {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw) return '';

  const compact = raw.replace(/[\s_-]+/g, '');
  if (compact === 'student') return 'student';
  if (compact === 'faculty') return 'faculty';
  if (compact === 'admin') return 'admin';
  if (compact === 'superadmin') return 'superadmin';
  return compact;
};

const isAllowedRole = (value) => ROLES.includes(normalizeRole(value));

module.exports = {
  ROLES,
  normalizeRole,
  isAllowedRole
};