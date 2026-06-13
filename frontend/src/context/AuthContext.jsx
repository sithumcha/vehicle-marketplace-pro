import React, { createContext, useState, useEffect, useContext } from 'react';
import apiClient from '../services/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user from local storage on mount
  useEffect(() => {
    const loadStoredUser = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Refresh user profile details from server
          const response = await apiClient.get('/auth/me');
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        } catch (err) {
          console.error('Failed to load user profile on mount', err);
          logout();
        }
      }
      setLoading(false);
    };

    loadStoredUser();
  }, []);

  // Standard Login
  const login = async (email, password) => {
    setError(null);
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      
      // If MFA is required, we don't log in immediately but pass this to component
      if (response.data.mfaRequired) {
        return { mfaRequired: true, userId: response.data.userId };
      }
      
      const { token, ...userData } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Verify and complete MFA login
  const verifyMFALogin = async (code, userId) => {
    setError(null);
    try {
      const response = await apiClient.post('/auth/mfa/verify', { code, userId });
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Register
  const register = async (name, email, password, role) => {
    setError(null);
    try {
      const response = await apiClient.post('/auth/register', { name, email, password, role });
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Setup MFA Secret and QR Code
  const getMFASetupData = async () => {
    try {
      const response = await apiClient.post('/auth/mfa/setup');
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Verify and enable MFA for active user session
  const enableMFA = async (code) => {
    try {
      const response = await apiClient.post('/auth/mfa/verify', { code });
      
      // Fetch fresh user profile containing true mfaEnabled flag
      const freshUser = await apiClient.get('/auth/me');
      localStorage.setItem('user', JSON.stringify(freshUser.data));
      setUser(freshUser.data);
      return freshUser.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Disable MFA
  const disableMFA = async () => {
    try {
      const response = await apiClient.post('/auth/mfa/disable');
      
      // Fetch fresh user profile containing false mfaEnabled flag
      const freshUser = await apiClient.get('/auth/me');
      localStorage.setItem('user', JSON.stringify(freshUser.data));
      setUser(freshUser.data);
      return freshUser.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update agent storefront details
  const updateStorefront = async (configData) => {
    try {
      const response = await apiClient.put('/auth/storefront', configData);
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update profile details (name and email)
  const updateProfile = async (profileData) => {
    try {
      const response = await apiClient.put('/auth/profile', profileData);
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update account password securely
  const updatePassword = async (passwordData) => {
    try {
      const response = await apiClient.put('/auth/password', passwordData);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Refresh profile
  const refreshProfile = async () => {
    try {
      const response = await apiClient.get('/auth/me');
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      login,
      verifyMFALogin,
      register,
      logout,
      getMFASetupData,
      enableMFA,
      disableMFA,
      updateStorefront,
      updateProfile,
      updatePassword,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
