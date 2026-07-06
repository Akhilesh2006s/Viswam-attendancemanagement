const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    basicPay: { type: Number, required: true, default: 0 },
    allowances: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    overtimePay: { type: Number, default: 0 },
    deductions: {
      tax: { type: Number, default: 0 },
      leaveDeduction: { type: Number, default: 0 },
      lateDeduction: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    netSalary: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'generated', 'paid'],
      default: 'draft',
    },
    payslipPath: String,
    generatedAt: Date,
  },
  { timestamps: true }
);

payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);
