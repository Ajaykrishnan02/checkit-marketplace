import React, { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

export default function Chat() {
  const { productId, sellerId } = useParams();
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);
  const token = localStorage.getItem("token");

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const bottomRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    fetchProduct();

    const interval = setInterval(() => {
      fetchMessages();
    }, 3000);

    return () => clearInterval(interval);
  }, [productId, sellerId]); // Added dependencies to satisfy dependency arrays safely

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const fetchProduct = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/products/${productId}`
      );
      setProduct(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching product profile inside chat:", err);
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/auth/messages/${productId}/${sellerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error("Error polling chat stream messages:", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/messages",
        {
          productId,
          receiverId: sellerId,
          text: text.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setText("");
      }
    } catch (err) {
      console.error("Failed to transmit conversation message payload:", err);
    }
  };

  if (loading) {
    return (
      <div className="h-[85vh] flex flex-col items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-3">Connecting to Secure Chat...</p>
      </div>
    );
  }

  // Determine vendor chat target names dynamically
  const partnerName = product?.seller?.name || "Verified Seller";

  return (
    <div className="bg-[#f2f4f5] min-h-[85vh] flex justify-center py-4 px-2 sm:px-4">
      {/* Main container panel with fixed viewport constraints so input remains anchored above view cutoffs */}
      <div 
        className="w-full max-w-2xl bg-white rounded-xl shadow-xs border border-gray-200 flex flex-col justify-between overflow-hidden"
        style={{ height: "calc(100vh - 140px)", minHeight: "450px" }}
      >
        
        {/* 1. SECURE CONVERSATION ROUTE HEADER */}
        <div className="p-4 bg-[#002f34] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button 
              onClick={() => navigate(-1)} 
              className="p-1 hover:bg-white/10 rounded-lg text-white transition text-sm font-bold mr-1"
              title="Go Back"
            >
              ←
            </button>
            <div className="min-w-0">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#ffce32] block">Marketplace Chat Room</span>
              <h3 className="text-sm font-black truncate uppercase tracking-tight">{partnerName}</h3>
            </div>
          </div>
        </div>

        {/* 2. PRODUCT CONTEXT OVERVIEW BAR */}
        {product && (
          <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center gap-3 shrink-0">
            <img 
              src={product.image || "https://via.placeholder.com/150"} 
              alt={product.title} 
              className="w-10 h-10 object-contain rounded-lg bg-white p-0.5 border border-gray-100"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-700 truncate">{product.title}</p>
              <p className="text-xs font-black text-[#002f34] mt-0.5">
                ₹{new Intl.NumberFormat('en-IN').format(product.price)}
              </p>
            </div>
            <span className="text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-md uppercase tracking-wider hidden sm:block">
              {product.category}
            </span>
          </div>
        )}

        {/* 3. SCROLLABLE MESSAGE BUBBLES CANVAS */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-100/60 space-y-3 min-h-0">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-3xl block mb-2">💬</span>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">No message logs found.</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Send an inquiry to kickstart negotiations with the vendor!</p>
            </div>
          ) : (
            messages.map((msg) => {
              // Intelligently identify if the message matches the current user context
              const isMe = msg.senderId === user?._id || msg.senderId === user?.id;
              
              return (
                <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs font-medium shadow-3xs ${
                    isMe 
                      ? 'bg-cyan-600 text-white rounded-tr-none' 
                      : 'bg-white text-gray-800 rounded-tl-none border border-gray-200/60'
                  }`}>
                    <p className="break-words leading-relaxed">{msg.text}</p>
                    <span className={`text-[8px] block text-right mt-1 opacity-75 ${
                      isMe ? 'text-cyan-100' : 'text-gray-400'
                    }`}>
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* 4. CHAT MESSAGE TEXT INPUT ELEMENT */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-200 bg-white flex gap-2 shrink-0">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your question or negotiation details here..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600 transition"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-3xs cursor-pointer"
          >
            Send
          </button>
        </form>

      </div>
    </div>
  );
}