const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login', 'logout', 'transfer', 'update_profile', 'change_password',
      'add_beneficiary', 'delete_beneficiary', 'enable_2fa', 'disable_2fa',
      'admin_action', 'withdrawal', 'deposit', 'failed_login'
    ]
  },
  resource: {
    type: String,
    required: true
  },
  resourceId: String,
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  ipAddress: String,
  userAgent: String,
  location: {
    country: String,
    city: String
  },
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success'
  },
  errorMessage: String,
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

// Indexes for efficient querying
AuditLogSchema.index({ userId: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: 1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);