import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext'; 

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useContext(AuthContext); 
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Live Chat Box Layout State Engines
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef(null); 
  
  const token = localStorage.getItem('token');

  // 1. Core Fetch Configuration: 🍏 DECOUPLED INDEPENDENT DATA MOUNT PIPELINE
  useEffect(() => {
    const fetchProductAndChatStream = async () => {
      try {
        // 🍏 Fetch public product parameters first (Runs instantly for both guests and authenticated accounts)
        const productRes = await axios.get(`http://localhost:5000/api/products/${id}`);
        const productData = productRes.data;
        setProduct(productData);

        // 🍏 Check authentication states before trying to hydrate the chat negotiation log stream
        if (token && user && user._id && productData?.seller?._id) {
          if (user._id !== productData.seller._id) {
            const chatRes = await axios.get(
              `http://localhost:5000/api/auth/messages/${id}/${productData.seller._id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            if (chatRes.data.success) {
              setMessages(chatRes.data.messages);
            }
          }
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Failure processing detailed query context:", error);
        setLoading(false);
      }
    };

    fetchProductAndChatStream();
    
    // 🍏 REDUCED DEPENDENCIES: Removed volatile user context hooks to avoid unneeded state drop cycles
  }, [id]);

  // 2. Continuous Viewport Scroll Snap Synchronization
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 3. Dispatch Message Event Handler Action
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || isSending) return;

    setIsSending(true);
    try {
      const res = await axios.post(
        'http://localhost:5000/api/auth/messages',
        {
          productId: product._id,
          receiverId: product.seller._id,
          text: newMessageText.trim()
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setNewMessageText('');
      }
    } catch (err) {
      console.error("Failed to commit live message dispatch parameter:", err);
      alert("Message transmission failure.");
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <h3 className="text-lg font-bold text-gray-800">Listing Not Found</h3>
        <p className="text-gray-500 text-xs mt-1">The item may have been removed or unlisted by the seller.</p>
        <Link to="/" className="text-cyan-600 hover:underline text-xs font-bold mt-4 inline-block">Return Home</Link>
      </div>
    );
  }

  const isSeller = user?._id === product.seller?._id;

  return (
    <div className="min-h-[85vh] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 text-left pb-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* Left Core Canvas: Image Portrayal Showcase */}
        <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden flex items-center justify-center p-4 shadow-2xs">
          <img 
            src={product.image} 
            alt={product.title} 
            className="max-h-[500px] w-full object-contain rounded-lg"
            onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image+Available'; }}
          />
        </div>

        {/* Right Actions & Details Sticky Sidebar */}
        <div className="space-y-6">
          
          {/* Box 1: Core Financials & Title Metrics */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">₹ {product.price?.toLocaleString('en-IN')}</h1>
            <p className="text-lg font-bold text-gray-700 mt-2 tracking-wide uppercase">{product.title}</p>
            
            <div className="flex items-center justify-between text-xs text-gray-400 mt-6 pt-4 border-t border-gray-100">
              <span className="font-semibold uppercase tracking-wider">📍 {product.location}</span>
              <span>{product.createdAt ? new Date(product.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : "Recently"}</span>
            </div>
          </div>

          {/* Box 2: Secure Seller Credentials Dashboard */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Seller Information</h3>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-cyan-600 flex items-center justify-center text-white font-black text-sm uppercase">
                {product.seller?.name ? product.seller.name[0] : 'U'}
              </div>
              <div>
                <p className="text-sm font-black text-gray-900">{product.seller?.name || "Verified App User"}</p>
                <p className="text-[11px] text-gray-400">Member since 2026</p>
              </div>
            </div>

            <a 
              href={`tel:${product.seller?.phone}`}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider rounded-md transition shadow-xs cursor-pointer"
            >
              📞 Call Seller: {product.seller?.phone || "Unavailable"}
            </a>
          </div>

          {/* Box 3: Technical Product Descriptions */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</h3>
            <span className="inline-block text-[10px] font-bold tracking-wider uppercase bg-cyan-50 text-cyan-700 px-2.5 py-1 rounded-md mb-3">
              Category: {product.category}
            </span>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line border-t border-gray-100 pt-3 font-medium">
              {product.description && product.description.trim() !== "" 
                ? product.description 
                : "No description provided for this item listing."}
            </p>
          </div>

          {/* Box 4: Live Chat Box Container */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden flex flex-col">
            <div className="bg-gray-900 px-4 py-3 text-white flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">💬 Live Negotiation Hub</span>
              <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
            </div>

            {!token ? (
              <div className="p-6 text-center bg-gray-50/50">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wide">Authentication Required</p>
                <Link to="/login" className="mt-2 text-[11px] inline-block font-black uppercase text-cyan-600 hover:underline">Log in to text seller</Link>
              </div>
            ) : isSeller ? (
              <div className="p-6 text-center bg-gray-50/50 text-gray-400 text-xs font-bold uppercase tracking-wide">
                📢 This is your listing item advertisement box.
              </div>
            ) : (
              <>
                <div className="p-4 bg-gray-50 min-h-[180px] max-h-[220px] overflow-y-auto space-y-3 flex flex-col">
                  {messages.length === 0 ? (
                    <div className="text-center my-auto text-[10px] font-bold text-gray-400 uppercase tracking-wider py-8">
                      No messages here yet. Inquire about pricing parameters or availability!
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.senderId === user?._id;
                      return (
                        <div 
                          key={msg._id} 
                          className={`max-w-[80%] rounded-2xl p-3 text-xs font-medium leading-relaxed shadow-3xs ${
                            isMe 
                              ? 'bg-cyan-600 text-white rounded-br-none self-end text-right' 
                              : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none self-start text-left'
                          }`}
                        >
                          <p>{msg.text}</p>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 flex gap-2 bg-white">
                  <input
                    type="text"
                    required
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder="Ask about product details or offer a price..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !newMessageText.trim()}
                    className="px-4 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition disabled:opacity-40 shadow-xs cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}