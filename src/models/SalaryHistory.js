const mongoose = require('mongoose');

const salaryHistorySchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    month: { type: String, required: true },
    baseSalary: { type: Number, required: true },
    allowances: { type: Number, required: true },
    deductions: { type: Number, required: true },
    netPay: { type: Number, required: true },
  },
  { timestamps: true }
);

salaryHistorySchema.index({ employee: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('SalaryHistory', salaryHistorySchema);
