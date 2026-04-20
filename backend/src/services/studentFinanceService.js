const StudentDashboardRepository = require('../repositories/StudentDashboardRepository');
const ApiError = require('../utils/ApiError');

const repository = new StudentDashboardRepository();

const summarizeFees = (fees) => {
  const totalFees = fees.reduce((sum, fee) => sum + Number(fee.amount || fee.total || 0), 0);
  const totalPaid = fees
    .filter((fee) => fee.status === 'paid')
    .reduce((sum, fee) => sum + Number(fee.amount || fee.total || 0), 0);
  const totalDue = fees
    .filter((fee) => fee.status !== 'paid')
    .reduce((sum, fee) => sum + Number(fee.due !== undefined ? fee.due : fee.amount || fee.total || 0), 0);

  return { totalFees, totalPaid, totalDue };
};

const getStudentFees = async (user) => {
  const userId = user._id || user.id;
  const student = await repository.findStudentByUserId(userId);
  const fees = await repository.listFees(student?._id, userId);
  const summary = summarizeFees(fees);

  return { fees, summary };
};

module.exports = {
  getStudentFees,
  summarizeFees
};
