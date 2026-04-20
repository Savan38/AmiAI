const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true, index: true },
    month: { type: String, required: true, index: true },
    baseSalary: { type: Number, required: true, min: 0 },
    bonuses: [{ type: Number, min: 0 }],
    deductions: [{ type: Number, min: 0 }],
    netSalary: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['paid', 'pending'], default: 'pending', index: true },
    paidAt: { type: Date }
  },
  { timestamps: true }
);

payrollSchema.index({ facultyId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);
