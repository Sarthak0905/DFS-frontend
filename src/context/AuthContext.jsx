import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('dfa_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setUser(res.data.user);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, secretCode) => {
    const payload = { email, password };
    if (secretCode) payload.secretCode = secretCode;

    const res = await authAPI.login(payload);
    const { token: newToken, user: userData } = res.data;

    localStorage.setItem('dfa_token', newToken);
    localStorage.setItem('dfa_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);

    return res.data;
  };

  const register = async (data) => {
    const res = await authAPI.register(data);
    const { token: newToken, user: userData } = res.data;

    localStorage.setItem('dfa_token', newToken);
    localStorage.setItem('dfa_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);

    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('dfa_token');
    localStorage.removeItem('dfa_user');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (data) => {
    const res = await authAPI.updateProfile(data);
    setUser(res.data.user);
    return res.data;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    login,
    register,
    logout,
    updateProfile,
    refreshProfile: fetchProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
