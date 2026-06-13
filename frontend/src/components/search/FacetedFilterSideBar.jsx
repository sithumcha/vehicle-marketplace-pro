import React from 'react';
import { SlidersHorizontal, RotateCcw, ShieldCheck } from 'lucide-react';

export const FacetedFilterSideBar = ({ params, facets, updateParam, resetFilters }) => {
  const bodyTypesList = ['Sedan', 'SUV', 'Coupe', 'Convertible', 'Hatchback', 'Truck', 'Van', 'Wagon'];
  const transmissionsList = ['Automatic', 'Manual', 'CVT', 'Dual-Clutch'];
  const fuelTypesList = ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid'];

  // Safe extract count helper
  const getFacetCount = (facetArray, value) => {
    const found = facetArray.find(item => item._id?.toLowerCase() === value?.toLowerCase());
    return found ? found.count : 0;
  };

  const toggleFeature = (featureName) => {
    const currentFeatures = params.features ? params.features.split(',').map(f => f.trim()) : [];
    const isActive = currentFeatures.includes(featureName);
    
    let newFeatures;
    if (isActive) {
      newFeatures = currentFeatures.filter(f => f !== featureName);
    } else {
      newFeatures = [...currentFeatures, featureName];
    }
    
    updateParam('features', newFeatures.join(','));
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'fit-content' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SlidersHorizontal size={18} color="var(--primary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Filters</h3>
        </div>
        <button
          onClick={resetFilters}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'var(--transition-smooth)'
          }}
          onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
          onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
        >
          <RotateCcw size={12} />
          Reset All
        </button>
      </div>

      {/* Make Selector */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Make</label>
        <select
          className="input-field"
          value={params.make}
          onChange={(e) => updateParam('make', e.target.value)}
          style={{ fontSize: '0.9rem' }}
        >
          <option value="">All Makes</option>
          {facets.makes?.map(item => (
            <option key={item._id} value={item._id}>
              {item._id} ({item.count})
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Price Range ($)</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <input
            type="number"
            className="input-field"
            placeholder="Min"
            value={params.minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            style={{ fontSize: '0.85rem', padding: '8px' }}
          />
          <input
            type="number"
            className="input-field"
            placeholder="Max"
            value={params.maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            style={{ fontSize: '0.85rem', padding: '8px' }}
          />
        </div>
      </div>

      {/* Year Range */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Model Year</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <input
            type="number"
            className="input-field"
            placeholder="Min Year"
            value={params.minYear}
            onChange={(e) => updateParam('minYear', e.target.value)}
            style={{ fontSize: '0.85rem', padding: '8px' }}
          />
          <input
            type="number"
            className="input-field"
            placeholder="Max Year"
            value={params.maxYear}
            onChange={(e) => updateParam('maxYear', e.target.value)}
            style={{ fontSize: '0.85rem', padding: '8px' }}
          />
        </div>
      </div>

      {/* Body Style Facets */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Body Style</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
          {bodyTypesList.map(type => {
            const count = getFacetCount(facets.bodyTypes || [], type);
            const active = params.bodyType === type;
            return (
              <button
                key={type}
                className="filter-button-interactive"
                onClick={() => updateParam('bodyType', active ? '' : type)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  color: active ? 'var(--primary)' : 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: active ? '700' : '400',
                  textAlign: 'left',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <span>{type}</span>
                <span style={{ fontSize: '0.75rem', color: active ? 'var(--primary)' : 'var(--text-muted)' }}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Transmission Facets */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Transmission</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {transmissionsList.map(trans => {
            const count = getFacetCount(facets.transmissions || [], trans);
            const active = params.transmission === trans;
            return (
              <button
                key={trans}
                className="filter-button-interactive"
                onClick={() => updateParam('transmission', active ? '' : trans)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  color: active ? 'var(--primary)' : 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: active ? '700' : '400',
                  textAlign: 'left',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <span>{trans}</span>
                <span style={{ fontSize: '0.75rem', color: active ? 'var(--primary)' : 'var(--text-muted)' }}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fuel Type Facets */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Fuel Type</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {fuelTypesList.map(fuel => {
            const count = getFacetCount(facets.fuelTypes || [], fuel);
            const active = params.fuelType === fuel;
            return (
              <button
                key={fuel}
                className="filter-button-interactive"
                onClick={() => updateParam('fuelType', active ? '' : fuel)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  color: active ? 'var(--primary)' : 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: active ? '700' : '400',
                  textAlign: 'left',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <span>{fuel}</span>
                <span style={{ fontSize: '0.75rem', color: active ? 'var(--primary)' : 'var(--text-muted)' }}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Features Facets */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Features</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
          {(facets.features || []).map(featureObj => {
            const feature = featureObj._id;
            const count = featureObj.count;
            if (!feature) return null;
            
            const currentFeatures = params.features ? params.features.split(',').map(f => f.trim()) : [];
            const active = currentFeatures.includes(feature);
            
            return (
              <button
                key={feature}
                className="filter-button-interactive"
                onClick={() => toggleFeature(feature)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  color: active ? 'var(--primary)' : 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: active ? '700' : '400',
                  textAlign: 'left',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <span>{feature}</span>
                <span style={{ fontSize: '0.75rem', color: active ? 'var(--primary)' : 'var(--text-muted)' }}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default FacetedFilterSideBar;
