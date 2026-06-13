import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAgentAnalytics } from '../../hooks/useAgentAnalytics';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, UploadCloud, Store, ChevronRight, RefreshCw, AlertCircle,
  Eye, MousePointer, ShieldCheck, TrendingUp, HelpCircle, FileSpreadsheet, Sparkles,
  Plus, Edit, Trash2, Users
} from 'lucide-react';
import { LeadKanbanBoard } from '../../components/layout/LeadKanbanBoard';

export const AgentSuite = () => {
  const { user, updateStorefront } = useAuth();
  const { analyticsData, loading, error, refresh } = useAgentAnalytics();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('analytics'); // analytics, ads, bulk-loader, storefront-designer
  const [btnLoading, setBtnLoading] = useState(false);

  // Listings CRUD States
  const [myListings, setMyListings] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editListingId, setEditListingId] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [price, setPrice] = useState('');
  const [mileage, setMileage] = useState('');
  const [bodyType, setBodyType] = useState('Sedan');
  const [transmission, setTransmission] = useState('Automatic');
  const [fuelType, setFuelType] = useState('Gasoline');
  const [exteriorColor, setExteriorColor] = useState('');
  const [interiorColor, setInteriorColor] = useState('');
  const [engine, setEngine] = useState('');
  const [features, setFeatures] = useState('');
  const [status, setStatus] = useState('Active');
  const [imagesArray, setImagesArray] = useState([]);

  // Storefront Designer Form States
  const [dealershipName, setDealershipName] = useState('');
  const [tagline, setTagline] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');

  // Bulk Importer States
  const [bulkInput, setBulkInput] = useState('');
  const [bulkFileType, setBulkFileType] = useState('csv');

  // Load existing storefront config into form
  useEffect(() => {
    if (user?.storefrontConfig) {
      setDealershipName(user.storefrontConfig.dealershipName || '');
      setTagline(user.storefrontConfig.tagline || '');
      setLogoUrl(user.storefrontConfig.logoUrl || '');
      setBannerUrl(user.storefrontConfig.bannerUrl || '');
      setBusinessHours(user.storefrontConfig.businessHours || '');
      setAboutText(user.storefrontConfig.aboutText || '');
      setContactNumber(user.storefrontConfig.contactNumber || '');
      setAddress(user.storefrontConfig.address || '');
    }
  }, [user]);

  // Handle storefront save
  const handleSaveStorefront = async (e) => {
    e.preventDefault();
    setBtnLoading(true);
    try {
      await updateStorefront({
        dealershipName, tagline, logoUrl, bannerUrl, businessHours, aboutText, contactNumber, address
      });
      alert('Agency virtual storefront configuration saved successfully!');
    } catch (err) {
      alert('Failed to configure storefront: ' + err.message);
    } finally {
      setBtnLoading(false);
    }
  };

  // Load agent listings
  useEffect(() => {
    if (activeTab === 'ads') {
      fetchMyListings();
    }
  }, [activeTab]);

  const fetchMyListings = async () => {
    setBtnLoading(true);
    try {
      const response = await apiClient.get('/vehicles', { params: { limit: 100 } });
      const personalListings = response.data.vehicles.filter(v => v.seller?._id === user?._id);
      setMyListings(personalListings);
    } catch (err) {
      console.error(err.message || 'Failed to load personal listings');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagesArray(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeUploadedImage = (index) => {
    setImagesArray(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setBtnLoading(true);
    
    const finalImages = imagesArray.length > 0 ? imagesArray : ['https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'];

    const payload = {
      title, make, model, year: Number(year), price: Number(price), mileage: Number(mileage),
      bodyType, transmission, fuelType, exteriorColor, interiorColor, engine, status,
      features: features.split(',').map(f => f.trim()).filter(f => f !== ''),
      images: finalImages
    };

    try {
      if (editListingId) {
        await apiClient.put(`/vehicles/${editListingId}`, payload);
      } else {
        await apiClient.post('/vehicles', payload);
      }
      
      resetForm();
      fetchMyListings();
      if (refresh) refresh();
    } catch (err) {
      alert(err.message || 'Listing transaction failed.');
    } finally {
      setBtnLoading(false);
    }
  };

  const startEdit = (listing) => {
    setEditListingId(listing._id);
    setTitle(listing.title);
    setMake(listing.make);
    setModel(listing.model);
    setYear(listing.year);
    setPrice(listing.price);
    setMileage(listing.mileage);
    setBodyType(listing.bodyType);
    setTransmission(listing.transmission);
    setFuelType(listing.fuelType);
    setExteriorColor(listing.exteriorColor);
    setInteriorColor(listing.interiorColor);
    setEngine(listing.engine || '');
    setFeatures(listing.features?.join(', ') || '');
    setStatus(listing.status);
    setImagesArray(listing.images || []);
    setShowAddForm(true);
  };

  const handleDelete = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await apiClient.delete(`/vehicles/${listingId}`);
      fetchMyListings();
      if (refresh) refresh();
    } catch (err) {
      alert('Failed to delete listing: ' + err.message);
    }
  };

  const handleUpdateStatus = async (listingId, newStatus) => {
    try {
      await apiClient.put(`/vehicles/${listingId}`, { status: newStatus });
      fetchMyListings();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const resetForm = () => {
    setEditListingId(null);
    setTitle(''); setMake(''); setModel(''); setYear(''); setPrice(''); setMileage('');
    setExteriorColor(''); setInteriorColor(''); setEngine(''); setFeatures('');
    setBodyType('Sedan'); setTransmission('Automatic'); setFuelType('Gasoline');
    setStatus('Active');
    setImagesArray([]);
    setShowAddForm(false);
  };

  // Paste mock spreadsheet templates
  const pasteTemplate = () => {
    if (bulkFileType === 'csv') {
      const csvTemplate = `title,make,model,year,price,mileage,bodyType,transmission,fuelType,exteriorColor,interiorColor,engine,drivetrain,features,specs_horsepower,specs_torque,specs_fuelEconomyCity,specs_fuelEconomyHighway,specs_safetyRating,specs_dimensions,specs_cargoVolume,images
"2023 Porsche Taycan 4S",Porsche,Taycan,2023,104000,3200,Sedan,Automatic,Electric,Jet Black Metallic,Chalk Leather,Single-Speed Automatic,AWD,Sport Chrono Package;Panoramic Roof;Porsche Active Suspension,522,472,79,80,N/A,195″ L x 77″ W x 54″ H,14.3 cu.ft.,https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800
"2022 Chevrolet Corvette Stingray 3LT",Chevrolet,Corvette,2022,69900,14000,Coupe,Automatic,Gasoline,Rapid Blue,Sky Cool Gray,6.2L V8 DI,RWD,Z51 Performance Package;Performance Data Recorder;GT2 Bucket Seats,495,470,16,24,Not Rated,182″ L x 76″ W x 49″ H,12.6 cu.ft.,https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800`;
      setBulkInput(csvTemplate);
    } else {
      const jsonTemplate = `[
  {
    "title": "2021 Audi e-tron GT Premium Plus",
    "make": "Audi",
    "model": "e-tron GT",
    "year": 2021,
    "price": 62500,
    "mileage": 18500,
    "bodyType": "Sedan",
    "transmission": "Automatic",
    "fuelType": "Electric",
    "exteriorColor": "Kemora Gray Metallic",
    "interiorColor": "Black Leather",
    "engine": "Dual E-Motor",
    "drivetrain": "AWD",
    "features": ["Matrix LED Headlights", "Bang & Olufsen 3D Sound", "Adaptive Air Suspension"],
    "specs_horsepower": 469,
    "specs_torque": 464,
    "specs_fuelEconomyCity": 81,
    "specs_fuelEconomyHighway": 83,
    "images": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800"
  }
]`;
      setBulkInput(jsonTemplate);
    }
  };

  // Handle bulk spreadsheet upload
  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkInput.trim()) {
      alert('Please paste or load spreadsheet data first');
      return;
    }
    setBtnLoading(true);
    try {
      const response = await apiClient.post('/agents/bulk-load', {
        fileContent: bulkInput,
        fileType: bulkFileType
      });
      alert(response.data.message || 'Bulk inventory loaded successfully!');
      setBulkInput('');
      refresh(); // Reload analytics CTR counters
    } catch (err) {
      alert('Failed to load batch inventory: ' + err.message);
    } finally {
      setBtnLoading(false);
    }
  };

  // Custom SVG Chart Drawer
  const renderSVGChart = (timeline) => {
    if (!timeline || timeline.length === 0) {
      return (
        <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          Accumulating marketplace metrics...
        </div>
      );
    }

    const width = 600;
    const height = 220;
    const padding = 35;
    
    const maxImp = Math.max(...timeline.map(m => m.impressions || 10), 10);
    const maxClick = Math.max(...timeline.map(m => m.clicks || 5), 5);
    const maxVal = Math.max(maxImp, maxClick);

    const pointsImpression = [];
    const pointsClicks = [];

    const spacing = (width - padding * 2) / Math.max(1, timeline.length - 1);
    
    timeline.forEach((m, idx) => {
      const x = padding + idx * spacing;
      
      const yImp = (height - padding) - ((m.impressions || 0) / maxVal) * (height - padding * 2);
      const yClick = (height - padding) - ((m.clicks || 0) / maxVal) * (height - padding * 2);
      
      pointsImpression.push(`${x},${yImp}`);
      pointsClicks.push(`${x},${yClick}`);
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', padding: '10px' }}>
        <defs>
          <linearGradient id="glowImp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.0"/>
          </linearGradient>
          <linearGradient id="glowClick" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0"/>
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(0,0,0,0.04)" />
        <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="rgba(0,0,0,0.04)" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(0,0,0,0.08)" />

        {/* Impression Shaded Area */}
        <polygon 
          points={`${padding},${height - padding} ${pointsImpression.join(' ')} ${width - padding},${height - padding}`}
          fill="url(#glowImp)"
        />

        {/* Clicks Shaded Area */}
        <polygon 
          points={`${padding},${height - padding} ${pointsClicks.join(' ')} ${width - padding},${height - padding}`}
          fill="url(#glowClick)"
        />

        {/* Impression Line */}
        <polyline
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="3"
          points={pointsImpression.join(' ')}
        />

        {/* Clicks Line */}
        <polyline
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3"
          points={pointsClicks.join(' ')}
        />

        {/* Nodes and texts */}
        {timeline.map((m, idx) => {
          const x = padding + idx * spacing;
          const yImp = (height - padding) - ((m.impressions || 0) / maxVal) * (height - padding * 2);
          const yClick = (height - padding) - ((m.clicks || 0) / maxVal) * (height - padding * 2);

          return (
            <g key={idx}>
              <circle cx={x} cy={yImp} r="4" fill="var(--secondary)" stroke="#fff" strokeWidth="1" />
              <circle cx={x} cy={yClick} r="4" fill="var(--primary)" stroke="#fff" strokeWidth="1" />
              
              <text x={x} y={height - 12} fill="var(--text-secondary)" fontSize="9" textAnchor="middle" fontFamily="var(--font-primary)">
                {m.name}
              </text>
            </g>
          );
        })}

        {/* Left Y Axis Numbers */}
        <text x={10} y={padding + 5} fill="var(--text-secondary)" fontSize="8">{Math.round(maxVal)}</text>
        <text x={10} y={height / 2 + 3} fill="var(--text-secondary)" fontSize="8">{Math.round(maxVal / 2)}</text>
        <text x={10} y={height - padding + 2} fill="var(--text-secondary)" fontSize="8">0</text>
      </svg>
    );
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }} className="dealer-layout">
      
      {/* Sidebar navigation */}
      <aside className="glass-panel" style={{ padding: '1.25rem', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderBottom: '1px solid var(--border-glass)', marginBottom: '8px' }}>
          <Store size={18} color="var(--primary)" />
          <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>Agent Control</span>
        </div>

        <button
          onClick={() => setActiveTab('analytics')}
          style={{
            background: activeTab === 'analytics' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'analytics' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem'
          }}
        >
          Analytics Dashboard
        </button>

        <button
          onClick={() => setActiveTab('crm-pipeline')}
          style={{
            background: activeTab === 'crm-pipeline' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'crm-pipeline' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem'
          }}
        >
          Sales CRM Pipeline
        </button>

        <button
          onClick={() => setActiveTab('ads')}
          style={{
            background: activeTab === 'ads' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'ads' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem'
          }}
        >
          Single Ad Manager
        </button>

        <button
          onClick={() => setActiveTab('bulk-loader')}
          style={{
            background: activeTab === 'bulk-loader' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'bulk-loader' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem'
          }}
        >
          Bulk Inventory Loader
        </button>

        <button
          onClick={() => setActiveTab('storefront-designer')}
          style={{
            background: activeTab === 'storefront-designer' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'storefront-designer' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem'
          }}
        >
          Storefront Configurator
        </button>
      </aside>

      {/* Main workspace container */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowX: 'hidden' }}>
        
        {/* Tab 0: CRM Pipeline */}
        {activeTab === 'crm-pipeline' && (
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Users size={24} color="var(--primary)" />
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>Sales Pipeline CRM</h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Drag and drop leads through your sales funnel</span>
              </div>
            </div>
            <LeadKanbanBoard />
          </div>
        )}

        {/* Tab 1: Live Analytics */}
        {activeTab === 'analytics' && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Analytics Dashboard</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track impressions, leads, and conversions rates</p>
              </div>
              
              <button onClick={refresh} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem' }} title="Refresh metrics">
                <RefreshCw size={14} />
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>Calculating aggregates & CTR conversions...</p>
              </div>
            ) : error ? (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                
                {/* Metric Summary Matrix Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }} className="grid-analytics-cards">
                  <div className="glass-card-interactive" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.7)', textAlign: 'center', cursor: 'pointer' }}>
                    <div style={{ display: 'inline-flex', padding: '6px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.1)', marginBottom: '8px' }}>
                      <Eye size={18} color="var(--secondary)" />
                    </div>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Ad Impressions</span>
                    <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
                      {analyticsData.summary.impressions?.toLocaleString()}
                    </strong>
                  </div>
                  <div className="glass-card-interactive" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.7)', textAlign: 'center', cursor: 'pointer' }}>
                    <div style={{ display: 'inline-flex', padding: '6px', borderRadius: '50%', background: 'rgba(217, 119, 6, 0.1)', marginBottom: '8px' }}>
                      <MousePointer size={18} color="var(--primary)" />
                    </div>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Lead Clicks</span>
                    <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
                      {analyticsData.summary.clicks?.toLocaleString()}
                    </strong>
                  </div>
                  <div className="glass-card-interactive" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.7)', textAlign: 'center', cursor: 'pointer' }}>
                    <div style={{ display: 'inline-flex', padding: '6px', borderRadius: '50%', background: 'rgba(5, 150, 105, 0.1)', marginBottom: '8px' }}>
                      <TrendingUp size={18} color="var(--success)" />
                    </div>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Lead Inquiries</span>
                    <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
                      {analyticsData.summary.leads?.toLocaleString()}
                    </strong>
                  </div>
                  <div className="glass-card-interactive" style={{ padding: '1.25rem', background: 'rgba(217, 119, 6, 0.15)', border: '1px solid var(--primary)', textAlign: 'center', cursor: 'pointer' }}>
                    <div style={{ display: 'inline-flex', padding: '6px', borderRadius: '50%', background: 'rgba(217, 119, 6, 0.2)', marginBottom: '8px' }}>
                      <Sparkles size={18} color="var(--primary)" />
                    </div>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Monthly CTR</span>
                    <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
                      {analyticsData.summary.ctr}%
                    </strong>
                  </div>
                </div>

                {/* Timeline Graph */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2rem' }} className="grid-charts-layouts">
                  
                  {/* Monthly CTR Line Chart */}
                  <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                      <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>Traffic & CTR Analytics Timeline</h4>
                      
                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <div style={{ width: '8px', height: '8px', background: 'var(--secondary)', borderRadius: '50%' }}></div>
                          <span style={{ color: 'var(--text-secondary)' }}>Impressions</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <div style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%' }}></div>
                          <span style={{ color: 'var(--text-secondary)' }}>Clicks</span>
                        </div>
                      </div>
                    </div>
                    
                    {renderSVGChart(analyticsData.timeline)}
                  </div>

                  {/* Device share breakdown */}
                  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h4 style={{ fontSize: '1.05rem' }}>Impression Device split</h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '0.5rem' }}>
                      {analyticsData.devices?.map((item, idx) => (
                        <div key={idx}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                            <span style={{ textTransform: 'capitalize' }}>{item.name || 'Unknown'}</span>
                            <strong style={{ color: 'var(--text-primary)' }}>{item.value} ({Math.round(item.value / (analyticsData.summary.impressions || 1) * 100)}%)</strong>
                          </div>
                          <div style={{ height: '6px', background: 'rgba(0,0,0,0.02)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', background: idx === 0 ? 'var(--primary)' : idx === 1 ? 'var(--secondary)' : 'var(--text-muted)', width: `${Math.round(item.value / (analyticsData.summary.impressions || 1) * 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Top Listings metrics */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>Top Performing Listings</h4>
                  
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-secondary)' }}>
                          <th style={{ padding: '10px 12px' }}>Vehicle Name</th>
                          <th style={{ padding: '10px 12px' }}>Price</th>
                          <th style={{ padding: '10px 12px' }}>Views</th>
                          <th style={{ padding: '10px 12px' }}>Clicks</th>
                          <th style={{ padding: '10px 12px' }}>CTR</th>
                          <th style={{ padding: '10px 12px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analyticsData.topPerforming?.map((veh) => {
                          const ctrRate = veh.views > 0 ? (veh.clicks / veh.views) * 100 : 0;
                          return (
                            <tr key={veh._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.02)' }}>
                              <td style={{ padding: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{veh.title}</td>
                              <td style={{ padding: '12px' }}>${veh.price?.toLocaleString()}</td>
                              <td style={{ padding: '12px' }}>{veh.views}</td>
                              <td style={{ padding: '12px' }}>{veh.clicks}</td>
                              <td style={{ padding: '12px', color: 'var(--primary)', fontWeight: '600' }}>{Math.round(ctrRate * 10) / 10}%</td>
                              <td style={{ padding: '12px' }}>
                                <span className={`badge ${veh.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>{veh.status}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* Tab: Single Ad Manager */}
        {activeTab === 'ads' && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Single Ad Manager</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Create and manage your automotive marketplace listings</p>
              </div>
              
              {!showAddForm && (
                <button onClick={() => setShowAddForm(true)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  <Plus size={16} />
                  Post New Ad
                </button>
              )}
            </div>

            {/* List Ads */}
            {!showAddForm ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {btnLoading && myListings.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading your listings...
                  </div>
                ) : myListings.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No vehicle listings found. Click "Post New Ad" to list your first car!
                  </div>
                ) : (
                  myListings.map(listing => (
                    <div 
                      key={listing._id} 
                      className="glass-panel" 
                      style={{ 
                        padding: '1rem 1.5rem', 
                        display: 'grid', 
                        gridTemplateColumns: '80px 1fr 150px 180px', 
                        alignItems: 'center', 
                        gap: '1.5rem', 
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid rgba(255,255,255,0.05)'
                      }}
                    >
                      <div style={{ height: '55px', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <img src={listing.images?.[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      
                      <div>
                        <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{listing.title}</h4>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {listing.year} • {listing.mileage?.toLocaleString()} mi • ${listing.price?.toLocaleString()}
                        </span>
                      </div>

                      {/* Status selectors */}
                      <div>
                        <select
                          className="input-field"
                          value={listing.status}
                          onChange={(e) => handleUpdateStatus(listing._id, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.8rem',
                            width: 'auto',
                            borderColor: listing.status === 'Active' ? 'var(--success)' : 
                                         listing.status === 'Pending' ? 'var(--primary)' : 'var(--text-muted)',
                            color: 'var(--text-primary)',
                            background: 'var(--bg-slate)'
                          }}
                        >
                          <option value="Active">Active</option>
                          <option value="Pending">Pending</option>
                          <option value="Expired">Expired</option>
                        </select>
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => navigate(`/vehicle/${listing._id}`)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }} title="View details">
                          <Eye size={12} />
                        </button>
                        <button onClick={() => startEdit(listing)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }} title="Edit Listing">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDelete(listing._id)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem', color: '#f87171' }} title="Delete Listing">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              // Add/Edit Form
              <form onSubmit={handleCreateOrUpdate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Listing Title</label>
                  <input type="text" className="input-field" placeholder="e.g. 2021 BMW M3 Competition" value={title} onChange={(e)=>setTitle(e.target.value)} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Make</label>
                  <input type="text" className="input-field" placeholder="e.g. BMW" value={make} onChange={(e)=>setMake(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Model</label>
                  <input type="text" className="input-field" placeholder="e.g. 3 Series" value={model} onChange={(e)=>setModel(e.target.value)} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Year</label>
                  <input type="number" className="input-field" placeholder="e.g. 2021" value={year} onChange={(e)=>setYear(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Price ($)</label>
                  <input type="number" className="input-field" placeholder="e.g. 68000" value={price} onChange={(e)=>setPrice(e.target.value)} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Mileage (mi)</label>
                  <input type="number" className="input-field" placeholder="e.g. 15000" value={mileage} onChange={(e)=>setMileage(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Engine Specification</label>
                  <input type="text" className="input-field" placeholder="e.g. 3.0L Twin-Turbo Flat-6" value={engine} onChange={(e)=>setEngine(e.target.value)} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Body Style</label>
                  <select className="input-field" value={bodyType} onChange={(e)=>setBodyType(e.target.value)}>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Convertible">Convertible</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Wagon">Wagon</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Transmission</label>
                  <select className="input-field" value={transmission} onChange={(e)=>setTransmission(e.target.value)}>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="CVT">CVT</option>
                    <option value="Dual-Clutch">Dual-Clutch</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Fuel Type</label>
                  <select className="input-field" value={fuelType} onChange={(e)=>setFuelType(e.target.value)}>
                    <option value="Gasoline">Gasoline</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Plug-in Hybrid">Plug-in Hybrid</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Listing Status</label>
                  <select className="input-field" value={status} onChange={(e)=>setStatus(e.target.value)}>
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Exterior Color</label>
                  <input type="text" className="input-field" placeholder="e.g. Mineral Gray" value={exteriorColor} onChange={(e)=>setExteriorColor(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Interior Color</label>
                  <input type="text" className="input-field" placeholder="e.g. Orange Leather" value={interiorColor} onChange={(e)=>setInteriorColor(e.target.value)} required />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Upload Vehicle Images</label>
                  
                  <div style={{ 
                    border: '2px dashed var(--border-glass)', 
                    borderRadius: '10px', 
                    padding: '1.5rem', 
                    textAlign: 'center', 
                    background: 'rgba(0,0,0,0.1)', 
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseEnter={(e)=>e.currentTarget.style.borderColor='var(--primary)'}
                  onMouseLeave={(e)=>e.currentTarget.style.borderColor='var(--border-glass)'}
                  >
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: '100%', 
                        opacity: 0, 
                        cursor: 'pointer' 
                      }} 
                    />
                    <UploadCloud size={32} color="var(--primary)" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>Drag & Drop files here or click to browse</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>PNG, JPG, WEBP up to 5MB per file</p>
                  </div>

                  {/* Previews Grid */}
                  {imagesArray.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '10px', marginTop: '1rem' }}>
                      {imagesArray.map((img, idx) => (
                        <div key={idx} style={{ position: 'relative', height: '60px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                          <img src={img} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <button 
                            type="button" 
                            onClick={() => removeUploadedImage(idx)}
                            style={{ 
                              position: 'absolute', 
                              top: '2px', 
                              right: '2px', 
                              background: 'rgba(239, 68, 68, 0.8)', 
                              color: '#fff', 
                              border: 'none', 
                              borderRadius: '50%', 
                              width: '16px', 
                              height: '16px', 
                              fontSize: '0.65rem', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Installed Features (comma separated list)</label>
                  <input type="text" className="input-field" placeholder="Sunroof, Heated Seats, Backup Camera, Head-Up Display" value={features} onChange={(e)=>setFeatures(e.target.value)} />
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="submit" className="btn-primary" disabled={btnLoading} style={{ width: '150px' }}>
                    {editListingId ? 'Save Edits' : 'Publish Ad'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Bulk Inventory Loader */}
        {activeTab === 'bulk-loader' && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Bulk Inventory Loader</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Upload batch listings using standard CSV or JSON spreadsheets</p>
              </div>

              <button type="button" onClick={pasteTemplate} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.82rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                <FileSpreadsheet size={14} />
                Load Mock Template
              </button>
            </div>

            <form onSubmit={handleBulkUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Sheet Format</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="radio" checked={bulkFileType === 'csv'} onChange={() => { setBulkFileType('csv'); setBulkInput(''); }} style={{ accentColor: 'var(--primary)' }} />
                    <span>CSV (Comma Separated Values)</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="radio" checked={bulkFileType === 'json'} onChange={() => { setBulkFileType('json'); setBulkInput(''); }} style={{ accentColor: 'var(--primary)' }} />
                    <span>JSON (JavaScript Object Array)</span>
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Spreadsheet Plain Text</label>
                <textarea
                  className="input-field"
                  placeholder={bulkFileType === 'csv' ? 'title,make,model,year,price,mileage...' : '[{"title": "2023 Taycan", "make": "Porsche"}]'}
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  style={{ minHeight: '220px', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: '1.4' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button type="submit" className="btn-primary" disabled={btnLoading} style={{ padding: '12px 28px' }}>
                  <UploadCloud size={18} />
                  {btnLoading ? 'Importing listings...' : 'Bulk Import Sheet'}
                </button>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <AlertCircle size={12} />
                  <span>Clicking import logs lead events on vehicles.</span>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Tab 3: Storefront Configurator */}
        {activeTab === 'storefront-designer' && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>Public Virtual Storefront Designer</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2.5rem' }}>Configure storefront details shown to buyers on vehicle spec profiles</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2.5rem' }} className="grid-storefront-split">
              {/* Form Side */}
              <form onSubmit={handleSaveStorefront} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Agency Name</label>
                  <input type="text" className="input-field" value={dealershipName} onChange={(e)=>setDealershipName(e.target.value)} placeholder="e.g. Apex Performance Imports" required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Agency Tagline</label>
                  <input type="text" className="input-field" placeholder="Premium Vehicles, Unmatched Service" value={tagline} onChange={(e)=>setTagline(e.target.value)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Logo Image URL</label>
                    <input type="url" className="input-field" placeholder="https://example.com/logo.png" value={logoUrl} onChange={(e)=>setLogoUrl(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Banner Image URL</label>
                    <input type="url" className="input-field" placeholder="https://example.com/banner.jpg" value={bannerUrl} onChange={(e)=>setBannerUrl(e.target.value)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Contact Phone</label>
                    <input type="text" className="input-field" value={contactNumber} onChange={(e)=>setContactNumber(e.target.value)} placeholder="e.g. +1 (555) 019-2834" required />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Business Hours</label>
                    <input type="text" className="input-field" value={businessHours} onChange={(e)=>setBusinessHours(e.target.value)} placeholder="e.g. Mon-Fri 9AM - 6PM" required />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Address</label>
                  <input type="text" className="input-field" value={address} onChange={(e)=>setAddress(e.target.value)} placeholder="e.g. 100 Auto Plaza, Los Angeles, CA" required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>About Description</label>
                  <textarea className="input-field" value={aboutText} onChange={(e)=>setAboutText(e.target.value)} placeholder="Use this area to describe your business history, inventory specialization, and target customer care metrics..." style={{ minHeight: '120px' }} />
                </div>

                <button type="submit" className="btn-primary glow-hover" disabled={btnLoading} style={{ marginTop: '0.5rem' }}>
                  {btnLoading ? 'Saving config...' : 'Save Virtual Storefront Config'}
                </button>
              </form>

              {/* Preview Side */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <span style={{ width: '8px', height: '8px', background: '#059669', borderRadius: '50%', display: 'inline-block' }}></span>
                  <span>Live Storefront Preview</span>
                </div>

                {/* Mock Card Preview Container */}
                <div className="glass-panel" style={{ overflow: 'hidden', padding: 0, border: '1px solid var(--border-glass)', background: 'rgba(255,255,255,0.4)', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
                  
                  {/* Banner image or fallback gradient */}
                  <div style={{ 
                    height: '110px', 
                    background: bannerUrl ? `url(${bannerUrl}) center/cover no-repeat` : 'linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%)', 
                    position: 'relative' 
                  }}>
                    {!bannerUrl && (
                      <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(15, 23, 42, 0.45)', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
                        Default Gradient Banner
                      </div>
                    )}
                  </div>

                  {/* Logo avatar */}
                  <div style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '50%', 
                    border: '3px solid #fff', 
                    background: logoUrl ? `url(${logoUrl}) center/cover no-repeat` : 'var(--bg-slate)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    marginTop: '-30px', 
                    marginLeft: '1.5rem', 
                    position: 'relative', 
                    zIndex: 5,
                    boxShadow: '0 4px 8px rgba(0,0,0,0.08)'
                  }}>
                    {!logoUrl && (
                      <Store size={22} color="var(--primary)" />
                    )}
                  </div>

                  {/* Mock content */}
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                          {dealershipName || 'Apex Performance Motors'}
                        </h4>
                        <span className="badge badge-success" style={{ fontSize: '0.62rem', padding: '2px 6px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <ShieldCheck size={10} /> Verified Partner
                        </span>
                      </div>
                      
                      <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        "{tagline || 'Premium Vehicles, Unmatched Service'}"
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem', color: 'var(--text-secondary)', borderTop: '1px solid rgba(0,0,0,0.03)', borderBottom: '1px solid rgba(0,0,0,0.03)', padding: '10px 0' }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--text-primary)', width: '75px' }}>Hours:</strong>
                        <span>{businessHours || 'Mon - Fri: 9:00 AM - 6:00 PM'}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--text-primary)', width: '75px' }}>Phone:</strong>
                        <span style={{ color: 'var(--secondary)', fontWeight: '600' }}>{contactNumber || '+1 (555) 019-2834'}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--text-primary)', width: '75px' }}>Address:</strong>
                        <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{address || '100 Auto Plaza, Los Angeles, CA'}</span>
                      </div>
                    </div>

                    <div>
                      <h5 style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: '700', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.02em' }}>About Us</h5>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.5', maxHeight: '90px', overflowY: 'auto' }}>
                        {aboutText || 'Use the configuration form on the left to write a custom description about your automotive inventory, financing specials, and service standards. Your description will dynamically align here in real time.'}
                      </p>
                    </div>

                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(0,0,0,0.01)', border: '1px dashed var(--border-glass)', borderRadius: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <Sparkles size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    <strong>Note:</strong> Previews update instantly on-the-fly as you edit key parameters. Press "Save Virtual Storefront Config" to publish the live configurations to buyers viewing your vehicle listing profiles.
                  </span>
                </div>

              </div>
            </div>

          </div>
        )}

      </main>

    </div>
  );
};

export default AgentSuite;
