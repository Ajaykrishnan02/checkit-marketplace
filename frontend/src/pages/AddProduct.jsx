import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form input states mapping perfectly to your UI fields (Added description)
  const [formData, setFormData] = useState({
    title: '',
    category: 'Mobiles', 
    price: '',
    location: '',
    description: '', // 🍏 Track the product description text string
    image: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation checks
    if (!formData.title.trim() || !formData.price || !formData.location.trim() || !formData.description.trim()) {
      setError('Please fill out all required mandatory fields highlighted with *');
      setLoading(false);
      return;
    }

    try {
      const productPayload = {
        title: formData.title.trim(),
        category: formData.category,
        price: Number(formData.price),
        location: formData.location.trim(),
        description: formData.description.trim(), // 🍏 Attached safely to payload
        image: formData.image.trim() || "https://via.placeholder.com/300"
      };

      const activeToken = localStorage.getItem('token');

      if (!activeToken) {
        setError('Your login session has expired. Please log in again to post ads.');
        setLoading(false);
        return;
      }

      // Submit request with Authorization headers attached
      const response = await axios.post('http://localhost:5000/api/products', productPayload, {
        headers: {
          Authorization: `Bearer ${activeToken}` 
        }
      });

      if (response.data.success || response.status === 201) {
        setSuccess('Ad posted onto marketplace successfully!');
        setTimeout(() => {
          navigate('/'); 
        }, 1500);
      }

    } catch (err) {
      console.error("Ad creation error log stack details:", err);
      setError(err.response?.data?.message || 'Failed to authenticate ad creation payload rules.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-2xl w-full bg-white p-8 rounded-xl border border-gray-200 shadow-xs">
        
        {/* HEADER SECTION */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black tracking-tight text-gray-900 uppercase">POST YOUR AD</h2>
          <p className="text-xs text-gray-400 mt-1">Provide clear pictures and accurate details to sell quickly</p>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-md text-center">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-xs font-semibold rounded-md text-center">
            ✅ {success}
          </div>
        )}

        {/* INPUT FORM */}
        <form onSubmit={handleFormSubmit} className="space-y-5">
          
          {/* AD TITLE */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Ad Title *</label>
            <input 
              type="text" 
              name="title" 
              required 
              value={formData.title} 
              onChange={handleInputChange} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" 
              placeholder="e.g. iPhone 14 Pro Max, Vivo Z9s" 
            />
          </div>

          {/* CATEGORY & PRICE GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* CATEGORY DROPDOWN */}
            <div>
              <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Category *</label>
              <select 
                name="category" 
                value={formData.category} 
                onChange={handleInputChange} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:border-cyan-600"
              >
                <option value="Mobiles">Mobiles</option>
                <option value="Bikes">Bikes</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Cars">Cars</option>
                <option value="Properties">Properties</option>
              </select>
            </div>

            {/* PRICE */}
            <div>
              <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Price (₹) *</label>
              <input 
                type="number" 
                name="price" 
                required 
                value={formData.price} 
                onChange={handleInputChange} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" 
                placeholder="25000" 
              />
            </div>
          </div>

          {/* GEOLOCATION LOCATION */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Location *</label>
            <input 
              type="text" 
              name="location" 
              required 
              value={formData.location} 
              onChange={handleInputChange} 
              className="w-full px-3 py-2 border border-gray-300 bg-blue-50/40 rounded-md text-sm focus:outline-none focus:border-cyan-600" 
              placeholder="e.g. Vattiyoorkavu, Kazhakootam" 
            />
          </div>

          {/* 🍏 NEW: AD DESCRIPTION MULTILINE TEXTAREA BOX */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Ad Description *</label>
            <textarea 
              name="description" 
              required 
              rows="4"
              value={formData.description} 
              onChange={handleInputChange} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600 resize-none" 
              placeholder="Describe the condition, usage period, inclusion of box/charger, and final bargaining details here..."
            />
          </div>

          {/* IMAGE URL LINK */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Image URL Link *</label>
            <input 
              type="url" 
              name="image" 
              value={formData.image} 
              onChange={handleInputChange} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" 
              placeholder="https://images.unsplash.com/... or paste web link" 
            />
          </div>

          {/* SUBMIT BUTTON */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase rounded-md tracking-wider transition disabled:opacity-50 cursor-pointer shadow-3xs"
            >
              {loading ? 'Transmitting Ad Dossier...' : 'Post Now'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}