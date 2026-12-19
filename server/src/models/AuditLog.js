const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    admin: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    action: String,
    targetType: String,
    targetId: String,
    details: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
