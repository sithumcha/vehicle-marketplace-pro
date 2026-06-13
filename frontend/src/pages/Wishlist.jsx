import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import apiClient from '../services/apiClient';
import { Link } from 'react-router-dom';
import { 
  Trash2, Eye, BellRing, Sparkles, 
  TrendingDown, Gauge, Fuel, Heart, BadgePercent
} from 'lucide-react';

export const Wishlist = () => {
  const { user, refreshProfile } = useAuth();
  const { formatPrice } = useCurrency();
  const [loadingIds, setLoadingIds] = useState([]);
  const [fetchedVehicles, setFetchedVehicles] = useState({});

  useEffect(() => {
    refreshProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Robust fallback: fetch any unpopulated vehicles
  useEffect(() => {
    if (user?.wishlist) {
      const unpopulated = user.wishlist.filter(item => typeof item.vehicleId === 'string' && !fetchedVehicles[item.vehicleId]);
      if (unpopulated.length > 0) {
        unpopulated.forEach(item => {
          setLoadingIds(prev => [...prev, item.vehicleId]);
          apiClient.get(`/vehicles/${item.vehicleId}`)
            .then(res => {
              setFetchedVehicles(prev => ({ ...prev, [item.vehicleId]: res.data }));
            })
            .catch(err => console.error('Failed to fetch wishlist vehicle', err))
            .finally(() => {
              setLoadingIds(prev => prev.filter(id => id !== item.vehicleId));
            });
        });
      }
    }
  }, [user, fetchedVehicles]);

  // Configure price threshold alert
  const handleConfigAlert = async (vehicleId, threshold) => {
    try {
      await apiClient.post('/vehicles/wishlist/config', { vehicleId, priceAlertThreshold: threshold });
      refreshProfile();
    } catch (err) {
      alert('Failed to save price drop trigger: ' + err.message);
    }
  };

  // Remove vehicle from wishlist directly
  const handleRemoveFromWishlist = async (vehicleId) => {
    if (window.confirm('Are you sure you want to remove this vehicle from your wishlist?')) {
      try {
        await apiClient.post('/vehicles/wishlist/toggle', { vehicleId });
        refreshProfile();
      } catch (err) {
        alert('Failed to remove vehicle from wishlist: ' + err.message);
      }
    }
  };

  const wishlistCount = user?.wishlist?.length || 0;
  const alertCount = user?.wishlist?.filter(item => item.priceAlertThreshold > 0).length || 0;
  const avgThreshold = wishlistCount > 0 
    ? Math.round(user.wishlist.reduce((acc, item) => acc + (item.priceAlertThreshold || 0), 0) / wishlistCount * 10) / 10
    : 0;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
        <div style={{ padding: '12px', background: 'rgba(217, 119, 6, 0.1)', border: '1px solid rgba(217, 119, 6, 0.2)', borderRadius: '12px' }}>
          <Heart size={28} color="var(--primary)" />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-display)' }}>Smart Wishlist</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
            {wishlistCount} {wishlistCount === 1 ? 'vehicle' : 'vehicles'} saved. Configure price drop thresholds for automatic notification triggers.
          </p>
        </div>
      </div>

      {/* Interactive Client Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', transition: 'var(--transition-smooth)' }}>
          <div style={{ padding: '10px', background: 'rgba(217, 119, 6, 0.1)', border: '1px solid rgba(217, 119, 6, 0.2)', borderRadius: '10px' }}>
            <Heart size={20} color="var(--primary)" />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Saved Vehicles</span>
            <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{wishlistCount}</strong>
          </div>
        </div>

        <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', transition: 'var(--transition-smooth)' }}>
          <div style={{ padding: '10px', background: 'rgba(37, 99, 235, 0.1)', border: '1px solid rgba(37, 99, 235, 0.2)', borderRadius: '10px' }}>
            <BellRing size={20} color="var(--secondary)" />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Active Triggers</span>
            <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{alertCount}</strong>
          </div>
        </div>

        <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', transition: 'var(--transition-smooth)' }}>
          <div style={{ padding: '10px', background: 'rgba(5, 150, 105, 0.1)', border: '1px solid rgba(5, 150, 105, 0.2)', borderRadius: '10px' }}>
            <BadgePercent size={20} color="#059669" />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Avg. Target Threshold</span>
            <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{avgThreshold}%</strong>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!user?.wishlist || user.wishlist.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Heart size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <p>Your wishlist is currently empty.</p>
              <p style={{ fontSize: '0.9rem' }}>Browse the marketplace and click "Add to Wishlist" to configure price notifications!</p>
              <Link to="/search" className="btn-primary" style={{ display: 'inline-block', marginTop: '1.5rem', padding: '10px 24px', textDecoration: 'none' }}>
                Browse Vehicles
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {user.wishlist.map(item => {
                const vehicleObj = typeof item.vehicleId === 'object' ? item.vehicleId : fetchedVehicles[item.vehicleId];
                const vehicle = vehicleObj;
                const isPopulated = !!vehicle;
                const vehicleIdStr = isPopulated ? vehicle._id : item.vehicleId;
                const isFetching = loadingIds.includes(item.vehicleId);
                const title = isPopulated ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Loading specification...';
                
                // Parse image logic
                let image = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600';
                if (isPopulated) {
                  if (Array.isArray(vehicle.images) && vehicle.images.length > 0) {
                    image = vehicle.images[0];
                  } else if (typeof vehicle.images === 'string') {
                    try {
                      const parsed = JSON.parse(vehicle.images);
                      if (Array.isArray(parsed) && parsed.length > 0) image = parsed[0];
                    } catch(e) {
                      image = vehicle.images;
                    }
                  } else if (vehicle.image) {
                    image = vehicle.image;
                  }
                }
                const bodyType = isPopulated ? vehicle.bodyType : 'Sedan';
                const fuelType = isPopulated ? vehicle.fuelType : 'Gasoline';
                const mileage = isPopulated ? vehicle.mileage : 0;
                const transmission = isPopulated ? vehicle.transmission : 'Automatic';
                const year = isPopulated ? vehicle.year : 'N/A';
                const currentPrice = isPopulated ? vehicle.price : null;

                // Calculate price differences
                let priceDiff = 0;
                let priceDiffPercent = 0;
                let priceStatus = 'no-change';
                if (currentPrice && item.initialPrice) {
                  priceDiff = currentPrice - item.initialPrice;
                  priceDiffPercent = Math.round((priceDiff / item.initialPrice) * 1000) / 10;
                  if (priceDiff < 0) {
                    priceStatus = 'dropped';
                  } else if (priceDiff > 0) {
                    priceStatus = 'rose';
                  }
                }

                return (
                  <div 
                    key={vehicleIdStr} 
                    className="glass-panel glass-card-interactive" 
                    style={{ 
                      padding: '1.25rem', 
                      display: 'flex', 
                      flexDirection: 'column',
                      gap: '1.25rem',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Thumbnail image with hover zoom */}
                    <div style={{ position: 'relative', height: '180px', borderRadius: '10px', overflow: 'hidden', background: '#111' }}>
                      <img 
                        src={image} 
                        alt={title} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      
                      {/* Floating tags */}
                      <div style={{ 
                        position: 'absolute', 
                        top: '10px', 
                        left: '10px', 
                        background: 'rgba(15, 23, 42, 0.85)', 
                        backdropFilter: 'blur(8px)',
                        padding: '4px 10px', 
                        borderRadius: '12px', 
                        fontSize: '0.7rem', 
                        fontWeight: '700', 
                        color: '#fff',
                      }}>
                        {bodyType}
                      </div>

                      {priceStatus === 'dropped' && (
                        <div style={{ 
                          position: 'absolute', 
                          top: '10px', 
                          right: '10px', 
                          background: 'rgba(5, 150, 105, 0.95)', 
                          padding: '4px 10px', 
                          borderRadius: '12px', 
                          fontSize: '0.7rem', 
                          fontWeight: '800', 
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <Sparkles size={12} />
                          <span>-{Math.abs(priceDiffPercent)}% Drop</span>
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-card)' }}>
                      {isFetching ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                          <div style={{ height: '0.75rem', width: '50%', background: 'var(--border-glass)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}></div>
                          <div style={{ height: '1.25rem', width: '80%', background: 'var(--border-glass)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}></div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {year} • {transmission}
                          </span>
                          <Link 
                            to={`/vehicle/${vehicleIdStr}`} 
                            style={{ 
                              color: 'var(--text-primary)', 
                              textDecoration: 'none', 
                              fontWeight: '700', 
                              fontSize: '1.15rem',
                              lineHeight: '1.3',
                              height: '45px',
                              overflow: 'hidden',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical'
                            }}
                          >
                            {title}
                          </Link>
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Gauge size={14} color="var(--text-muted)" />
                          <span>{mileage?.toLocaleString()} mi</span>
                        </div>
                        <span>•</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Fuel size={14} color="var(--text-muted)" />
                          <span>{fuelType}</span>
                        </div>
                      </div>
                    </div>

                    {/* Price tracker analysis */}
                    <div style={{ background: 'rgba(15, 23, 42, 0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(15, 23, 42, 0.04)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Saved Price:</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{formatPrice(item.initialPrice)}</strong>
                      </div>
                      
                      {currentPrice ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Current Price:</span>
                          <strong style={{ color: 'var(--text-primary)' }}>{formatPrice(currentPrice)}</strong>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <span>Current Price:</span>
                          <span>Unlisted</span>
                        </div>
                      )}

                      {/* Price drop tracking indicators */}
                      <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '8px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: '700' }}>
                        {priceStatus === 'dropped' && (
                          <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingDown size={14} color="var(--success)" />
                            Price dropped by {formatPrice(Math.abs(priceDiff))} (-{Math.abs(priceDiffPercent)}%)
                          </span>
                        )}
                        {priceStatus === 'rose' && (
                          <span style={{ color: '#d97706' }}>
                            Price rose by {formatPrice(priceDiff)} (+{priceDiffPercent}%)
                          </span>
                        )}
                        {priceStatus === 'no-change' && (
                          <span style={{ color: 'var(--text-muted)' }}>Price is unchanged</span>
                        )}
                      </div>
                    </div>

                    {/* Slider configuration details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <BellRing size={14} color="var(--primary)" />
                          <span>Notification Trigger:</span>
                        </div>
                        <strong style={{ color: 'var(--primary)' }}>{item.priceAlertThreshold}% Drop</strong>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          value={item.priceAlertThreshold}
                          onChange={(e) => handleConfigAlert(vehicleIdStr, e.target.value)}
                          style={{ flex: 1, accentColor: 'var(--primary)' }}
                        />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '45px', textAlign: 'right' }}>min 1%</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-glass)', paddingTop: '12px', marginTop: '4px' }}>
                      <Link 
                        to={`/vehicle/${vehicleIdStr}`} 
                        className="btn-primary" 
                        style={{ flex: 1, textDecoration: 'none', padding: '8px 12px', fontSize: '0.85rem', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <Eye size={16} />
                        <span>Details</span>
                      </Link>

                      <button 
                        onClick={() => handleRemoveFromWishlist(vehicleIdStr)}
                        className="btn-secondary" 
                        style={{ 
                          padding: '8px 12px', 
                          height: '38px',
                          borderColor: 'rgba(239, 68, 68, 0.2)',
                          color: '#f87171',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                        title="Remove from Wishlist"
                      >
                        <Trash2 size={16} />
                        <span>Remove</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
