import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AddProduct from './pages/AddProduct';
import Login from './pages/Login';       
import Register from './pages/Register'; 
import ProductDetails from './pages/ProductDetails'; 
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import Favorites from './pages/Favorites';
import Cart from './pages/Cart';
import AuthProvider from './context/AuthContext'; 
import Inbox from './pages/Inbox';
import MyAds from './pages/MyAds';
import ChatRoom from './pages/ChatRoom';
import Checkout from './pages/Checkout'; // 🍏 Imported correctly up here!

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col pb-16">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* CORE PUBLIC PAGES */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/product/:id" element={<ProductDetails />} />

              {/* USER WORKSPACES & ACTIONS */}
              <Route path="/sell" element={<AddProduct />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/edit-profile" element={<EditProfile />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/inbox" element={<Inbox />} />
              <Route path="/my-ads" element={<MyAds />} />
              <Route path="/chat/:productId/:partnerId" element={<ChatRoom />} />
              
              {/* 🍏 THE CRITICAL FIX: Mounted the checkout gateway view container */}
              <Route path="/checkout" element={<Checkout />} />

              {/* SECURITY TERMINALS (ADMIN CONTROL) */}
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin-panel" element={<AdminDashboard />} />
            </Routes>
          </main>
          
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}