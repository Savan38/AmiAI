const Fee = require('../models/Fee');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const User = require('../models/User');
const Payroll = require('../models/Payroll');
const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const { logAudit } = require('../utils/audit');
const { createNotification } = require('./notificationService');

const resolveUserId = (actor) => actor.id || actor._id;

const computeNetSalary = ({ baseSalary, bonuses = [], deductions = [] }) => {
  const bonusTotal = bonuses.reduce((sum, amount) => sum + Number(amount || 0), 0);
  const deductionTotal = deductions.reduce((sum, amount) => sum + Number(amount || 0), 0);
  return Math.max(Number(baseSalary || 0) + bonusTotal - deductionTotal, 0);
};

const getStudentByUserId = async (userId) => {
  const student = await Student.findOne({ userId });
  if (!student) throw new ApiError(404, 'Student profile not found');
  return student;
};

const getFacultyByUserId = async (userId) => {
  const faculty = await Faculty.findOne({ userId });
  if (!faculty) throw new ApiError(404, 'Faculty profile not found');
  return faculty;
};

const getStudentFees = async ({ actor }) => {
  const student = await getStudentByUserId(resolveUserId(actor));
  return Fee.find({ studentId: student._id }).sort({ dueDate: -1 });
};

const getStudentFeeById = async ({ actor, feeId }) => {
  const student = await getStudentByUserId(resolveUserId(actor));
  const fee = await Fee.findOne({ _id: feeId, studentId: student._id });
  if (!fee) throw new ApiError(404, 'Fee record not found');
  return fee;
};

const payMyFee = async ({ actor, feeId, amount }) => {
  if (!feeId || amount === undefined) {
    throw new ApiError(400, 'feeId and amount are required');
  }

  const student = await getStudentByUserId(resolveUserId(actor));
  const fee = await Fee.findOne({ _id: feeId, studentId: student._id });
  if (!fee) throw new ApiError(404, 'Fee record not found');

  fee.paid = Number(fee.paid || 0) + Number(amount);
  fee.due = Math.max(Number(fee.total || fee.amount || 0) - fee.paid, 0);
  fee.status = fee.due === 0 ? 'paid' : fee.dueDate < new Date() ? 'overdue' : 'pending';
  if (fee.status === 'paid') fee.paidAt = new Date();
  await fee.save();

  await Transaction.create({
    userId: student.userId,
    role: 'student',
    type: 'fee',
    amount: Number(amount),
    status: fee.status === 'paid' ? 'paid' : 'pending',
    date: new Date(),
    referenceId: fee._id
  });

  await logAudit({
    userId: resolveUserId(actor),
    role: actor.role,
    action: 'student_pay_fee',
    module: 'finance',
    metadata: { feeId: String(fee._id), amount: Number(amount) }
  });

  return fee;
};

const getMyPayroll = async ({ actor }) => {
  const faculty = await getFacultyByUserId(resolveUserId(actor));
  return Payroll.find({ facultyId: faculty._id }).sort({ createdAt: -1 });
};

const createPayroll = async ({ actor, payload, app }) => {
  const { facultyId, month, baseSalary, bonuses = [], deductions = [], status = 'pending' } = payload;
  if (!facultyId || !month || baseSalary === undefined) {
    throw new ApiError(400, 'facultyId, month and baseSalary are required');
  }

  const netSalary = computeNetSalary({ baseSalary, bonuses, deductions });

  const payroll = await Payroll.findOneAndUpdate(
    { facultyId, month },
    {
      $set: {
        baseSalary: Number(baseSalary),
        bonuses,
        deductions,
        netSalary,
        status,
        paidAt: status === 'paid' ? new Date() : null
      }
    },
    { upsert: true, new: true }
  );

  const faculty = await Faculty.findById(facultyId).select('userId');
  if (faculty?.userId) {
    if (status === 'paid') {
      await createNotification(app, faculty.userId, `Salary credited for ${month}. Amount: ₹${netSalary}.`, {
        title: 'Salary Credited',
        type: 'system'
      });

      await Transaction.create({
        userId: faculty.userId,
        role: 'faculty',
        type: 'salary',
        amount: netSalary,
        status: 'paid',
        date: new Date(),
        referenceId: payroll._id
      });
    } else {
      await Transaction.create({
        userId: faculty.userId,
        role: 'faculty',
        type: 'salary',
        amount: netSalary,
        status: 'pending',
        date: new Date(),
        referenceId: payroll._id
      });
    }
  }

  await logAudit({
    userId: resolveUserId(actor),
    role: actor.role,
    action: 'admin_create_payroll',
    module: 'finance',
    metadata: { payrollId: String(payroll._id), month, status }
  });

  return payroll;
};

const getAdminFees = async (filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  return Fee.find(query).sort({ dueDate: -1 });
};

const createAdminFee = async ({ actor, payload, app }) => {
  const { studentId, feeType, amount, dueDate, semester = 'NA' } = payload;
  if (!studentId || !feeType || amount === undefined || !dueDate) {
    throw new ApiError(400, 'studentId, feeType, amount and dueDate are required');
  }

  const dueDateValue = new Date(dueDate);
  const status = dueDateValue < new Date() ? 'overdue' : 'pending';

  const fee = await Fee.create({
    studentId,
    feeType,
    semester,
    amount: Number(amount),
    total: Number(amount),
    paid: 0,
    due: Number(amount),
    dueDate: dueDateValue,
    status
  });

  const student = await Student.findById(studentId).select('userId');
  if (student?.userId) {
    const message = status === 'overdue'
      ? `Fee overdue: ${feeType} of ₹${amount}.`
      : `New fee generated: ${feeType} of ₹${amount}.`;

    await createNotification(app, student.userId, message, {
      title: status === 'overdue' ? 'Fee Overdue' : 'Fee Generated',
      type: 'fee'
    });

    await Transaction.create({
      userId: student.userId,
      role: 'student',
      type: 'fee',
      amount: Number(amount),
      status,
      date: new Date(),
      referenceId: fee._id
    });
  }

  await logAudit({
    userId: resolveUserId(actor),
    role: actor.role,
    action: 'admin_create_fee',
    module: 'finance',
    metadata: { feeId: String(fee._id), feeType, amount: Number(amount), status }
  });

  return fee;
};

const markAdminFeePaid = async ({ actor, feeId }) => {
  const fee = await Fee.findById(feeId);
  if (!fee) throw new ApiError(404, 'Fee not found');

  fee.status = 'paid';
  fee.paid = Number(fee.total || fee.amount || 0);
  fee.due = 0;
  fee.paidAt = new Date();
  await fee.save();

  const student = await Student.findById(fee.studentId).select('userId');
  if (student?.userId) {
    await Transaction.create({
      userId: student.userId,
      role: 'student',
      type: 'fee',
      amount: Number(fee.amount || fee.total || 0),
      status: 'paid',
      date: new Date(),
      referenceId: fee._id
    });
  }

  await logAudit({
    userId: resolveUserId(actor),
    role: actor.role,
    action: 'admin_mark_fee_paid',
    module: 'finance',
    metadata: { feeId: String(fee._id) }
  });

  return fee;
};

const applyLateFine = async ({ actor, feeId, fineAmount }) => {
  if (fineAmount === undefined || Number(fineAmount) <= 0) {
    throw new ApiError(400, 'fineAmount must be greater than 0');
  }

  const fee = await Fee.findById(feeId);
  if (!fee) throw new ApiError(404, 'Fee not found');

  fee.amount = Number(fee.amount || 0) + Number(fineAmount);
  fee.total = Number(fee.total || 0) + Number(fineAmount);
  fee.due = Math.max(Number(fee.due || 0) + Number(fineAmount), 0);
  fee.status = fee.status === 'paid' ? 'pending' : 'overdue';
  await fee.save();

  const student = await Student.findById(fee.studentId).select('userId');
  if (student?.userId) {
    await createNotification(null, student.userId, `Late fine of ₹${Number(fineAmount)} applied to ${fee.feeType}.`, {
      title: 'Late Fine Applied',
      type: 'fee'
    });

    await Transaction.create({
      userId: student.userId,
      role: 'student',
      type: 'fee',
      amount: Number(fineAmount),
      status: 'pending',
      date: new Date(),
      referenceId: fee._id
    });
  }

  await logAudit({
    userId: resolveUserId(actor),
    role: actor.role,
    action: 'admin_apply_late_fine',
    module: 'finance',
    metadata: { feeId: String(fee._id), fineAmount: Number(fineAmount) }
  });

  return fee;
};

const getAdminOverview = async () => {
  const [paidAgg, pendingAgg, monthlyRevenueAgg, overdueCount, totalFees] = await Promise.all([
    Fee.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Fee.aggregate([{ $match: { status: { $in: ['pending', 'overdue'] } } }, { $group: { _id: null, total: { $sum: '$due' } } }]),
    Transaction.aggregate([
      { $match: { type: 'fee', status: 'paid' } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 1 }
    ]),
    Fee.countDocuments({ status: 'overdue' }),
    Fee.countDocuments({})
  ]);

  const totalPaid = paidAgg[0]?.total || 0;
  const totalPending = pendingAgg[0]?.total || 0;
  const monthlyRevenue = monthlyRevenueAgg[0]?.total || 0;
  const paidCount = await Fee.countDocuments({ status: 'paid' });

  return {
    totalFeesCollected: totalPaid,
    totalPendingFees: totalPending,
    monthlyRevenue,
    defaultersCount: overdueCount,
    paidVsUnpaid: {
      paidPercentage: totalFees ? Math.round((paidCount / totalFees) * 100) : 0,
      unpaidPercentage: totalFees ? Math.round(((totalFees - paidCount) / totalFees) * 100) : 0
    }
  };
};

const getAdminTransactions = async (filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.type) query.type = filters.type;

  if (filters.from || filters.to) {
    query.date = {};
    if (filters.from) query.date.$gte = new Date(filters.from);
    if (filters.to) query.date.$lte = new Date(filters.to);
  }

  return Transaction.find(query).sort({ date: -1 }).limit(500);
};

const getRevenueAnalytics = async ({ app }) => {
  const monthly = await Transaction.aggregate([
    { $match: { type: 'fee', status: 'paid' } },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' } },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const yearly = await Transaction.aggregate([
    { $match: { type: 'fee', status: 'paid' } },
    {
      $group: {
        _id: { year: { $year: '$date' } },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1 } }
  ]);

  if (monthly.length >= 2) {
    const current = monthly[monthly.length - 1].total;
    const previous = monthly[monthly.length - 2].total;
    if (current < previous) {
      const admins = await User.find({ role: 'admin' }).select('_id');
      await Promise.all(admins.map((admin) => createNotification(app, admin._id, 'Revenue drop detected this month.', {
        title: 'Revenue Drop Alert',
        type: 'system'
      })));
    }
  }

  return {
    monthly: monthly.map((item) => ({ year: item._id.year, month: item._id.month, total: item.total })),
    yearly: yearly.map((item) => ({ year: item._id.year, total: item.total }))
  };
};

const getDepartmentRevenue = async () => {
  const departmentData = await Fee.aggregate([
    {
      $lookup: {
        from: 'students',
        localField: 'studentId',
        foreignField: '_id',
        as: 'student'
      }
    },
    { $unwind: '$student' },
    {
      $lookup: {
        from: 'users',
        localField: 'student.userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: { $ifNull: ['$user.department', 'Unknown'] },
        total: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
        overdue: { $sum: { $cond: [{ $eq: ['$status', 'overdue'] }, '$due', 0] } }
      }
    },
    { $sort: { total: -1 } }
  ]);

  return departmentData.map((item) => ({
    department: item._id,
    revenue: item.total,
    overdue: item.overdue
  }));
};

const getKpis = async () => {
  const [paidAgg, totalAgg, delaysAgg] = await Promise.all([
    Fee.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, amount: { $sum: '$amount' } } }]),
    Fee.aggregate([{ $group: { _id: null, amount: { $sum: '$amount' } } }]),
    Fee.aggregate([
      { $match: { status: 'paid', paidAt: { $ne: null }, dueDate: { $ne: null } } },
      {
        $project: {
          delayDays: {
            $divide: [{ $subtract: ['$paidAt', '$dueDate'] }, 1000 * 60 * 60 * 24]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgDelay: { $avg: '$delayDays' }
        }
      }
    ])
  ]);

  const paid = paidAgg[0]?.amount || 0;
  const total = totalAgg[0]?.amount || 0;
  const collectionEfficiency = total ? Math.round((paid / total) * 100) : 0;
  const avgPaymentDelay = Math.max(Math.round(delaysAgg[0]?.avgDelay || 0), 0);

  const target = Number(process.env.MONTHLY_REVENUE_TARGET || 2000000);
  const currentMonthRevenueAgg = await Transaction.aggregate([
    {
      $match: {
        type: 'fee',
        status: 'paid',
        date: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          $lt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
        }
      }
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  const currentRevenue = currentMonthRevenueAgg[0]?.total || 0;

  return {
    collectionEfficiency,
    avgPaymentDelay,
    revenueVsTarget: {
      target,
      current: currentRevenue,
      percentage: target ? Math.round((currentRevenue / target) * 100) : 0
    }
  };
};

module.exports = {
  getStudentFees,
  getStudentFeeById,
  payMyFee,
  getMyPayroll,
  createPayroll,
  getAdminFees,
  createAdminFee,
  markAdminFeePaid,
  applyLateFine,
  getAdminOverview,
  getAdminTransactions,
  getRevenueAnalytics,
  getDepartmentRevenue,
  getKpis
};
