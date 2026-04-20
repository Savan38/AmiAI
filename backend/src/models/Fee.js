const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    total: { type: Number, min: 0 },
    paid: { type: Number, min: 0, default: 0 },
    due: { type: Number, min: 0 },
    feeType: { type: String, required: true },
    semester: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    paidAt: { type: Date },
    status: { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending', index: true }
  },
  { timestamps: true }
);

feeSchema.pre('validate', function syncFeeTotals(next) {
  if (this.total === undefined || this.total === null) {
    this.total = this.amount;
  }

  if (this.due === undefined || this.due === null) {
    this.due = Math.max((this.total || 0) - (this.paid || 0), 0);
  }

  if (this.status === 'paid') {
    this.paid = this.total;
    this.due = 0;
  }

  next();
});

module.exports = mongoose.model('Fee', feeSchema);
