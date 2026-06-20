import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import axios from 'axios';

const categories = ["All", "Mobiles", "Bikes", "Electronics", "Furniture", "Cars", "Properties"];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  // 1. FETCH ALL PRODUCTS ONCE ON MOUNT
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/products');
        setProducts(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Error pulling live catalog:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 🍏 2. THE CRITICAL FRONTEND FILTER ENGINE FIX
  // If active category bubble is "All", return everything. Otherwise, match strings dynamically!
  const filteredProducts = activeCategory === "All"
    ? products
    : products.filter(product => product.category?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      
      {/* Category Filter Strip */}
      <div className="bg-white border-b border-gray-200 shadow-2xs sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 shrink-0 mr-2">
            Categories:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1 rounded-full text-xs font-semibold tracking-wide border cursor-pointer transition shrink-0 uppercase ${
                activeCategory === cat
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                  : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid Canvas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="mb-6">
          <h2 className="text-2xl font-black tracking-tight text-gray-900">
            {activeCategory === "All" ? "Fresh Recommendations" : `${activeCategory} Listings`}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Live items pulling from your cloud cluster instance</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-600"></div>
          </div>
        ) : filteredProducts.length === 0 ? ( // 🍏 Swapped to look at filtered items length
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500 text-sm font-medium">No live items found under this category right now.</p>
          </div>
        ) : (
          /* 🍏 Swapped your map loop from raw products to use our instant frontend filteredProducts array */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}