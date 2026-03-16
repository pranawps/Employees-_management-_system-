const Employee = require('../models/Employee');
const SalaryHistory = require('../models/SalaryHistory');

const toMonthString = (inputMonth) => {
  if (inputMonth) {
    return inputMonth;
  }
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getCurrentPayroll = async (_req, res) => {
  const employees = await Employee.find().populate('department').sort({ createdAt: -1 });
  const payroll = employees.map((employee) => ({
    ...employee.toObject(),
    netPay: employee.baseSalary + employee.allowances - employee.deductions,
  }));
  return res.json(payroll);
};

const generateSalaryHistory = async (req, res) => {
  const month = toMonthString(req.body.month);
  const employees = await Employee.find();

  const operations = employees.map((employee) => {
    const baseSalary = employee.baseSalary;
    const allowances = employee.allowances;
    const deductions = employee.deductions;
    const netPay = baseSalary + allowances - deductions;

    return {
      updateOne: {
        filter: { employee: employee._id, month },
        update: {
          employee: employee._id,
          month,
          baseSalary,
          allowances,
          deductions,
          netPay,
        },
        upsert: true,
      },
    };
  });

  if (operations.length > 0) {
    await SalaryHistory.bulkWrite(operations);
  }

  const generated = await SalaryHistory.find({ month }).populate({
    path: 'employee',
    populate: { path: 'department' },
  });

  return res.json({ month, records: generated });
};

const getSalaryHistory = async (req, res) => {
  const { month, employeeId } = req.query;
  const query = {};
  if (month) query.month = month;
  if (employeeId) query.employee = employeeId;

  const records = await SalaryHistory.find(query)
    .populate({ path: 'employee', populate: { path: 'department' } })
    .sort({ month: -1, createdAt: -1 });

  return res.json(records);
};

module.exports = { getCurrentPayroll, generateSalaryHistory, getSalaryHistory };
