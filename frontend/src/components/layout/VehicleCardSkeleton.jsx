import React from 'react';

const VehicleCardSkeleton = () => {
  return (
    <div className="glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Image Placeholder */}
      <div className="skeleton" style={{ height: '220px', width: '100%', borderRadius: '12px 12px 0 0' }}></div>
      
      {/* Content Area */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
        {/* Category Pill Placeholder */}
        <div className="skeleton" style={{ height: '14px', width: '30%', borderRadius: '4px' }}></div>
        
        {/* Title Placeholder */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div className="skeleton" style={{ height: '18px', width: '90%', borderRadius: '4px' }}></div>
          <div className="skeleton" style={{ height: '18px', width: '60%', borderRadius: '4px' }}></div>
        </div>

        {/* Specs Pills Placeholder */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '4px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
          <div className="skeleton" style={{ height: '16px', width: '40px', borderRadius: '4px' }}></div>
          <div className="skeleton" style={{ height: '16px', width: '60px', borderRadius: '4px' }}></div>
          <div className="skeleton" style={{ height: '16px', width: '50px', borderRadius: '4px' }}></div>
        </div>

        {/* Price & Seller Placeholder */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
          <div className="skeleton" style={{ height: '24px', width: '40%', borderRadius: '4px' }}></div>
          <div className="skeleton" style={{ height: '18px', width: '30%', borderRadius: '4px' }}></div>
        </div>
      </div>
    </div>
  );
};

export default VehicleCardSkeleton;
