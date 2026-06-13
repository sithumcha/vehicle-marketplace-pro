import { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/apiClient';

export const useAgentAnalytics = () => {
  const [data, setData] = useState({
    summary: { impressions: 0, clicks: 0, leads: 0, ctr: 0 },
    timeline: [],
    topPerforming: [],
    devices: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/analytics/dashboard');
      setData(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const recordLeadTrigger = async (vehicleId) => {
    try {
      await apiClient.post('/analytics/lead-click', { vehicleId });
      return true;
    } catch (err) {
      console.error('Failed to log lead analytics click', err);
      return false;
    }
  };

  return {
    analyticsData: data,
    loading,
    error,
    refresh: fetchAnalytics,
    recordLeadTrigger
  };
};

export default useAgentAnalytics;
