/**
 * Simple payroll calculation. All inputs are numbers; this is a pure
 * function so it's easy to unit test independent of the DB layer.
 */
function calculateNetSalary({
  basicPay = 0,
  allowances = 0,
  bonus = 0,
  overtimePay = 0,
  tax = 0,
  leaveDeduction = 0,
  lateDeduction = 0,
  other = 0,
}) {
  const gross = basicPay + allowances + bonus + overtimePay;
  const totalDeductions = tax + leaveDeduction + lateDeduction + other;
  const netSalary = Math.max(0, gross - totalDeductions);

  return {
    gross: Number(gross.toFixed(2)),
    totalDeductions: Number(totalDeductions.toFixed(2)),
    netSalary: Number(netSalary.toFixed(2)),
  };
}

/**
 * Derives late/leave deductions from attendance records for the month.
 * perDaySalary is basicPay / totalWorkingDaysInMonth.
 */
function calculateAttendanceDeductions({ perDaySalary, unpaidLeaveDays = 0, lateDaysBeyondAllowance = 0 }) {
  const leaveDeduction = Number((perDaySalary * unpaidLeaveDays).toFixed(2));
  // Simple rule: each late day beyond the allowance costs half a day's pay.
  const lateDeduction = Number((perDaySalary * 0.5 * lateDaysBeyondAllowance).toFixed(2));
  return { leaveDeduction, lateDeduction };
}

module.exports = { calculateNetSalary, calculateAttendanceDeductions };
