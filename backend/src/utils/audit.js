const AuditLog = require('../models/AuditLog');

const logAudit = async ({ userId, role, action, module, metadata = {} }) => {
  try {
    await AuditLog.create({ userId, role, action, module, metadata });
  } catch {
    // Keep API actions resilient even if audit write fails.
  }
};

module.exports = {
  logAudit
};
