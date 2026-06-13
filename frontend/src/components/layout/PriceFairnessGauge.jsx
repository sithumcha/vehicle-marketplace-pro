import React from 'react';
import { Sparkles, TrendingDown, TrendingUp, Info } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export const PriceFairnessGauge = ({ vehicle, valuation }) => {
  const { formatPrice } = useCurrency();
  if (!vehicle || !valuation) return null;

  // The valuation has 'differencePercent', 'rating', 'color', etc.
  // We want to map this to a 0-100 gauge where 50 is fair market value.
  // E.g., if it's -20% (Underpriced), it goes towards 100 (Great Deal).
  // If it's +20% (Overpriced), it goes towards 0.
  let score = 50 - (valuation.differencePercent * 2.5); // Multiplier to spread it across the gauge
  score = Math.max(0, Math.min(100, Math.round(score)));

  let Icon = Info;
  let summary = `This listing price sits close to the market average price of identical make/model/years. Great value deal.`;

  if (valuation.rating === 'Underpriced') {
    Icon = TrendingDown; 
    summary = `This car is listed ${formatPrice(Math.abs(valuation.difference))} (${Math.abs(valuation.differencePercent)}%) below the market valuation. Excellent buying opportunity!`;
  } else if (valuation.rating === 'Overpriced') {
    Icon = TrendingUp; 
    summary = `This car is listed ${formatPrice(valuation.difference)} (${valuation.differencePercent}%) above the market valuation. Represents a premium configure package.`;
  }

  // SVG Gauge calculations
  const radius = 60;
  const circumference = radius * Math.PI; // Semicircle
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(255,255,255,0.02)', position: 'relative', overflow: 'hidden' }}>
      
      {/* Background glow based on score */}
      <div style={{ position: 'absolute', top: '-50px', left: '50%', transform: 'translateX(-50%)', width: '150px', height: '100px', background: valuation.color, filter: 'blur(50px)', opacity: 0.15, zIndex: 0 }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 1 }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} color="var(--primary)" />
            Price Fairness
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>AI Market Analysis</p>
        </div>
        
        {/* Gauge SVG */}
        <div style={{ width: '140px', height: '70px', position: 'relative' }}>
          <svg viewBox="0 0 140 70" width="100%" height="100%">
            {/* Background Track */}
            <path 
              d="M 10 70 A 60 60 0 0 1 130 70" 
              fill="none" 
              stroke="rgba(0,0,0,0.1)" 
              strokeWidth="12" 
              strokeLinecap="round"
            />
            {/* Value Track */}
            <path 
              d="M 10 70 A 60 60 0 0 1 130 70" 
              fill="none" 
              stroke={valuation.color} 
              strokeWidth="12" 
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>
          
          {/* Gauge Label inside arc */}
          <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: '800', color: valuation.color }}>{score}/100</span>
          </div>
        </div>
      </div>

      {/* Result Card */}
      <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: '12px', padding: '1rem', border: `1px solid ${valuation.color}33`, zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: valuation.color, fontWeight: '700', marginBottom: '4px' }}>
          <Icon size={18} />
          {valuation.label}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
          {summary}
        </p>
      </div>

    </div>
  );
};

export default PriceFairnessGauge;
