import { useState, useCallback } from 'react';
import apiClient from '../services/apiClient';

export const useValuation = () => {
  const [valuation, setValuation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getVehicleValuation = useCallback(async (vehicleId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/vehicles/${vehicleId}`);
      setValuation(response.data.valuation);
      return response.data.valuation;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Client-side quick loan calculator helper
  const calculateLoanPayments = (price, downPayment, apr, termMonths, taxPercent = 7.0) => {
    const taxAmount = price * (taxPercent / 100);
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
    
    // Generate schedule
    const schedule = [];
    let balance = principal;
    for (let month = 1; month <= termMonths; month++) {
      const interestPaid = Math.round(balance * monthlyRate * 100) / 100;
      const principalPaid = Math.min(balance, Math.round((monthlyPayment - interestPaid) * 100) / 100);
      balance = Math.max(0, Math.round((balance - principalPaid) * 100) / 100);
      
      schedule.push({
        month,
        payment: monthlyPayment,
        principalPaid,
        interestPaid,
        remainingBalance: balance
      });
      if (balance <= 0) break;
    }
    
    return {
      taxAmount: Math.round(taxAmount),
      totalPurchasePrice: Math.round(totalPurchasePrice),
      principal: Math.round(principal),
      monthlyPayment,
      totalInterest: Math.round(totalInterest),
      totalCost: Math.round(downPayment + totalPayments),
      schedule
    };
  };

  // Client-side quick lease calculator helper
  const calculateLeasePayments = (price, downPayment, apr, termMonths, residualPercent = 55) => {
    const capCost = Math.max(0, price - downPayment);
    const residualValue = price * (residualPercent / 100);
    
    const depreciationFee = (capCost - residualValue) / termMonths;
    const moneyFactor = apr / 2400;
    const financeFee = (capCost + residualValue) * moneyFactor;
    
    const baseMonthlyPayment = depreciationFee + financeFee;
    const taxAmount = baseMonthlyPayment * 0.07;
    const totalMonthlyPayment = baseMonthlyPayment + taxAmount;
    
    return {
      capCost: Math.round(capCost),
      residualValue: Math.round(residualValue),
      depreciationFee: Math.round(depreciationFee),
      financeFee: Math.round(financeFee),
      monthlyPayment: Math.round(totalMonthlyPayment * 100) / 100,
      totalPayments: Math.round(totalMonthlyPayment * termMonths)
    };
  };

  return {
    valuation,
    loading,
    error,
    getVehicleValuation,
    calculateLoanPayments,
    calculateLeasePayments
  };
};

export default useValuation;
