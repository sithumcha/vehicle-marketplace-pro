import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useValuation } from '../hooks/useValuation';
import { useAuth } from '../context/AuthContext';
import { useAgentAnalytics } from '../hooks/useAgentAnalytics';
import { useComparison } from '../context/ComparisonContext';
import apiClient from '../services/apiClient';
import { 
  ArrowLeft, Calendar, Gauge, Fuel, ShieldAlert, BadgeInfo,
  DollarSign, Sparkles, Building2, Phone, MapPin, Calculator, HelpCircle,
  Scale, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, X, Star, MessageSquare
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useChat } from '../context/ChatContext';
import { PriceFairnessGauge } from '../components/layout/PriceFairnessGauge';
import { Vehicle360Viewer } from '../components/layout/Vehicle360Viewer';
import { AmortizationChart } from '../components/layout/AmortizationChart';
import { VehicleHistoryTimeline } from '../components/layout/VehicleHistoryTimeline';

export const VehicleProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { recordLeadTrigger } = useAgentAnalytics();
  const { getVehicleValuation, loading: valLoading } = useValuation();
  const { comparisonList, addToComparison, removeFromComparison, isInComparison } = useComparison();
  const { openChatWith } = useChat();

  const { currency, setCurrency, currencies, convertPrice, formatPrice } = useCurrency();

  const formatLocalOnly = (val) => {
    if (val == null) return 'N/A';
    const sym = currencies.find(c => c.code === currency)?.symbol || '$';
    return sym + Math.round(val).toLocaleString();
  };

  const [vehicle, setVehicle] = useState(null);
  const [valuation, setValuation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Wishlist state
  const [inWishlist, setInWishlist] = useState(false);

  // Active Gallery Image state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Lightbox zoom states
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [is360Open, setIs360Open] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Custom currency conversion converter tool states
  const [customConvertVal, setCustomConvertVal] = useState('');
  const [customConvertTarget, setCustomConvertTarget] = useState('EUR');

  // Advanced FinTech Loan Calculator States
  const [loanDownPayment, setLoanDownPayment] = useState(0);
  const [loanInterestRate, setLoanInterestRate] = useState(5.5);
  const [loanTerm, setLoanTerm] = useState(60);

  // Reset gallery index on product selection change
  useEffect(() => {
    setActiveImageIndex(0);
  }, [id]);

  // Reset lightbox zoom/pan when image index changes
  useEffect(() => {
    setLightboxZoom(1);
    setLightboxPan({ x: 0, y: 0 });
  }, [activeImageIndex]);

  // Hover Zoom Details states
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center center', transform: 'scale(1)' });
  const [isZoomed, setIsZoomed] = useState(false);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)'
    });
  };

  const handleMouseEnter = () => {
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
    setZoomStyle({ transformOrigin: 'center center', transform: 'scale(1)' });
  };

  const handleLightboxMouseDown = (e) => {
    if (lightboxZoom > 1) {
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: e.clientX - lightboxPan.x, y: e.clientY - lightboxPan.y });
    }
  };

  const handleLightboxMouseMove = (e) => {
    if (isDragging && lightboxZoom > 1) {
      setLightboxPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleLightboxMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.25 : -0.25;
    setLightboxZoom(prev => {
      const next = Math.min(Math.max(prev + zoomFactor, 1), 4);
      if (next === 1) {
        setLightboxPan({ x: 0, y: 0 });
      }
      return next;
    });
  };

  // Finance Widget states


  // Dealership Reviews State
  const [reviews, setReviews] = useState([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Load profile details
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get(`/vehicles/${id}`);
        setVehicle(response.data.vehicle);
        setValuation(response.data.valuation);
        

        // Sync wishlist button
        if (user) {
          const itemExists = user.wishlist?.some(item => item.vehicleId === response.data.vehicle._id);
          setInWishlist(itemExists);
        }
      } catch (err) {
        setError(err.message || 'Failed to load vehicle details');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, user]);

  const fetchAgentReviews = async (agentId) => {
    if (!agentId) return;
    setLoadingReviews(true);
    try {
      const response = await apiClient.get(`/reviews/agent/${agentId}`);
      setReviews(response.data.reviews || []);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const openReviewsModal = () => {
    setIsReviewModalOpen(true);
    if (vehicle?.seller?._id) {
      fetchAgentReviews(vehicle.seller._id);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!vehicle?.seller?._id) return;
    
    setSubmittingReview(true);
    try {
      const response = await apiClient.post(`/reviews/agent/${vehicle.seller._id}`, newReview);
      setReviews(prev => [response.data.review, ...prev]);
      
      // Update local vehicle state to reflect new rating immediately
      if (vehicle.seller.storefrontConfig) {
        const currentTotal = vehicle.seller.storefrontConfig.totalReviews || 0;
        const currentAvg = vehicle.seller.storefrontConfig.averageRating || 0;
        const newTotal = currentTotal + 1;
        const newAvg = ((currentAvg * currentTotal) + newReview.rating) / newTotal;
        
        setVehicle(prev => ({
          ...prev,
          seller: {
            ...prev.seller,
            storefrontConfig: {
              ...prev.seller.storefrontConfig,
              averageRating: Math.round(newAvg * 10) / 10,
              totalReviews: newTotal
            }
          }
        }));
      }
      
      setNewReview({ rating: 5, comment: '' });
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Lightbox keyboard shortcuts
  useEffect(() => {
    if (!isLightboxOpen || !vehicle) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && vehicle.images?.length > 1) {
        setActiveImageIndex(prev => (prev === vehicle.images.length - 1 ? 0 : prev + 1));
      } else if (e.key === 'ArrowLeft' && vehicle.images?.length > 1) {
        setActiveImageIndex(prev => (prev === 0 ? vehicle.images.length - 1 : prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, vehicle]);

  const handleWishlistToggle = async () => {
    if (!user) {
      alert('Please sign in to add listings to your wishlist');
      return;
    }
    
    try {
      const response = await apiClient.post('/vehicles/wishlist/toggle', { vehicleId: vehicle._id });
      setInWishlist(!inWishlist);
      // Trigger profile refresh to sync local user state
      if (user) {
        user.wishlist = response.data.wishlist;
      }
    } catch (err) {
      alert('Failed to toggle wishlist: ' + err.message);
    }
  };

  const handleComparisonToggle = () => {
    const inCompare = isInComparison(vehicle._id);
    if (inCompare) {
      removeFromComparison(vehicle._id);
    } else {
      const res = addToComparison({
        _id: vehicle._id,
        title: vehicle.title,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        price: vehicle.price,
        image: vehicle.images?.[0] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'
      });
      if (!res.success) {
        alert(res.message);
      }
    }
  };

  const handleInquiry = async () => {
    // Record lead click on backend
    const logged = await recordLeadTrigger(vehicle._id);
    if (logged) {
      alert(`Inquiry sent to ${vehicle.seller?.storefrontConfig?.dealershipName || vehicle.seller?.name || 'Agent'}! A representative will contact you shortly.`);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading vehicle specifications...</p>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p style={{ color: 'var(--error)' }}>{error || 'Vehicle not found.'}</p>
        <Link to="/search" className="btn-secondary" style={{ marginTop: '1.5rem', textDecoration: 'none' }}>
          Back to Search
        </Link>
      </div>
    );
  }

  // Calculate pricing gauge slider percentage position
  // We place it on a scale: marketAverage is center (50%), lowRange is left boundary (15%), highRange is right boundary (85%)
  let gaugePercent = 50;
  if (valuation) {
    const { marketAverage, lowRange, highRange, currentPrice } = valuation;
    if (currentPrice === marketAverage) {
      gaugePercent = 50;
    } else if (currentPrice <= lowRange) {
      // Underpriced (0% to 30% range on slider)
      const ratio = currentPrice / lowRange;
      gaugePercent = Math.max(5, Math.round(ratio * 30));
    } else if (currentPrice >= highRange) {
      // Overpriced (70% to 95% range on slider)
      const ratio = currentPrice / highRange;
      gaugePercent = Math.min(95, Math.round(70 + (ratio - 1) * 25));
    } else {
      // Fair deal (30% to 70% range)
      const rangeSpan = highRange - lowRange;
      const progress = (currentPrice - lowRange) / rangeSpan;
      gaugePercent = Math.round(30 + progress * 40);
    }
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      
      {/* Back button */}
      <div>
        <Link to="/search" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600' }} onMouseEnter={(e)=>e.target.style.color='var(--primary)'} onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}>
          <ArrowLeft size={16} />
          Back to Search Portal
        </Link>
      </div>

      {/* Main vehicle specifications */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2.5rem' }} className="profile-layout">
        
        {/* Left Column: Photos and specs lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Main Photo Card with Slideshow Overlay Arrow Navigations and Pan-on-Hover Zoom */}
          <div 
            className="glass-panel" 
            style={{ 
              position: 'relative',
              overflow: 'hidden', 
              height: '420px', 
              display: 'flex', 
              border: '1px solid var(--border-glass)',
              background: '#0a0f1d',
              borderRadius: '16px',
              cursor: 'zoom-in'
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={() => {
              setLightboxZoom(1);
              setLightboxPan({ x: 0, y: 0 });
              setIsLightboxOpen(true);
            }}
          >
            <img 
              src={vehicle.images?.[activeImageIndex] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'} 
              alt={vehicle.title} 
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                transition: isZoomed ? 'transform 0.1s ease-out' : 'all 0.5s ease-in-out',
                ...zoomStyle
              }}
              className="gallery-main-image"
            />

            {/* Hover to Zoom Helper badge */}
            <div style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '0.68rem',
              fontWeight: '700',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              pointerEvents: 'none',
              zIndex: 10,
              opacity: isZoomed ? 0 : 1,
              transition: 'var(--transition-smooth)'
            }}>
              <Sparkles size={10} color="var(--primary)" />
              <span>Hover to Zoom Details</span>
            </div>

            {/* 360 View Launch Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIs360Open(true);
              }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(15, 23, 42, 0.85)',
                backdropFilter: 'blur(8px)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                zIndex: 10,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
            >
              <RotateCcw size={14} color="var(--primary)" />
              Launch 360° View
            </button>

            {vehicle.images?.length > 1 && (
              <>
                {/* Overlay Prev Indicator Arrow */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(prev => (prev === 0 ? vehicle.images.length - 1 : prev - 1));
                  }}
                  style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)',
                    zIndex: 10
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--primary)';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(15, 23, 42, 0.75)';
                    e.currentTarget.style.color = '#fff';
                  }}
                >
                  <ChevronLeft size={20} />
                </button>

                {/* Overlay Next Indicator Arrow */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(prev => (prev === vehicle.images.length - 1 ? 0 : prev + 1));
                  }}
                  style={{
                    position: 'absolute',
                    right: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)',
                    zIndex: 10
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--primary)';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(15, 23, 42, 0.75)';
                    e.currentTarget.style.color = '#fff';
                  }}
                >
                  <ChevronRight size={20} />
                </button>

                {/* Count Indicator Pill */}
                <div style={{
                  position: 'absolute',
                  bottom: '16px',
                  right: '16px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  backdropFilter: 'blur(8px)',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                  zIndex: 10
                }}>
                  {activeImageIndex + 1} / {vehicle.images.length}
                </div>
              </>
            )}
          </div>

          {/* Interactive Sub-Image Thumbnails */}
          {vehicle.images?.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              {vehicle.images.map((img, i) => {
                const isActive = i === activeImageIndex;
                return (
                  <button 
                    key={i} 
                    onClick={() => setActiveImageIndex(i)}
                    className="glass-panel" 
                    style={{ 
                      width: '90px', 
                      height: '60px', 
                      overflow: 'hidden', 
                      padding: 0,
                      cursor: 'pointer',
                      border: isActive ? '2px solid var(--primary)' : '1px solid var(--border-glass)',
                      opacity: isActive ? 1 : 0.6,
                      transform: isActive ? 'scale(1.05)' : 'scale(1)',
                      transition: 'all 0.2s ease',
                      background: 'none',
                      borderRadius: '8px'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.opacity = '0.9';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.opacity = '0.6';
                    }}
                  >
                    <img src={img} alt={`view-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                );
              })}
            </div>
          )}

          {/* Technical Spec Matrix grid */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
              Technical Specifications
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem 2rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Engine</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.engine || 'N/A'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Drivetrain</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.drivetrain || 'FWD'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Horsepower</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.specs?.horsepower ? `${vehicle.specs.horsepower} HP` : 'N/A'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Torque</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.specs?.torque ? `${vehicle.specs.torque} lb-ft` : 'N/A'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fuel Economy (City/Hwy)</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>
                  {vehicle.specs?.fuelEconomyCity ? `${vehicle.specs.fuelEconomyCity} / ${vehicle.specs.fuelEconomyHighway} MPG` : 'N/A'}
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dimensions</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.specs?.dimensions || 'N/A'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cargo Volume</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.specs?.cargoVolume || 'N/A'}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safety Rating</span>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '2px' }}>{vehicle.specs?.safetyRating || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Features checklist */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
              Installed Features
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {vehicle.features?.length > 0 ? (
                vehicle.features.map((feat, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--primary)', borderRadius: '50%' }}></div>
                    <span>{feat}</span>
                  </div>
                ))
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No premium features specified.</span>
              )}
            </div>
          </div>

          {/* AI Vehicle History Timeline */}
          <VehicleHistoryTimeline vehicle={vehicle} />

        </div>

        {/* Right Column: Dynamic Price Valuation Gauge, Amortization, and Dealer Config */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card Header Profile Details */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-warning">{vehicle.year}</span>
              <span className="badge badge-info">{vehicle.transmission}</span>
            </div>
            
            <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', lineHeight: '1.2' }}>{vehicle.title}</h1>
            
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Gauge size={14} />
                <span>{vehicle.mileage?.toLocaleString()} miles</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Fuel size={14} />
                <span>{vehicle.fuelType}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {formatPrice(vehicle.price)}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '0.25rem' }}>
              <button 
                onClick={handleWishlistToggle}
                className="btn-secondary" 
                style={{
                  flex: 1,
                  borderColor: inWishlist ? 'var(--primary)' : 'var(--border-glass)',
                  background: inWishlist ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255,255,255,0.02)',
                  color: inWishlist ? 'var(--primary)' : 'var(--text-primary)',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                ★ {inWishlist ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
              
              <button 
                onClick={handleComparisonToggle}
                className="btn-secondary" 
                style={{
                  flex: 1,
                  borderColor: isInComparison(vehicle._id) ? 'var(--secondary)' : 'var(--border-glass)',
                  background: isInComparison(vehicle._id) ? 'rgba(37, 99, 235, 0.1)' : 'rgba(255,255,255,0.02)',
                  color: isInComparison(vehicle._id) ? 'var(--secondary)' : 'var(--text-primary)',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Scale size={16} />
                {isInComparison(vehicle._id) ? 'In Comparison' : 'Add to Compare'}
              </button>
            </div>
          </div>

          {/* Dynamic Valuation Gauge */}
          {valuation && (
            <PriceFairnessGauge vehicle={vehicle} valuation={valuation} />
          )}



          {/* Dealership Storefront Card */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
              <Building2 size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Seller Information</h3>
            </div>
            
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                  {vehicle.seller?.storefrontConfig?.dealershipName || vehicle.seller?.name || 'Apex Premium Motors'}
                </p>
                {vehicle.seller?.storefrontConfig?.tagline && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '2px', fontWeight: '600' }}>
                    "{vehicle.seller.storefrontConfig.tagline}"
                  </p>
                )}
                {vehicle.seller?.storefrontConfig?.totalReviews > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                    <Star size={14} color="#fbbf24" fill="#fbbf24" />
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {vehicle.seller.storefrontConfig.averageRating}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ({vehicle.seller.storefrontConfig.totalReviews} reviews)
                    </span>
                  </div>
                )}
              </div>
              
              {vehicle.seller?.storefrontConfig?.aboutText && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {vehicle.seller.storefrontConfig.aboutText}
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-glass)', paddingTop: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={14} color="var(--text-muted)" />
                  <span>{vehicle.seller?.storefrontConfig?.contactNumber || '+1 (555) 123-4567'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={14} color="var(--text-muted)" />
                  <span>{vehicle.seller?.storefrontConfig?.address || '100 Speedway Blvd, Las Vegas, NV 89115'}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleInquiry} className="btn-primary" style={{ flex: 1, height: '44px', marginTop: '0.5rem' }}>
                  Purchase Inquiry
                </button>
                <button onClick={() => openChatWith(vehicle.seller._id, vehicle.seller?.storefrontConfig?.dealershipName || vehicle.seller?.name)} className="btn-secondary" style={{ flex: 1, height: '44px', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <MessageSquare size={16} /> Live Chat
                </button>
              </div>
              <button onClick={openReviewsModal} className="btn-secondary" style={{ width: '100%', height: '40px', marginTop: '0.25rem' }}>
                Dealership Reviews
              </button>
            </div>
          </div>

          {/* Advanced Loan Amortization Calculator */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
              <Calculator size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Financing Simulator</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Down Payment Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Down Payment</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{formatPrice(loanDownPayment)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max={vehicle.price || 100000} 
                  step="500" 
                  value={loanDownPayment} 
                  onChange={(e) => setLoanDownPayment(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
              </div>

              {/* Interest Rate Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Interest Rate (APR)</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{loanInterestRate}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="20" 
                  step="0.1" 
                  value={loanInterestRate} 
                  onChange={(e) => setLoanInterestRate(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#f43f5e', cursor: 'pointer' }}
                />
              </div>

              {/* Term Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Loan Term</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{loanTerm} Months</span>
                </div>
                <input 
                  type="range" 
                  min="12" 
                  max="84" 
                  step="12" 
                  value={loanTerm} 
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--secondary)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Dynamic Graph Component */}
            <AmortizationChart 
              price={vehicle.price} 
              downPayment={loanDownPayment} 
              interestRate={loanInterestRate} 
              termMonths={loanTerm} 
            />

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
              Estimated schedule. Taxes, title, and registration fees are not included.
            </p>
          </div>

        </div>

      </div>

      {/* Interactive Fullscreen Image Zoom Lightbox Modal */}
      {isLightboxOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(5, 8, 16, 0.96)',
            backdropFilter: 'blur(20px)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            color: '#fff',
            animation: 'fadeIn 0.2s ease-out'
          }}
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Control Bar */}
          <div 
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 2rem',
              background: 'rgba(255, 255, 255, 0.02)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                Interactive Media Zoom
              </h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {vehicle.title} (Image {activeImageIndex + 1} of {vehicle.images?.length || 1})
              </p>
            </div>

            {/* Zoom Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  onClick={() => setLightboxZoom(prev => Math.max(prev - 0.25, 1))}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.1"
                  value={lightboxZoom}
                  onChange={(e) => setLightboxZoom(Number(e.target.value))}
                  style={{ width: '80px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
                <button
                  onClick={() => setLightboxZoom(prev => Math.min(prev + 0.25, 4))}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', minWidth: '32px', textAlign: 'right', color: 'var(--primary)' }}>
                  {lightboxZoom.toFixed(1)}x
                </span>
              </div>

              {/* Reset Control */}
              <button
                onClick={() => {
                  setLightboxZoom(1);
                  setLightboxPan({ x: 0, y: 0 });
                }}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', gap: '6px', alignItems: 'center' }}
                title="Reset Zoom"
              >
                <RotateCcw size={12} />
                Reset
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsLightboxOpen(false)}
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#f87171',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'; e.currentTarget.style.color = '#f87171'; }}
                title="Close Lightbox"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Center Viewport Wrapper */}
          <div 
            style={{
              flex: 1,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: lightboxZoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
            }}
            onMouseDown={handleLightboxMouseDown}
            onMouseMove={handleLightboxMouseMove}
            onMouseUp={handleLightboxMouseUp}
            onMouseLeave={handleLightboxMouseUp}
            onWheel={handleWheel}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Viewport Image */}
            <img 
              src={vehicle.images?.[activeImageIndex] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'} 
              alt={vehicle.title}
              style={{
                maxHeight: '75vh',
                maxWidth: '85vw',
                objectFit: 'contain',
                transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxZoom})`,
                transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                userSelect: 'none',
                pointerEvents: 'none'
              }}
            />

            {/* Left/Right Slideshow Overlay Controls */}
            {vehicle.images?.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(prev => (prev === 0 ? vehicle.images.length - 1 : prev - 1));
                  }}
                  style={{
                    position: 'absolute',
                    left: '2rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    cursor: 'pointer',
                    zIndex: 1010,
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#000'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; e.currentTarget.style.color = '#fff'; }}
                >
                  <ChevronLeft size={24} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(prev => (prev === vehicle.images.length - 1 ? 0 : prev + 1));
                  }}
                  style={{
                    position: 'absolute',
                    right: '2rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    cursor: 'pointer',
                    zIndex: 1010,
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#000'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; e.currentTarget.style.color = '#fff'; }}
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            {/* Panning Instruction overlay */}
            <div style={{
              position: 'absolute',
              bottom: '24px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              border: '1px solid rgba(255,255,255,0.08)',
              pointerEvents: 'none',
              zIndex: 1020
            }}>
              {lightboxZoom > 1 ? 'Drag image to Pan • Scroll Wheel to Zoom' : 'Scroll Wheel or Slider to Zoom'}
            </div>
          </div>

          {/* Bottom Thumbnail Selector Carousel inside Lightbox */}
          {vehicle.images?.length > 1 && (
            <div 
              style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'center',
                padding: '1.5rem',
                background: 'rgba(0, 0, 0, 0.4)',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {vehicle.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  style={{
                    width: '80px',
                    height: '50px',
                    border: i === activeImageIndex ? '2px solid var(--primary)' : '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    opacity: i === activeImageIndex ? 1 : 0.5,
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                    background: 'none',
                    padding: 0
                  }}
                >
                  <img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dealership Reviews Modal */}
      {isReviewModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 8, 16, 0.8)', backdropFilter: 'blur(10px)',
          zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="glass-panel animate-fade-in" style={{ width: '90%', maxWidth: '600px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', borderBottom: '1px solid var(--border-glass)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Reviews: {vehicle.seller?.storefrontConfig?.dealershipName || 'Dealership'}</h3>
              <button onClick={() => setIsReviewModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Review Submission Form */}
              {user && user.role === 'Client' && vehicle.seller?._id !== user._id && (
                <form onSubmit={handleReviewSubmit} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                  <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Write a Review</h4>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Rating (1-5)</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star} 
                          size={24} 
                          color={star <= newReview.rating ? '#fbbf24' : 'var(--text-muted)'} 
                          fill={star <= newReview.rating ? '#fbbf24' : 'none'} 
                          style={{ cursor: 'pointer' }}
                          onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                        />
                      ))}
                    </div>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Comment</label>
                    <textarea 
                      className="input-field" 
                      rows="3" 
                      required
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                      placeholder="Share your experience with this dealership..."
                    />
                  </div>
                  <button type="submit" className="btn-primary" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              <div>
                <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Recent Reviews</h4>
                {loadingReviews ? (
                  <p style={{ color: 'var(--text-muted)' }}>Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet for this dealership. Be the first to review!</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {reviews.map(review => (
                      <div key={review._id} style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{review.author?.name || 'Anonymous User'}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '2px', marginBottom: '8px' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} color={i < review.rating ? '#fbbf24' : 'var(--text-muted)'} fill={i < review.rating ? '#fbbf24' : 'none'} />
                          ))}
                        </div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 360 Viewer Overlay */}
      {is360Open && vehicle?.images?.[0] && (
        <Vehicle360Viewer 
          imageUrl={vehicle.images[0]} 
          onClose={() => setIs360Open(false)} 
        />
      )}

    </div>
  );
};

export default VehicleProfile;
