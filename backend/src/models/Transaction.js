const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['student', 'faculty', 'admin', 'superadmin'], required: true, index: true },
    type: { type: String, enum: ['fee', 'salary', 'refund'], required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['paid', 'pending', 'failed', 'refunded'], required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
