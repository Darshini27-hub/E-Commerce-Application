const AuditLog = require('../models/AuditLog');

const logAdminAction = async (adminId, action, targetType, targetId, details = '') => {
  try {
    await AuditLog.create({admin: adminId, action, targetType, targetId, details});
  } catch (error) {
    console.log('Audit log failed: ' + error.message);
  }
};

module.exports = logAdminAction;
