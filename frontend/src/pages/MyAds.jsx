import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function MyAds() {
  const [liveItems, setLiveItems] = useState([]);
  const [pendingItems, setPendingItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  // Inline editing state management fields
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchMyAds = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products/user/my-listings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setLiveItems(res.data.live);
        setPendingItems(res.data.pending);
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to load user catalog:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchMyAds();
  }, [token]);

  const handleDelete = async (id, isLive) => {
    if (!window.confirm("Are you sure you want to permanently withdraw this listing?")) return;
    try {
      const url = isLive 
        ? `http://localhost:5000/api/products/${id}`
        : `http://localhost:5000/api/products/${id}/reject`; // Reuses admin rejection endpoint to pop out of pending
      
      await axios.delete(url, { headers: { Authorization: `Bearer ${token}` } });
      alert("Listing completely removed.");
      fetchMyAds();
    } catch (err) {
      alert("Failed to drop item.");
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/products/${editingItem._id}`, editingItem, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Listing metrics saved successfully!");
      setIsEditOpen(false);
      fetchMyAds();
    } catch (err) {
      alert("Update pipeline execution error.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[75vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 text-left pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">💼 My Marketplace Ads</h1>
          <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wider font-semibold">Review or update details for your uploaded product streams</p>
        </div>

        {/* COMBINED QUEUE MAP RENDERERS */}
        {liveItems.length === 0 && pendingItems.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed rounded-2xl border-gray-300">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">You haven't listed any items for sale yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* PENDING BUFFER MAP ROW */}
            {pendingItems.map(item => (
              <div key={item._id} className="p-4 bg-white rounded-2xl border border-amber-200 shadow-2xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img src={item.image} alt="" className="w-14 h-14 rounded-xl object-contain bg-gray-50 border opacity-60" />
                  <div>
                    <span className="inline-block px-2 py-0.5 bg-amber-50 text-amber-600 text-[9px] font-black uppercase rounded-sm mb-1 tracking-wider">⏳ Pending Verification</span>
                    <h4 className="text-sm font-bold text-gray-800 truncate uppercase">{item.title}</h4>
                    <p className="text-xs font-black text-cyan-600 mt-0.5">₹{item.price?.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(item._id, false)} className="px-3 py-1.5 text-xs text-red-600 font-bold bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer transition">Withdraw</button>
              </div>
            ))}

            {/* LIVE ACTIVE AD MAP ROW */}
            {liveItems.map(item => (
              <div key={item._id} className="p-4 bg-white rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img src={item.image} alt="" className="w-14 h-14 rounded-xl object-contain bg-gray-50 border" />
                  <div>
                    <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase rounded-sm mb-1 tracking-wider">🟢 Live Public</span>
                    <h4 className="text-sm font-bold text-gray-800 truncate uppercase">{item.title}</h4>
                    <p className="text-xs font-black text-cyan-600 mt-0.5">₹{item.price?.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingItem(item); setIsEditOpen(true); }} className="px-3 py-1.5 text-xs text-gray-600 font-bold bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition border">Edit</button>
                  <button onClick={() => handleDelete(item._id, true)} className="px-3 py-1.5 text-xs text-white font-bold bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer transition">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DYNAMIC OWNERS EDIT MODAL OVERLAY */}
      {isEditOpen && editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <form onSubmit={handleUpdateSubmit} className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 text-left">
            <div>
              <h3 className="text-base font-black text-gray-900 uppercase">Update Listing Metrics</h3>
              <p className="text-[11px] text-gray-400 font-medium">Instantly commits modifications straight onto production clusters</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Product Title</label>
              <input type="text" required value={editingItem.title} onChange={e => setEditingItem({...editingItem, title: e.target.value})} className="w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-cyan-600" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Price (₹)</label>
                <input type="number" required value={editingItem.price} onChange={e => setEditingItem({...editingItem, price: e.target.value})} className="w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Location</label>
                <input type="text" required value={editingItem.location} onChange={e => setEditingItem({...editingItem, location: e.target.value})} className="w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-cyan-600" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Description</label>
              <textarea rows="3" required value={editingItem.description || ""} onChange={e => setEditingItem({...editingItem, description: e.target.value})} className="w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-cyan-600 resize-none" />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-xs font-bold uppercase text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs font-bold uppercase text-white bg-cyan-600 rounded-xl hover:bg-cyan-700 cursor-pointer shadow-sm">Save Product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}