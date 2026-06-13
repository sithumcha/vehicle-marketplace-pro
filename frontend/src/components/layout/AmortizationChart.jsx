import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const AmortizationChart = ({ price, downPayment, interestRate, termMonths }) => {

  const data = useMemo(() => {
    const loanAmount = Math.max(0, price - downPayment);
    if (loanAmount === 0) return [];
    
    const monthlyRate = (interestRate / 100) / 12;
    // Calculate monthly payment using standard formula: P = L[c(1 + c)^n]/[(1 + c)^n - 1]
    const monthlyPayment = 
      monthlyRate === 0 
        ? loanAmount / termMonths 
        : loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);

    let remainingPrincipal = loanAmount;
    let totalInterestPaid = 0;
    
    const schedule = [];
    
    // Push month 0
    schedule.push({
      month: 0,
      principalRemaining: Math.round(remainingPrincipal),
      totalInterest: 0
    });

    for (let month = 1; month <= termMonths; month++) {
      const interestPayment = remainingPrincipal * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      
      totalInterestPaid += interestPayment;
      remainingPrincipal -= principalPayment;
      
      // Keep dataset manageable by taking snapshots (e.g. every 6 months or 12 months)
      if (month % Math.max(1, Math.floor(termMonths / 12)) === 0 || month === termMonths) {
        schedule.push({
          month,
          principalRemaining: Math.max(0, Math.round(remainingPrincipal)),
          totalInterest: Math.round(totalInterestPaid)
        });
      }
    }
    
    return schedule;
  }, [price, downPayment, interestRate, termMonths]);

  if (data.length === 0) {
    return (
      <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        No loan required.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '250px', marginTop: '1rem' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="month" 
            tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
            tickFormatter={(val) => `Mo ${val}`}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} 
            tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}
            itemStyle={{ color: '#fff', fontSize: '0.85rem' }}
            labelStyle={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '4px' }}
            formatter={(value) => `$${value.toLocaleString()}`}
            labelFormatter={(label) => `Month ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="principalRemaining" 
            name="Remaining Principal"
            stroke="var(--primary)" 
            fillOpacity={1} 
            fill="url(#colorPrincipal)" 
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="totalInterest" 
            name="Cumulative Interest"
            stroke="#f43f5e" 
            fillOpacity={1} 
            fill="url(#colorInterest)" 
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AmortizationChart;
