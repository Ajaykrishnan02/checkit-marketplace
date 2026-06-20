import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Inbox() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchInbox = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/conversations', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) setChats(res.data.chats);
        setLoading(false);
      } catch (err) {
        console.error("Inbox load fault:", err);
        setLoading(false);
      }
    };
    if (token) fetchInbox();
  }, [token]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[75vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 text-left pb-24">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-6">📩 Negotiation Inbox</h1>

        {chats.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed rounded-2xl border-gray-300">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No active chat inquiries found.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs divide-y divide-gray-100 overflow-hidden">
            {chats.map((chat) => (
              <div 
                key={chat.message._id}
                /* 🍏 THE CRITICAL ROUTING FIX: 
                   Sweeps both buyer and seller into the dedicated ChatRoom conversation view! */
                onClick={() => navigate(`/chat/${chat.product._id}/${chat.partnerId}`, {
                  state: { productTitle: chat.product.title }
                })}
                className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img 
                    src={chat.product.image} 
                    alt="" 
                    className="w-12 h-12 rounded-xl object-contain bg-gray-50 border shrink-0" 
                    /* 🍏 THUMBNAIL FALLBACK FIX: Resolves the broken image box icon from your screen */
                    onError={(e) => { e.target.src = 'https://placehold.co/150?text=No+Image'; }}
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider truncate">{chat.product.title}</h4>
                    <p className="text-sm text-gray-700 font-medium mt-0.5 truncate">{chat.message.text}</p>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block mt-1">
                      {new Date(chat.message.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-black text-cyan-600 shrink-0">₹{chat.product.price?.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}