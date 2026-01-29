import { createContext, useState, useEffect } from 'react';
import { authAPI } from '../api/services';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          console.log('User loaded from localStorage');
        } catch (error) {
          console.error('Error loading user:', error);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (credentials) => {
    try {
      console.log('Login attempt:', credentials.username);
      const response = await authAPI.login(credentials);
      const { user: userData, tokens } = response.data;

      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
      localStorage.setItem('user', JSON.stringify(userData));

      setUser(userData);
      console.log('Login successful:', userData.username);
      return { success: true };
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      console.log('Register attempt:', userData.username);
      const response = await authAPI.register(userData);
      const { user: newUser, tokens } = response.data;

      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
      localStorage.setItem('user', JSON.stringify(newUser));

      setUser(newUser);
      console.log('Registration successful:', newUser.username);
      return { success: true };
    } catch (error) {
      console.error('Registration failed:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    console.log('Logging out user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  const isStudent = () => user?.role === 'student';
  const isManager = () => user?.role === 'manager';
  const isCurator = () => user?.role === 'curator';

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isStudent,
    isManager,
    isCurator,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
