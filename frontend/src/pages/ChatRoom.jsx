import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function ChatRoom() {
  const { productId, partnerId } = useParams();
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef(null);
  
  const token = localStorage.getItem('token');
  // Grab product title from fallback state routing if available
  const productTitle = location.state?.productTitle || "Product Discussion";

  useEffect(() => {
    const fetchChatStream = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/auth/messages/${productId}/${partnerId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setMessages(res.data.messages);
        }
        setLoading(false);
      } catch (err) {
        console.error("Failed to load chat workspace thread:", err);
        setLoading(false);
      }
    };
    if (token) fetchChatStream();
  }, [productId, partnerId, token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    try {
      const res = await axios.post(
        'http://localhost:5000/api/auth/messages',
        {
          productId,
          receiverId: partnerId,
          text: newMessageText.trim()
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setNewMessageText('');
      }
    } catch (err) {
      console.error("Failed to transmit message back:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 pb-24 text-left">
      <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[70vh]">
        
        {/* Header strip */}
        <div className="bg-gray-900 p-4 text-white flex items-center gap-3">
          <button onClick={() => navigate('/inbox')} className="text-white hover:text-cyan-400 font-bold text-sm bg-transparent border-none cursor-pointer">← Back</button>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400">{productTitle}</h3>
            <p className="text-[10px] text-gray-400 font-semibold uppercase">Active Negotiation Room</p>
          </div>
        </div>

        {/* Message Mapping Workspace */}
        <div className="flex-1 p-4 bg-gray-50 overflow-y-auto space-y-3 flex flex-col">
          {messages.map((msg) => {
            const isMe = msg.senderId === user?._id;
            return (
              <div
                key={msg._id}
                className={`max-w-[75%] rounded-2xl p-3 text-xs font-medium ${
                  isMe 
                    ? 'bg-cyan-600 text-white rounded-br-none self-end' 
                    : 'bg-white text-gray-800 border rounded-bl-none self-start shadow-3xs'
                }`}
              >
                <p>{msg.text}</p>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Input Text Form Footer Row */}
        <form onSubmit={handleSendMessage} className="p-3 border-t bg-white flex gap-2">
          <input
            type="text"
            required
            value={newMessageText}
            onChange={(e) => setNewMessageText(e.target.value)}
            placeholder="Type your reply to customer..."
            className="flex-1 px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-cyan-600"
          />
          <button type="submit" className="px-4 bg-cyan-600 text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-cyan-700 cursor-pointer transition">
            Reply
          </button>
        </form>

      </div>
    </div>
  );
}