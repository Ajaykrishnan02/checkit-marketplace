import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Favorites() {
  const { user, handleToggleFavorite } = useContext(AuthContext);
  const navigate = useNavigate();
  const favItems = user?.favorites || [];

  return (
    <div className="min-h-[85vh] bg-[#f2f4f5] py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-black text-[#002f34] tracking-tight uppercase mb-6">My Wishlist</h1>

        {favItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xs border border-gray-100">
            <span className="text-4xl block mb-2">❤️</span>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Your wishlist is empty</p>
            <button onClick={() => navigate('/')} className="mt-4 px-5 py-2 bg-cyan-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl">Browse items</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {favItems.map(item => (
              <div key={item._id} onClick={() => navigate(`/product/${item._id}`)} className="bg-white p-4 rounded-2xl flex gap-4 items-center border border-gray-100 shadow-xs hover:shadow-md transition cursor-pointer">
                <img src={item.image || "https://via.placeholder.com/150"} alt={item.title} className="w-16 h-16 object-contain bg-gray-50 rounded-xl" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-bold text-gray-700 truncate">{item.title}</h3>
                  <p className="text-base font-black text-[#002f34] mt-0.5">₹{new Intl.NumberFormat('en-IN').format(item.price)}</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleToggleFavorite(item._id); }} className="text-xs font-bold text-red-500 uppercase tracking-wider px-2 cursor-pointer">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}