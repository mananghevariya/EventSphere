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
    localStorage.setItem('eventsphere_token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('eventsphere_token', data.token);
    setUser(data.user);
    toast.success('Account created! Welcome to EventSphere.');
    return data.user;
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
