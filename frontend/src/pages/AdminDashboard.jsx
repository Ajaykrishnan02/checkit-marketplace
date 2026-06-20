import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminDashboard() {
  const [pendingItems, setPendingItems] = useState([]);
  const [liveItems, setLiveItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // State hooks for handling the Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState({
    _id: '', title: '', price: '', category: '', location: '', description: '', image: ''
  });

  useEffect(() => {
    if (sessionStorage.getItem('adminVerified') !== 'true') {
      navigate('/admin');
    } else {
      fetchAllData();
    }
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Parallel fetch execution for both collections
      const [pendingRes, liveRes] = await Promise.all([
        axios.get('http://localhost:5000/api/products/pending'),
        axios.get('http://localhost:5000/api/products')
      ]);
      setPendingItems(pendingRes.data);
      setLiveItems(liveRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading master admin stream:", err);
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/products/${id}/approve`);
      alert("Approved! Moved into live public database collection.");
      fetchAllData();
    } catch (err) {
      alert("Approval processing fault");
    }
  };

  const handleReject = async (id) => {
    if (window.confirm("Delete this listing from temporary collection?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}/reject`);
        fetchAllData();
      } catch (err) {
        alert("Rejection fault");
      }
    }
  };

  // Permanently removes an already approved item from the homepage collection
  const handleLiveDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this active live listing?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        alert("Product permanently removed from platform.");
        fetchAllData();
      } catch (err) {
        alert("Failed to delete live item");
      }
    }
  };

  // Triggers open the modal layout prefilled with current state properties
  const openEditModal = (product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleEditInputChange = (e) => {
    setEditingProduct({ ...editingProduct, [e.target.name]: e.target.value });
  };

  // 🍏 THE CONNECTED SUBMIT PIPELINE FIX
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    // Sanitizes description properties to safeguard against empty text strings or undefined fields
    const sanitizedPayload = {
      ...editingProduct,
      description: editingProduct.description && editingProduct.description.trim() !== "" 
        ? editingProduct.description.trim() 
        : "No description provided for this item listing."
    };

    try {
      // Fires the secure network request down your brand new dual-collection update controller
      await axios.put(`http://localhost:5000/api/products/${editingProduct._id}`, sanitizedPayload);
      
      alert("Product details updated successfully across active & pending collections!");
      setIsEditModalOpen(false);
      fetchAllData(); // Refresh the grid data view seamlessly
    } catch (err) {
      console.error("Admin modification fault:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to save product edits. Check server console metrics.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-left">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Block */}
        <div className="flex justify-between items-center mb-10 border-b border-gray-200 pb-5">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">ADMIN CONTROL PANEL</h1>
            <p className="text-xs text-gray-500 mt-1">Manage pending clearance requests and active homepage listings</p>
          </div>
          <button 
            onClick={() => { 
              sessionStorage.clear(); 
              navigate('/', { replace: true }); 
            }} 
            className="text-xs bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-md font-bold uppercase cursor-pointer transition shadow-sm"
          >
            Exit Admin Session
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-sm font-semibold text-gray-500">Loading Secure Master Queues...</div>
        ) : (
          <div className="space-y-12">
            
            {/* SECTION 1: PENDING APPROVAL QUEUE */}
            <div>
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-amber-600 tracking-tight flex items-center gap-2">⏳ Pending Approval Queue ({pendingItems.length})</h2>
                <p className="text-xs text-gray-400 mt-0.5">Items currently hidden from public rendering pipelines</p>
              </div>

              {pendingItems.length === 0 ? (
                <div className="text-center py-8 bg-white border border-dashed rounded-xl text-gray-400 font-medium text-xs">
                  No items waiting for review right now.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Item Info</th>
                        <th className="p-4">Category</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pendingItems.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50/50 transition text-sm">
                          <td className="p-4 flex items-center gap-3">
                            <img src={item.image} className="w-10 h-10 object-contain bg-gray-50 rounded border" alt="" onError={(e) => { e.target.src = 'https://placehold.co/150?text=Ad'; }} />
                            <div>
                              <p className="font-bold text-gray-900">{item.title}</p>
                              <p className="text-xs text-cyan-600 font-extrabold">₹{item.price?.toLocaleString('en-IN')}</p>
                            </div>
                          </td>
                          <td className="p-4 text-xs font-bold text-gray-600 uppercase">{item.category}</td>
                          <td className="p-4 text-right">
                            <button onClick={() => openEditModal(item)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-[10px] uppercase px-3 py-1.5 rounded-md mr-2 cursor-pointer transition border border-gray-300">Edit</button>
                            <button onClick={() => handleApprove(item._id)} className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-md mr-2 cursor-pointer transition shadow-3xs">Approve & Save</button>
                            <button onClick={() => handleReject(item._id)} className="bg-red-50 text-red-600 hover:bg-red-100 font-bold text-[10px] uppercase px-3 py-1.5 rounded-md border border-red-200 cursor-pointer transition">Reject</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* SECTION 2: LIVE MARKETPLACE LISTINGS */}
            <div>
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-cyan-700 tracking-tight flex items-center gap-2">🟢 Active Live Listings ({liveItems.length})</h2>
                <p className="text-xs text-gray-400 mt-0.5">Products actively being rendered on the public home page feed</p>
              </div>

              {liveItems.length === 0 ? (
                <div className="text-center py-8 bg-white border border-dashed rounded-xl text-gray-400 font-medium text-xs">
                  No active public listings found in database.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Item Info</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Location</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {liveItems.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50/50 transition text-sm">
                          <td className="p-4 flex items-center gap-3">
                            <img src={item.image} className="w-10 h-10 object-contain bg-gray-50 rounded border" alt="" onError={(e) => { e.target.src = 'https://placehold.co/150?text=Live'; }} />
                            <div>
                              <p className="font-bold text-gray-900">{item.title}</p>
                              <p className="text-xs text-cyan-600 font-extrabold">₹{item.price?.toLocaleString('en-IN')}</p>
                            </div>
                          </td>
                          <td className="p-4 text-xs font-bold text-gray-600 uppercase">{item.category}</td>
                          <td className="p-4 text-xs text-gray-500 font-medium">📍 {item.location}</td>
                          <td className="p-4 text-right">
                            <button onClick={() => openEditModal(item)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-[10px] uppercase px-3 py-1.5 rounded-md mr-2 cursor-pointer transition border border-gray-300">Edit</button>
                            <button onClick={() => handleLiveDelete(item._id)} className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-md cursor-pointer transition shadow-3xs">Delete Permanently</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* Dynamic Overlay Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl space-y-4 text-left">
            <div>
              <h3 className="text-lg font-black text-gray-900 uppercase">Edit Product Records</h3>
              <p className="text-xs text-gray-400 mt-0.5">Modifying active production document field parameters</p>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Product Title</label>
                <input type="text" name="title" required value={editingProduct.title} onChange={handleEditInputChange} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Price (₹)</label>
                  <input type="number" name="price" required value={editingProduct.price} onChange={handleEditInputChange} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Location</label>
                  <input type="text" name="location" required value={editingProduct.location} onChange={handleEditInputChange} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Category</label>
                  <input type="text" name="category" required value={editingProduct.category || ""} onChange={handleEditInputChange} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600 uppercase" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Image Link URL</label>
                  <input type="url" name="image" required value={editingProduct.image} onChange={handleEditInputChange} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">Description</label>
                <textarea 
                  name="description" 
                  rows="3" 
                  required 
                  value={editingProduct.description || ""} 
                  onChange={handleEditInputChange} 
                  placeholder="Provide product details, specifications, or conditions..."
                  className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-cyan-600 resize-none font-medium text-gray-700 leading-relaxed"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-xs font-bold uppercase text-gray-500 bg-gray-100 rounded-md hover:bg-gray-200 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 text-xs font-bold uppercase text-white bg-cyan-600 rounded-md hover:bg-cyan-700 cursor-pointer shadow-sm">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}