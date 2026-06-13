/**
 * Calculates loan monthly payments, total interest, and amortization schedule.
 * 
 * @param {number} price - Vehicle price
 * @param {number} downPayment - Down payment amount
 * @param {number} apr - Annual percentage rate (e.g. 5.9 for 5.9%)
 * @param {number} termMonths - Loan term in months (e.g. 60)
 * @param {number} salesTaxPercent - Sales tax percentage (e.g. 7.5 for 7.5%)
 */
const calculateLoan = (price, downPayment, apr, termMonths, salesTaxPercent = 7.0) => {
  const taxAmount = price * (salesTaxPercent / 100);
  const totalPurchasePrice = price + taxAmount;
  const principal = Math.max(0, totalPurchasePrice - downPayment);
  
  const monthlyRate = apr / 12 / 100;
  let monthlyPayment = 0;
  
  if (monthlyRate === 0) {
    monthlyPayment = principal / termMonths;
  } else {
    monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);
  }
  
  monthlyPayment = Math.round(monthlyPayment * 100) / 100;
  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = Math.max(0, totalPayments - principal);
  
  // Generate a monthly amortization schedule
  const schedule = [];
  let balance = principal;
  
  for (let month = 1; month <= termMonths; month++) {
    const interestPayment = Math.round(balance * monthlyRate * 100) / 100;
    const principalPayment = Math.min(balance, Math.round((monthlyPayment - interestPayment) * 100) / 100);
    balance = Math.max(0, Math.round((balance - principalPayment) * 100) / 100);
    
    schedule.push({
      month,
      payment: monthlyPayment,
      principalPaid: principalPayment,
      interestPaid: interestPayment,
      remainingBalance: balance
    });
    
    if (balance <= 0) break;
  }
  
  return {
    price,
    taxAmount: Math.round(taxAmount * 100) / 100,
    totalPurchasePrice: Math.round(totalPurchasePrice * 100) / 100,
    principal: Math.round(principal * 100) / 100,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalCost: Math.round((downPayment + totalPayments) * 100) / 100,
    schedule: schedule.slice(0, 12) // Return first 12 months for brevity in API response (or full)
  };
};

/**
 * Calculates lease details.
 * 
 * @param {number} price - Vehicle price
 * @param {number} downPayment - Down payment/cap reduction
 * @param {number} apr - Lease annual rate equivalent
 * @param {number} termMonths - Lease term (e.g. 36)
 * @param {number} residualPercent - Estimated residual value percentage (e.g. 55%)
 */
const calculateLease = (price, downPayment, apr, termMonths, residualPercent = 55) => {
  const capCost = Math.max(0, price - downPayment);
  const residualValue = price * (residualPercent / 100);
  
  // Depreciation Fee
  const depreciationFee = (capCost - residualValue) / termMonths;
  
  // Money Factor = APR / 2400
  const moneyFactor = apr / 2400;
  
  // Finance Fee = (Cap Cost + Residual Value) * Money Factor
  const financeFee = (capCost + residualValue) * moneyFactor;
  
  const baseMonthlyPayment = depreciationFee + financeFee;
  const salesTaxPercent = 7.0; // standard tax
  const taxAmount = baseMonthlyPayment * (salesTaxPercent / 100);
  const totalMonthlyPayment = baseMonthlyPayment + taxAmount;
  
  return {
    price,
    capCost: Math.round(capCost * 100) / 100,
    residualValue: Math.round(residualValue * 100) / 100,
    depreciationFee: Math.round(depreciationFee * 100) / 100,
    financeFee: Math.round(financeFee * 100) / 100,
    baseMonthlyPayment: Math.round(baseMonthlyPayment * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    monthlyPayment: Math.round(totalMonthlyPayment * 100) / 100,
    totalPayments: Math.round(totalMonthlyPayment * termMonths * 100) / 100
  };
};

module.exports = {
  calculateLoan,
  calculateLease
};
