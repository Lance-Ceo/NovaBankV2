import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('novabank_token'));
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState('USD'); // Supports visual USD toggle

  // Fetch user profile and accounts
  const loadSessionData = async (authToken) => {
    try {
      setLoading(true);
      // Fetch profile
      const profile = await api.get('/api/users/profile');
      setUser(profile);
      
      // Fetch user's accounts
      const accountsRes = await api.get(`/api/accounts/user/${profile.id}`);
      setAccounts(accountsRes.accounts || []);
    } catch (err) {
      console.error('Session load failed:', err);
      // If unauthorized/expired token, clear session
      if (err.status === 401 || err.status === 403) {
        handleLogoutState();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutState = () => {
    localStorage.removeItem('novabank_token');
    setToken(null);
    setUser(null);
    setAccounts([]);
    setLoading(false);
  };

  // Run on mount or when token changes
  useEffect(() => {
    if (token) {
      loadSessionData(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const newToken = response.token;
      localStorage.setItem('novabank_token', newToken);
      setToken(newToken);
      return response;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Register handler
  const register = async (name, email, password, phone, address) => {
    setLoading(true);
    try {
      const response = await api.post('/api/auth/register', { name, email, password, phone, address });
      setLoading(false);
      return response;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      if (token) {
        await api.post('/api/auth/logout');
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      handleLogoutState();
    }
  };

  // Refresh user accounts from database
  const refreshAccounts = async () => {
    if (!user) return;
    try {
      const accountsRes = await api.get(`/api/accounts/user/${user.id}`);
      setAccounts(accountsRes.accounts || []);
    } catch (err) {
      console.error('Failed to refresh accounts:', err);
    }
  };

  // Refresh profile details
  const refreshProfile = async () => {
    try {
      const profile = await api.get('/api/users/profile');
      setUser(profile);
    } catch (err) {
      console.error('Failed to refresh profile:', err);
    }
  };

  // Create new account
  const createAccount = async (accountType) => {
    try {
      const response = await api.post('/api/accounts', { account_type: accountType });
      await refreshAccounts();
      return response;
    } catch (err) {
      console.error('Account creation failed:', err);
      throw err;
    }
  };

  const value = {
    user,
    accounts,
    token,
    loading,
    currency,
    setCurrency,
    login,
    register,
    logout,
    refreshAccounts,
    refreshProfile,
    createAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
