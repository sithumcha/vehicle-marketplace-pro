import React, { createContext, useState, useContext, useEffect } from 'react';

const CurrencyContext = createContext(null);

export const RATES = {
  USD: { rate: 1.0, symbol: '$', name: 'USD ($)', position: 'before' },
  EUR: { rate: 0.92, symbol: '€', name: 'EUR (€)', position: 'before' },
  GBP: { rate: 0.79, symbol: '£', name: 'GBP (£)', position: 'before' },
  JPY: { rate: 155.0, symbol: '¥', name: 'JPY (¥)', position: 'before' },
  LKR: { rate: 300.0, symbol: 'Rs. ', name: 'LKR (Rs.)', position: 'before' }
};

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    const stored = localStorage.getItem('userCurrency');
    if (stored && RATES[stored]) {
      setCurrency(stored);
    }
  }, []);

  const changeCurrency = (newCurrency) => {
    if (RATES[newCurrency]) {
      setCurrency(newCurrency);
      localStorage.setItem('userCurrency', newCurrency);
    }
  };

  const convertPrice = (priceInUSD) => {
    if (priceInUSD == null) return 0;
    const config = RATES[currency];
    return Math.round(priceInUSD * config.rate);
  };

  const formatPrice = (priceInUSD) => {
    if (priceInUSD == null) return 'N/A';
    const config = RATES[currency];
    const converted = Math.round(priceInUSD * config.rate);
    const formattedNum = converted.toLocaleString();
    return config.symbol + formattedNum;
  };

  return (
    <CurrencyContext.Provider value={{
      currency,
      setCurrency: changeCurrency,
      currencies: Object.keys(RATES).map(code => ({ code, ...RATES[code] })),
      convertPrice,
      formatPrice
    }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
export default CurrencyContext;
