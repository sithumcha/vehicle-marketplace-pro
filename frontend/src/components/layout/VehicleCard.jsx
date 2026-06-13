import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, Calendar, Gauge, Fuel } from 'lucide-react';
import { useTilt } from '../../hooks/useTilt';
import { useComparison } from '../../context/ComparisonContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';

export const VehicleCard = ({ veh }) => {
  const navigate = useNavigate();
  const tiltRef = useTilt({ max: 8, scale: 1.02 });
  const { isInComparison, addToComparison, removeFromComparison } = useComparison();
  const { formatPrice } = useCurrency();
  const { addToast } = useToast();
  
  const inCompare = isInComparison(veh._id);

  const handleComparisonToggle = (e) => {
    e.stopPropagation();
    if (inCompare) {
      removeFromComparison(veh._id);
      addToast('Removed from comparison', 'info');
    } else {
      const res = addToComparison(veh);
      if (res.success) {
        addToast(res.message, 'success');
      } else {
        addToast(res.message, 'error');
      }
    }
  };

  return (
    <div 
      ref={tiltRef}
      className="glass-card-interactive animate-fade-in" 
      onClick={() => navigate(`/vehicle/${veh._id}`)}
      style={{ cursor: 'pointer', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', transformStyle: 'preserve-3d' }}
    >
      {/* Thumbnail Card Image */}
      <div style={{ position: 'relative', height: '170px', background: '#111', transform: 'translateZ(20px)' }}>
        <img 
          src={veh.images?.[0] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'} 
          alt={veh.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        
        {/* Comparison Overlay button */}
        <button
          onClick={handleComparisonToggle}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            padding: '8px',
            borderRadius: '50%',
            border: 'none',
            background: inCompare ? 'var(--primary)' : 'rgba(0,0,0,0.6)',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
            transform: 'translateZ(30px)' // Pops out during tilt
          }}
          onMouseEnter={(e) => {
            if (!inCompare) e.target.style.background = 'rgba(0,0,0,0.8)';
          }}
          onMouseLeave={(e) => {
            if (!inCompare) e.target.style.background = 'rgba(0,0,0,0.6)';
          }}
          title="Add to Compare Matrix"
        >
          <Scale size={16} />
        </button>
      </div>

      {/* Card Description Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, transform: 'translateZ(10px)' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase' }}>
          {veh.bodyType} • {veh.fuelType}
        </span>
        
        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', height: '44px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: '1.3' }}>
          {veh.title}
        </h3>

        {/* Horizontal specs pills */}
        <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={12} />
            <span>{veh.year}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Gauge size={12} />
            <span>{veh.mileage?.toLocaleString()} mi</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Fuel size={12} />
            <span>{veh.transmission}</span>
          </div>
        </div>

        {/* Pricing block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            {formatPrice(veh.price)}
          </span>
          
          {veh.seller?.storefrontConfig?.dealershipName && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.03)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              {veh.seller.storefrontConfig.dealershipName}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
