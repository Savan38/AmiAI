const Fee = require('../models/Fee');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const { createNotification } = require('./notificationService');

const createFee = async ({ actor, payload, app }) => {
  const { studentId, total, paid = 0, due, feeType = 'tuition', semester = 'NA', dueDate } = payload;
  if (!studentId || total === undefined) {
    throw new ApiError(400, 'studentId and total are required');
  }

  const computedDue = due !== undefined ? Number(due) : Number(total) - Number(paid);
  const fee = await Fee.create({
    studentId,
    total: Number(total),
    paid: Number(paid),
    due: Math.max(computedDue, 0),
    amount: Number(total),
    feeType,
    semester,
    dueDate: dueDate || new Date(),
    status: computedDue <= 0 ? 'paid' : 'pending'
  });

  const student = await Student.findById(studentId).select('userId');
  if (student?.userId && computedDue > 0) {
    await createNotification(app, student.userId, `Fee due updated. Outstanding amount: ${computedDue}.`, {
      title: 'Fee Due',
      type: 'fee'
    });
  }

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'create_fee',
    module: 'fees',
    metadata: { studentId: String(studentId), total: Number(total), due: computedDue }
  });

  return fee;
};

const getMyFees = async ({ actor }) => {
  const student = await Student.findOne({ userId: actor.id });
  if (!student) {
    throw new ApiError(404, 'Student profile not found');
  }

  return Fee.find({ studentId: student._id }).sort({ dueDate: -1 });
};

const payFee = async ({ actor, payload }) => {
  const { feeId, amount } = payload;
  if (!feeId || amount === undefined) {
    throw new ApiError(400, 'feeId and amount are required');
  }

  const fee = await Fee.findById(feeId);
  if (!fee) throw new ApiError(404, 'Fee record not found');

  if (actor.role === 'student') {
    const student = await Student.findOne({ userId: actor.id });
    if (!student || String(student._id) !== String(fee.studentId)) {
      throw new ApiError(403, 'You can only pay your own fees');
    }
  }

  fee.paid = Number(fee.paid || 0) + Number(amount);
  fee.due = Math.max(Number(fee.total || fee.amount || 0) - fee.paid, 0);
  fee.status = fee.due === 0 ? 'paid' : 'pending';
  if (fee.status === 'paid') {
    fee.paidAt = new Date();
  }

  await fee.save();

  await logAudit({
    userId: actor.id,
    role: actor.role,
    action: 'pay_fee',
    module: 'fees',
    metadata: { feeId: String(fee._id), amount: Number(amount), due: fee.due }
  });

  return fee;
};

module.exports = {
  createFee,
  getMyFees,
  payFee
};
