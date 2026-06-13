import React from 'react';
import { useAdvancedSearch } from '../hooks/useAdvancedSearch';
import { useComparison } from '../context/ComparisonContext';
import { Link, useNavigate } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import LiveSearchBar from '../components/search/LiveSearchBar';
import FacetedFilterSideBar from '../components/search/FacetedFilterSideBar';
import { Scale, ArrowUpDown, ChevronLeft, ChevronRight, Gauge, Calendar, DollarSign, Fuel, ShieldX, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/apiClient';
import VehicleCardSkeleton from '../components/layout/VehicleCardSkeleton';
import { VehicleCard } from '../components/layout/VehicleCard';
import { useToast } from '../context/ToastContext';

export const SearchPortal = () => {
  const navigate = useNavigate();
  const { 
    results, facets, total, pages, currentPage, params, loading, error, 
    updateParam, updateMultipleParams, resetFilters 
  } = useAdvancedSearch();

  const { comparisonList, addToComparison, removeFromComparison, isInComparison } = useComparison();
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [savingSearch, setSavingSearch] = React.useState(false);

  const handleSortChange = (e) => {
    const value = e.target.value;
    const [sortBy, order] = value.split(':');
    updateMultipleParams({ sortBy, order });
  };

  const handleSaveSearch = async () => {
    if (!user) {
      addToast("Please log in to save searches.", "warning");
      return;
    }
    
    const searchName = prompt("Enter a name for this search (e.g. 'Cheap Honda Civics'):");
    if (!searchName) return;

    setSavingSearch(true);
    try {
      await apiClient.post('/auth/saved-searches', {
        name: searchName,
        params: params
      });
      addToast("Search saved successfully!", "success");
    } catch (err) {
      addToast("Failed to save search: " + (err.response?.data?.message || err.message), "error");
    } finally {
      setSavingSearch(false);
    }
  };

  const handleComparisonToggle = (vehicle, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isInComparison(vehicle._id)) {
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

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Search Header */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Search Marketplace</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', width: '100%' }}>
          <LiveSearchBar 
            value={params.q} 
            onChange={(val) => updateParam('q', val)} 
            loading={loading} 
          />
        </div>
      </div>

      {/* Main Filter & Results Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 320px) 1fr', gap: '2rem' }} className="search-portal-layout">
        
        {/* Left Sidebar */}
        <aside>
          <FacetedFilterSideBar 
            params={params} 
            facets={facets} 
            updateParam={updateParam} 
            resetFilters={resetFilters} 
          />
        </aside>

        {/* Right Listing Grid */}
        <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Results Summary Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Showing <strong>{results.length}</strong> of <strong>{total}</strong> matching cars
            </span>
            
            {/* Sorting Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {user && (
                <button 
                  onClick={handleSaveSearch} 
                  disabled={savingSearch}
                  className="btn-secondary" 
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.85rem' }}
                >
                  <Save size={14} />
                  {savingSearch ? 'Saving...' : 'Save Search'}
                </button>
              )}
              <ArrowUpDown size={14} color="var(--text-muted)" />
              <select
                className="input-field"
                value={`${params.sortBy}:${params.order}`}
                onChange={handleSortChange}
                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
              >
                <option value="createdAt:desc">Newest Listings</option>
                <option value="price:asc">Price: Low to High</option>
                <option value="price:desc">Price: High to Low</option>
                <option value="year:desc">Year: Newest First</option>
                <option value="mileage:asc">Mileage: Lowest First</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--error)', border: '1px solid rgba(239,68,68,0.2)' }}>
              Failed to fetch vehicles: {error}
            </div>
          )}

          {/* Results Grid */}
          {loading ? (
            <div className="grid-marketplace">
              {Array(6).fill(0).map((_, i) => (
                <VehicleCardSkeleton key={`skeleton-${i}`} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <ShieldX size={48} color="var(--text-muted)" />
              <h3 style={{ fontSize: '1.25rem' }}>No Listings Found</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px' }}>
                We couldn't find any vehicles matching your active criteria. Try clearing search queries or expanding filters.
              </p>
              <button className="btn-secondary" onClick={resetFilters} style={{ marginTop: '0.5rem' }}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-marketplace">
              {results.map((veh) => (
                <VehicleCard key={veh._id} veh={veh} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', marginTop: '2rem' }}>
              <button
                className="btn-secondary"
                disabled={currentPage === 1}
                onClick={() => updateParam('page', currentPage - 1)}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <ChevronLeft size={16} />
                Prev
              </button>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Page <strong>{currentPage}</strong> of <strong>{pages}</strong>
              </span>
              <button
                className="btn-secondary"
                disabled={currentPage === pages}
                onClick={() => updateParam('page', currentPage + 1)}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          )}

        </main>
      </div>

      {/* Floating Comparison Tray */}
      {comparisonList.length > 0 && (
        <div 
          className="glass-panel"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '650px',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-card)',
            border: '1px solid var(--primary)',
            boxShadow: '0 8px 32px rgba(245, 158, 11, 0.2)',
            zIndex: 1000,
            borderRadius: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--primary)' }}>
              Compare Matrix ({comparisonList.length}/3)
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {comparisonList.map(item => (
                <div 
                  key={item._id} 
                  style={{ position: 'relative', width: '45px', height: '32px', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}
                  title={item.title}
                >
                  <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button 
                    onClick={() => removeFromComparison(item._id)}
                    style={{ position: 'absolute', top: 0, right: 0, padding: 0, border: 'none', background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '0.5rem', width: '12px', height: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className="btn-primary" 
              onClick={() => navigate('/compare')}
              style={{ padding: '8px 16px', fontSize: '0.8rem', height: '36px' }}
            >
              <Scale size={14} />
              Compare Now
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default SearchPortal;
