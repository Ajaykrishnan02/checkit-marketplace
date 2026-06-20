import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Footer() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const favoritesCount = user?.favorites?.length || 0;
  const cartCount = user?.cart?.length || 0;

  const handleProtectedRedirect = (targetPath) => {
    if (!user) {
      alert("🔒 Authentication Required! Please login first to perform this operation.");
      navigate('/login');
    } else {
      navigate(targetPath);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-t border-gray-100 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
      {/* 🍏 PERFECT 7-COLUMN SYMMETRIC GRID ALIGNMENT */}
      <div className="grid grid-cols-7 items-center max-w-5xl mx-auto h-16 px-2 text-center">
        
        {/* 1. HOME SHORTCUT */}
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 group">
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">🏠</span>
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">Home</span>
        </Link>

        {/* 2. FAVORITES GATEWAY */}
        <Link to="/favorites" className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 relative group">
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">❤️</span>
          {favoritesCount > 0 && (
            <span className="absolute top-0.5 right-4 bg-red-500 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center animate-pulse shadow-xs">
              {favoritesCount}
            </span>
          )}
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">Favorites</span>
        </Link>

        {/* 3. MY POSTED ADS WORKSPACE */}
        <button
          type="button"
          onClick={() => handleProtectedRedirect('/my-ads')}
          className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 border-none bg-transparent focus:outline-none cursor-pointer group"
        >
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">💼</span>
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">My Ads</span>
        </button>

        {/* 4. 🍏 THE DEAD-CENTER STYLISH NEON SELL BUTTON */}
        <div className="flex justify-center items-center relative h-full">
          <button 
            type="button"
            onClick={() => handleProtectedRedirect('/sell')}
            className="absolute -top-6 bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-400 text-gray-900 w-14 h-14 rounded-full flex items-center justify-center shadow-[0_10px_20px_rgba(245,158,11,0.3),0_0_0_5px_#fff] hover:shadow-[0_14px_28px_rgba(245,158,11,0.45),0_0_0_5px_#fff] transform hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-300 ease-out cursor-pointer group focus:outline-none"
          >
            <span className="text-2xl font-black transition-transform duration-300 group-hover:rotate-90 text-gray-900 leading-none">
              +
            </span>
          </button>
        </div>

        {/* 5. LIVE NEGOTIATION INBOX */}
        <Link to={user ? "/inbox" : "/login"} className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 relative group">
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">📩</span>
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">Inbox</span>
        </Link>

        {/* 6. SHOPPING CART */}
        <Link to="/cart" className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 relative group">
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">🛒</span>
          {cartCount > 0 && (
            <span className="absolute top-0.5 right-6 bg-cyan-600 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-xs">
              {cartCount}
            </span>
          )}
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">Cart</span>
        </Link>

        {/* 7. ACCOUNT PROFILE ENTRY */}
        <Link to={user ? "/profile" : "/login"} className="flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-cyan-600 font-medium transition-colors duration-200 group">
          <span className="text-xl transform group-hover:scale-110 transition-transform duration-200">👤</span>
          <span className="text-[9px] font-bold uppercase tracking-wider scale-95 origin-center">
            {user ? "Account" : "Login"}
          </span>
        </Link>

      </div>
    </div>
  );
}