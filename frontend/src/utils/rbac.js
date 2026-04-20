const ROLE_STUDENT = 'student';
const ROLE_FACULTY = 'faculty';
const ROLE_ADMIN = 'admin';
const ROLE_SUPERADMIN = 'superadmin';

export const ROLES = [ROLE_STUDENT, ROLE_FACULTY, ROLE_ADMIN, ROLE_SUPERADMIN];

export const normalizeRole = (value) => {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw) return '';

  const compact = raw.replace(/[\s_-]+/g, '');
  if (compact === ROLE_STUDENT) return ROLE_STUDENT;
  if (compact === ROLE_FACULTY) return ROLE_FACULTY;
  if (compact === ROLE_ADMIN) return ROLE_ADMIN;
  if (compact === ROLE_SUPERADMIN) return ROLE_SUPERADMIN;
  return compact;
};

export const isRoleAllowed = (value) => ROLES.includes(normalizeRole(value));

export const isAdminLikeRole = (value) => {
  const role = normalizeRole(value);
  return role === ROLE_ADMIN || role === ROLE_SUPERADMIN;
};

export const getRoleFromAccessToken = (token) => {
  if (!token) return '';

  try {
    const parts = String(token).split('.');
    if (parts.length < 2) return '';

    const payload = JSON.parse(atob(parts[1]));
    return normalizeRole(payload.normalizedRole || payload.role);
  } catch {
    return '';
  }
};