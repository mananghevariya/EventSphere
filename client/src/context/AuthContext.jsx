import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('eventsphere_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('eventsphere_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.requiresOtp) {
      toast.success(data.message || 'Verification OTP sent to your email!');
      return { requiresOtp: true, email: data.email, purpose: data.purpose };
    }
    localStorage.setItem('eventsphere_token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return { user: data.user };
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (data.requiresOtp) {
      toast.success(data.message || 'Verification OTP sent to your email!');
      return { requiresOtp: true, email: data.email, purpose: data.purpose };
    }
    localStorage.setItem('eventsphere_token', data.token);
    setUser(data.user);
    toast.success('Account created! Welcome to EventSphere.');
    return { user: data.user };
  };

  const verifyOtp = async (email, otp) => {
    const { data } = await api.post('/auth/verify-otp', { email, otp });
    localStorage.setItem('eventsphere_token', data.token);
    setUser(data.user);
    toast.success(data.message || `Welcome, ${data.user.name}!`);
    return data.user;
  };

  const resendOtp = async (email) => {
    const { data } = await api.post('/auth/resend-otp', { email });
    toast.success(data.message || 'New OTP sent!');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('eventsphere_token');
    setUser(null);
    toast.success('Logged out');
  };

  const toggleWishlist = async (eventId) => {
    if (!user) {
      toast.error('Sign in to save events to your wishlist');
      return false;
    }
    try {
      const { data } = await api.post(`/auth/wishlist/${eventId}`);
      await fetchMe();
      toast.success(data.wishlisted ? 'Added to wishlist' : 'Removed from wishlist');
      return data.wishlisted;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist');
      return false;
    }
  };

  const isWishlisted = (eventId) => {
    if (!user?.wishlist) return false;
    return user.wishlist.some((item) => (typeof item === 'string' ? item : item._id) === eventId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        logout,
        refreshUser: fetchMe,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
