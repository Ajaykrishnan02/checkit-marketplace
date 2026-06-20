import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Login failed.' };
    }
  };

  // 🍏 NEW METHOD ADDED: SECURE NEW PROFILE REGISTRATION PIPELINE WITH AUTO-LOGIN
  const register = async (name, email, password, phone, address) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', {
        name,
        email,
        password,
        phone,
        address
      });
      
      if (res.data.success) {
        // If your backend returns a token + user object on signup, log them in instantly!
        if (res.data.token && res.data.user) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Registration failed.' };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || 'Server profile instantiation failure.' 
      };
    }
  };

  const fetchFreshUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      // Explicitly requests profile which auto-populates 'cart' and its sub-nested 'seller' details
      const res = await axios.put('http://localhost:5000/api/auth/profile', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error("Failed to sync structural dependencies:", err.message);
    }
  };

  // CLEAR CART VIA CHECKOUT PIPELINE
  const clearCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return { success: false, message: "Token missing" };

      const res = await axios.post('http://localhost:5000/api/auth/checkout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        // Stores the empty cart state array directly to React state and localStorage!
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        return { success: true };
      }
    } catch (err) {
      console.error("Checkout state clear fault:", err.message);
      return { success: false, message: err.response?.data?.message || "Checkout failed" };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = async (name, email, phone, address, password) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put('http://localhost:5000/api/auth/profile', 
        { name, email, phone, address, password },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Update failed.' };
    }
  };

  const handleToggleFavorite = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/auth/favorite', { productId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error("Favorite action broken", err.message);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/auth/cart', { productId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error("Cart action broken", err.message);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete(`http://localhost:5000/api/auth/cart/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error("Cart deletion broken", err.message);
    }
  };

  return (
    /* 🍏 UPDATED VALUE PROVIDER: added 'register' parameter right into the context stream */
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      logout, 
      updateProfile, 
      handleToggleFavorite, 
      handleAddToCart, 
      handleRemoveFromCart,
      clearCart,
      fetchFreshUserData
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}