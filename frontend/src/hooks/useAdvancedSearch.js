import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../services/apiClient';

export const useAdvancedSearch = (initialParams = {}) => {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [facets, setFacets] = useState({ makes: [], bodyTypes: [], transmissions: [], fuelTypes: [], features: [] });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  
  const [params, setParams] = useState(() => {
    return {
      q: searchParams.get('q') || '',
      make: searchParams.get('make') || '',
      model: searchParams.get('model') || '',
      bodyType: searchParams.get('bodyType') || '',
      transmission: searchParams.get('transmission') || '',
      fuelType: searchParams.get('fuelType') || '',
      features: searchParams.get('features') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minYear: searchParams.get('minYear') || '',
      maxYear: searchParams.get('maxYear') || '',
      minMileage: searchParams.get('minMileage') || '',
      maxMileage: searchParams.get('maxMileage') || '',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      order: searchParams.get('order') || 'desc',
      page: Number(searchParams.get('page') || '1'),
      limit: 12,
      ...initialParams
    };
  });


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResults = useCallback(async (currentParams) => {
    setLoading(true);
    setError(null);
    try {
      // Build clean query object (omit empty string parameters)
      const cleanParams = {};
      Object.keys(currentParams).forEach(key => {
        if (currentParams[key] !== '' && currentParams[key] !== null && currentParams[key] !== undefined) {
          cleanParams[key] = currentParams[key];
        }
      });

      const response = await apiClient.get('/vehicles', { params: cleanParams });
      
      setResults(response.data.vehicles || []);
      setTotal(response.data.total || 0);
      setPages(response.data.pages || 1);
      setCurrentPage(response.data.currentPage || 1);
      setFacets(response.data.facets || { makes: [], bodyTypes: [], transmissions: [], fuelTypes: [], features: [] });
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch when params change
  useEffect(() => {
    fetchResults(params);
  }, [params, fetchResults]);

  const updateParam = (key, value) => {
    setParams(prev => {
      if (prev[key] === value) return prev; // Bail out if unchanged
      return {
        ...prev,
        [key]: value,
        page: key === 'page' ? value : 1 // Reset page on filter changes
      };
    });
  };

  const updateMultipleParams = (newParams) => {
    setParams(prev => {
      let hasChanges = false;
      for (const key in newParams) {
        if (prev[key] !== newParams[key]) {
          hasChanges = true;
          break;
        }
      }
      if (!hasChanges) return prev; // Bail out if unchanged
      
      return {
        ...prev,
        ...newParams,
        page: newParams.page || 1
      };
    });
  };

  const resetFilters = () => {
    setParams({
      q: '',
      make: '',
      model: '',
      bodyType: '',
      transmission: '',
      fuelType: '',
      features: '',
      minPrice: '',
      maxPrice: '',
      minYear: '',
      maxYear: '',
      minMileage: '',
      maxMileage: '',
      sortBy: 'createdAt',
      order: 'desc',
      page: 1,
      limit: 12
    });
  };

  return {
    results,
    facets,
    total,
    pages,
    currentPage,
    params,
    loading,
    error,
    updateParam,
    updateMultipleParams,
    resetFilters,
    refresh: () => fetchResults(params)
  };
};

export default useAdvancedSearch;
