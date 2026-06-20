import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { user, handleToggleFavorite, handleAddToCart } = useContext(AuthContext);

  // Check if this item is already bookmarked
  const isFavorite = user?.favorites?.some(fav => fav._id === product._id || fav === product._id) || false;

  const formatPrice = (num) => new Intl.NumberFormat('en-IN').format(num);

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    if (!user) {
      alert("Please login to save favorite items!");
      return navigate('/login');
    }
    handleToggleFavorite(product._id || product.id);
  };

  const handleCartClick = (e) => {
    e.stopPropagation();
    if (!user) {
      alert("Please login to add items to your cart!");
      return navigate('/login');
    }
    handleAddToCart(product._id || product.id);
    alert("Product added to your cart successfully!");
  };

  return (
    <div 
      onClick={() => navigate(`/product/${product._id || product.id}`)}
      className="group relative bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col"
    >
      {/* CARD IMAGE HOLDER AREA */}
      <div className="relative pt-[80%] bg-gray-50 overflow-hidden">
        <img 
          src={product.image || "https://via.placeholder.com/300"} 
          alt={product.title} 
          className="absolute inset-0 w-full h-full object-contain p-2 group-hover:scale-102 transition duration-300"
        />

        {/* INTERACTIVE FAVORITE HEART */}
        <button 
          type="button"
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-xs flex items-center justify-center hover:bg-white transform hover:scale-110 active:scale-95 transition cursor-pointer z-10"
        >
          <span className={`text-sm transition ${isFavorite ? 'scale-110 drop-shadow-xs' : 'grayscale opacity-60'}`}>
            {isFavorite ? '❤️' : '🤍'}
          </span>
        </button>

        {/* ITEM CATEGORY BADGE */}
        <span className="absolute bottom-3 left-3 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider bg-white/80 backdrop-blur-xs text-gray-700 rounded-md shadow-3xs border border-gray-100">
          {product.category || "General"}
        </span>
      </div>

      {/* LOWER CONTENT */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="text-lg font-black text-[#002f34] tracking-tight">
            ₹{formatPrice(product.price || 0)}
          </h3>
          <p className="text-xs text-gray-600 line-clamp-1 mt-0.5 font-medium">
            {product.title}
          </p>
        </div>

        {/* REGIONAL TRACKING */}
        <div className="flex items-center justify-between mt-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">
          <span className="flex items-center gap-0.5 text-red-400/90 font-medium">
            📍 {product.location || "Kerala"}
          </span>
          <span>{product.date || "Just Now"}</span>
        </div>

        {/* 🍏 UPDATED: Button changed to "Add to Cart" */}
        <div className="pt-3">
          <button
            type="button"
            onClick={handleCartClick}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition shadow-3xs active:scale-[0.98] cursor-pointer"
          >
            🛒 Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}