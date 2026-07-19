import React, { useState, useEffect } from 'react';
import { useComparison } from '../context/ComparisonContext';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useCurrency } from '../context/CurrencyContext';
import { 
  ArrowLeft, Scale, Trash2, Eye, ShieldAlert, Sparkles,
  Car, Calendar, DollarSign, Gauge, Layers, Activity, Zap, 
  Settings, Compass, Palette 
} from 'lucide-react';
import VehicleRadarChart from '../components/layout/VehicleRadarChart';

const getSpecIcon = (key) => {
  switch (key) {
    case 'make': return <Car size={14} color="var(--primary)" style={{ flexShrink: 0 }} />;
    case 'model': return <Car size={14} color="var(--secondary)" style={{ flexShrink: 0 }} />;
    case 'year': return <Calendar size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />;
    case 'price': return <DollarSign size={14} color="#059669" style={{ flexShrink: 0 }} />;
    case 'mileage': return <Gauge size={14} color="var(--primary)" style={{ flexShrink: 0 }} />;
    case 'bodyType': return <Layers size={14} color="var(--secondary)" style={{ flexShrink: 0 }} />;
    case 'transmission': return <Activity size={14} color="var(--primary)" style={{ flexShrink: 0 }} />;
    case 'fuelType': return <Zap size={14} color="#059669" style={{ flexShrink: 0 }} />;
    case 'exteriorColor': return <Palette size={14} color="var(--primary)" style={{ flexShrink: 0 }} />;
    case 'interiorColor': return <Palette size={14} color="var(--secondary)" style={{ flexShrink: 0 }} />;
    case 'engine': return <Settings size={14} color="var(--text-secondary)" style={{ flexShrink: 0 }} />;
    case 'drivetrain': return <Compass size={14} color="var(--primary)" style={{ flexShrink: 0 }} />;
    default: return null;
  }
};


export const ComparisonMatrix = () => {
  const navigate = useNavigate();
  const { comparisonList, removeFromComparison, clearComparison } = useComparison();
  const { formatPrice } = useCurrency();

  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Highlight Matrix Toggle state
  const [highlightDifferences, setHighlightDifferences] = useState(true);

  useEffect(() => {
    const fetchComparisonData = async () => {
      if (comparisonList.length === 0) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError('');
      try {
        const ids = comparisonList.map(item => item._id).join(',');
        const response = await apiClient.get(`/vehicles/compare?ids=${ids}`);
        setComparisonData(response.data);
      } catch (err) {
        setError(err.message || 'Failed to align vehicle specifications matrix');
      } finally {
        setLoading(false);
      }
    };

    fetchComparisonData();
  }, [comparisonList]);

  const handleRemove = (vehicleId) => {
    removeFromComparison(vehicleId);
  };

  if (comparisonList.length === 0) {
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', padding: '5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(245,158,11,0.08)', borderRadius: '50%' }}>
          <Scale size={48} color="var(--primary)" />
        </div>
        <h2 style={{ fontSize: '1.75rem' }}>Comparison Matrix Empty</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '450px', lineHeight: '1.6' }}>
          Select up to 3 vehicles from the search marketplace catalog by clicking the scale icon on vehicle cards, then return to align their specifications side-by-side.
        </p>
        <Link to="/search" className="btn-primary" style={{ textDecoration: 'none' }}>
          Browse Marketplace Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '4rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <Link to="/search" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', marginBottom: '0.5rem' }} onMouseEnter={(e)=>e.target.style.color='var(--primary)'} onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}>
            <ArrowLeft size={16} />
            Back to Search Portal
          </Link>
          <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>Vehicle Comparison Matrix</h1>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Difference matrix toggle */}
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
            <input 
              type="checkbox" 
              checked={highlightDifferences} 
              onChange={() => setHighlightDifferences(!highlightDifferences)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
            />
            <span>Highlight Spec Differences</span>
          </label>

          <button onClick={clearComparison} className="btn-secondary" style={{ padding: '10px 16px', fontSize: '0.9rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <Trash2 size={16} />
            Clear All
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Aligning engine & build specifications...</p>
        </div>
      ) : error ? (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '1.25rem', color: '#f87171' }}>
          {error}
        </div>
      ) : (
        <>
        {/* Render the new Radar Chart Component */}
        <VehicleRadarChart vehicles={comparisonData?.vehicles} />
        
        <div className="glass-panel" style={{ overflowX: 'auto', border: '1px solid rgba(255,255,255,0.05)', marginTop: '2rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            
            {/* Headers row */}
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '1.5rem', width: '20%', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Specifications</th>
                {comparisonData?.vehicles?.map((veh) => (
                  <th key={veh._id} style={{ padding: '1.5rem', width: `${80 / (comparisonData?.vehicles?.length || 1)}%` }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ height: '110px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <img src={veh.image} alt={veh.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', height: '40px', overflow: 'hidden', WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', lineHeight: '1.3' }}>
                          {veh.title}
                        </h4>
                        <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '700', display: 'block', marginTop: '4px' }}>
                          {formatPrice(veh.price)}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {veh.dealer}
                        </span>
                      </div>
                      
                      {/* Card actions (view details / remove) */}
                      <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                        <button 
                          onClick={() => navigate(`/vehicle/${veh._id}`)} 
                          className="btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '0.75rem', display: 'flex', flex: 1, gap: '4px' }}
                        >
                          <Eye size={12} />
                          Details
                        </button>
                        <button 
                          onClick={() => handleRemove(veh._id)} 
                          className="btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '0.75rem', color: '#f87171', border: 'none', background: 'rgba(239,68,68,0.1)' }}
                          title="Remove from comparison"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Spec Matrix rows */}
            <tbody>
              {comparisonData?.matrix.map((row, index) => {
                const highlight = highlightDifferences && row.hasDifference;
                return (
                  <tr 
                    key={row.key} 
                    style={{ 
                      borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                      background: highlight ? 'rgba(245, 158, 11, 0.03)' : 'none',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '700', fontSize: '0.85rem', color: highlight ? 'var(--primary)' : 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {getSpecIcon(row.key)}
                        <span>{row.label}</span>
                        {highlight && <Sparkles size={10} color="var(--primary)" />}
                      </div>
                    </td>
                    {row.values.map((val, i) => (
                      <td key={i} style={{ padding: '1rem 1.5rem', fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: highlight ? '600' : '400' }}>
                        {row.key === 'price' ? formatPrice(Number(val)) : 
                         row.key === 'mileage' ? `${Number(val)?.toLocaleString()} mi` : 
                         String(val)}
                      </td>
                    ))}
                  </tr>
                );
              })}

              {/* Spacer Header Row for Features */}
              <tr style={{ background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid var(--border-glass)' }}>
                <td colSpan={(comparisonData?.vehicles?.length || 0) + 1} style={{ padding: '1.25rem 1.5rem', fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Convenience & Convenience Options
                </td>
              </tr>

              {/* Dynamic checklist rows */}
              {comparisonData?.featuresMatrix?.length === 0 ? (
                <tr>
                  <td colSpan={(comparisonData?.vehicles?.length || 0) + 1} style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No features available for comparison.
                  </td>
                </tr>
              ) : (
                comparisonData?.featuresMatrix?.map((row) => {
                  const highlight = highlightDifferences && row.hasDifference;
                  return (
                    <tr 
                      key={row.feature} 
                      style={{ 
                        borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                        background: highlight ? 'rgba(245, 158, 11, 0.03)' : 'none',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem', color: highlight ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: '600' }}>
                        {row.feature}
                      </td>
                      {row.values.map((hasFeature, i) => (
                        <td key={i} style={{ padding: '1rem 1.5rem' }}>
                          <span 
                            className="badge" 
                            style={{ 
                              background: hasFeature ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.03)',
                              color: hasFeature ? '#34d399' : 'var(--text-muted)'
                            }}
                          >
                            {hasFeature ? 'Installed' : '—'}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>

          </table>
        </div>
        </>
      )}

    </div>
  );
};

export default ComparisonMatrix;
