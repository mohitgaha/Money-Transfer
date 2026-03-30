const mongoose = require('mongoose');

const BeneficiarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  beneficiaryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  nickname: {
    type: String,
    maxlength: 50
  },
  notes: {
    type: String,
    maxlength: 200
  },
  frequency: {
    type: Number,
    default: 0
  },
  lastTransferred: Date,
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Ensure unique combination of user and beneficiary
BeneficiarySchema.index({ userId: 1, beneficiaryId: 1 }, { unique: true });

module.exports = mongoose.model('Beneficiary', BeneficiarySchema);