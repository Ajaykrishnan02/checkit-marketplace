import React, { useContext, useState, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Cart() {
  const { user, handleRemoveFromCart } = useContext(AuthContext);
  const navigate = useNavigate();
  const cartItems = user?.cart || [];
  
  // Calculate dynamic order summary subtotal values
  const orderTotal = cartItems.reduce((acc, curr) => acc + (curr.price || 0), 0);

  // Live Chatbox Panel States
  const [activeChatProduct, setActiveChatProduct] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typedMessage, setTypedMessage] = useState('');
  const chatEndRef = useRef(null);

  // Smooth scroll controller tracking incoming message blocks
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Periodic polling thread setup to keep chat log responses updating live
  useEffect(() => {
    if (!activeChatProduct) return;

    const fetchChatLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const sellerId = activeChatProduct.seller?._id || activeChatProduct.seller;
        
        if (!sellerId) {
          console.warn("Cannot poll messages: Product is missing an assigned seller reference key.");
          return;
        }

        const res = await axios.get(`http://localhost:5000/api/auth/messages/${activeChatProduct._id}/${sellerId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.success) {
          setMessages(res.data.messages);
        }
      } catch (err) {
        console.error("Failed to retrieve conversation logs:", err.message);
      }
    };

    fetchChatLogs();
    const pollingInterval = setInterval(fetchChatLogs, 3000); // Check database every 3 seconds
    return () => clearInterval(pollingInterval);
  }, [activeChatProduct]);

  // 🍏 THE CHECKOUT ROUTING ROUTER DISPATCH HANDLER FIX
  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your shopping cart is empty!");
      return;
    }

    // Passes down active items and pricing metrics smoothly via routing history state contexts
    navigate('/checkout', {
      state: {
        cartItems: cartItems,
        totalAmount: orderTotal
      }
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeChatProduct) return;

    const sellerId = activeChatProduct.seller?._id || activeChatProduct.seller;
    if (!sellerId) {
      alert("Error: This item doesn't have an authenticated seller attached. Try with a newly posted ad!");
      return;
    }

    try {
      const token = localStorage.getItem('token');

      const res = await axios.post('http://localhost:5000/api/auth/messages', {
        productId: activeChatProduct._id,
        receiverId: sellerId,
        text: typedMessage.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setMessages(prev => [...prev, res.data.message]);
        setTypedMessage('');
      }
    } catch (err) {
      console.error("Message dispatch failed:", err.message);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#f2f4f5] py-8 px-4 sm:px-6 relative text-left">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-black text-[#002f34] tracking-tight uppercase mb-6">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xs border border-gray-100 max-w-4xl mx-auto">
            <span className="text-4xl block mb-2">🛒</span>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Your shopping cart is empty</p>
            <button onClick={() => navigate('/')} className="mt-4 px-5 py-2 bg-cyan-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer">Shop Now</button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3 items-start max-w-7xl mx-auto">
            
            {/* ITEMS STREAM COMPONENT MAIN PANEL */}
            <div className="space-y-4 md:col-span-2">
              {cartItems.map(item => (
                <div key={item._id} className="bg-white p-5 rounded-2xl flex flex-col sm:flex-row gap-4 sm:items-center border border-gray-100 shadow-xs">
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-16 h-16 object-contain bg-gray-50 rounded-xl mx-auto sm:mx-0 border" 
                    /* 🍏 IMAGE CRASH SAFETY FIX: Fallback prevents broken link boxes on grid loads */
                    onError={(e) => { e.target.src = 'https://placehold.co/150?text=No+Image'; }}
                  />
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <h3 className="text-xs font-bold text-gray-700 truncate uppercase tracking-wide">{item.title}</h3>
                    <p className="text-base font-black text-[#002f34] mt-0.5">₹{new Intl.NumberFormat('en-IN').format(item.price)}</p>
                  </div>
                  
                  <div className="flex items-center justify-center sm:justify-end gap-3 pt-2 sm:pt-0">
                    <button 
                      type="button"
                      onClick={() => setActiveChatProduct(item)}
                      className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold uppercase tracking-wider rounded-xl border border-emerald-200 transition cursor-pointer"
                    >
                      💬 Chat with Seller
                    </button>
                    <button 
                      type="button"
                      onClick={() => handleRemoveFromCart(item._id)} 
                      className="text-xs font-bold text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl px-3 py-2 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ORDER INVOICE SUMMARY SIDE PANEL */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider border-b pb-2 text-gray-900">Summary</h3>
              <div className="flex justify-between text-xs font-medium text-gray-500">
                <span>Subtotal Items</span>
                <span className="font-bold text-gray-800">₹{new Intl.NumberFormat('en-IN').format(orderTotal)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-[#002f34] pt-2 border-t">
                <span>Total Amount</span>
                <span className="text-cyan-600">₹{new Intl.NumberFormat('en-IN').format(orderTotal)}</span>
              </div>
              {/* 🍏 UPDATED: Mapped the routing execution handler trigger to click actions */}
              <button 
                onClick={handleProceedToCheckout} 
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-3xs cursor-pointer transition text-center"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DYNAMIC CHAT BOX DRAW OVERLAY OVER MODAL PANEL */}
      {activeChatProduct && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-3xs flex justify-end">
          
          <div 
            className="w-full max-w-md bg-white shadow-2xl flex flex-col justify-between animate-slide-in overflow-hidden"
            style={{ height: "100vh" }} 
          >
            
            {/* 1. OVERLAY HEADER */}
            <div className="p-4 bg-[#002f34] text-white flex items-center justify-between shrink-0">
              <div className="min-w-0 flex-1 pr-2">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#ffce32] block">Contacting Vendor</span>
                <h3 className="text-base font-black truncate">{activeChatProduct.seller?.name || "Verified Seller"}</h3>
                <p className="text-[11px] text-gray-300 opacity-90 mt-0.5 truncate">
                  {activeChatProduct.seller?.phone ? `📞 ${activeChatProduct.seller.phone}` : "📞 N/A"} | 
                  {activeChatProduct.seller?.email ? ` ✉️ ${activeChatProduct.seller.email}` : " ✉️ N/A"}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setActiveChatProduct(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center text-sm cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* 2. LIVE ANCHOR ITEM BANNER */}
            <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center gap-3 shrink-0">
              <img 
                src={activeChatProduct.image} 
                alt="" 
                className="w-10 h-10 object-contain rounded bg-white p-0.5 border" 
                onError={(e) => { e.target.src = 'https://placehold.co/150?text=Item'; }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-700 truncate">{activeChatProduct.title}</p>
                <p className="text-xs font-black text-[#002f34]">₹{new Intl.NumberFormat('en-IN').format(activeChatProduct.price)}</p>
              </div>
            </div>

            {/* 3. CHAT BUBBLE LOOPS HUB */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-100 space-y-3 min-h-0">
              {messages.length === 0 ? (
                <div className="text-center py-10">
                  <span className="text-2xl block mb-1">💬</span>
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">No message logs found. Start typing below!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === user?._id || msg.senderId === user?.id;
                  return (
                    <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs font-medium shadow-3xs ${
                        isMe ? 'bg-cyan-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'
                      }`}>
                        <p className="break-words">{msg.text}</p>
                        <span className={`text-[8px] block text-right mt-1 opacity-70 ${isMe ? 'text-cyan-100' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* 4. TEXTFIELD ENTRY ACTION BENCH */}
            <form onSubmit={handleSendMessage} className="p-3 pb-4 sm:pb-3 border-t border-gray-200 bg-white flex gap-2 shrink-0">
              <input 
                type="text" 
                value={typedMessage} 
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder="Type your question regarding item..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600"
              />
              <button 
                type="submit"
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-3xs"
              >
                Send
              </button>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}