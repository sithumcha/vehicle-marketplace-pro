import React, { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

export const LiveSearchBar = ({ value, onChange, loading }) => {
  const [searchTerm, setSearchTerm] = useState(value);

  // Debounce input to prevent spamming backend search
  useEffect(() => {
    if (searchTerm === value) return; // Prevent firing on mount or when synced

    const delayDebounceFn = setTimeout(() => {
      onChange(searchTerm);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, value]);

  // Sync value if reset externally
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'absolute', left: '16px', top: '15px' }}>
        {loading ? (
          <Loader2 className="animate-spin" size={20} color="var(--primary)" />
        ) : (
          <Search size={20} color="var(--text-muted)" />
        )}
      </div>
      
      <input
        type="text"
        className="input-field"
        placeholder="Search by make, model, year, engine, or features..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          paddingLeft: '50px',
          paddingRight: '50px',
          fontSize: '1.05rem',
          height: '50px',
          borderRadius: '12px',
          background: 'rgba(15, 22, 38, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      />

      {searchTerm && (
        <button
          type="button"
          onClick={() => setSearchTerm('')}
          style={{
            position: 'absolute',
            right: '16px',
            top: '13px',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default LiveSearchBar;
