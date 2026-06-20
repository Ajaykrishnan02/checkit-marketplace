import React, { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

export default function Checkout() {
  const { user, fetchFreshUserData } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  
  // 🍏 FALLBACK FIX: Safely extract state variables without risking undefined crashes
  const stateData = location.state || {};
  const cartItems = stateData.cartItems || [];
  const totalAmount = stateData.totalAmount || 0;

  const [shippingInfo, setShippingInfo] = useState({
    fullName: '', 
    phone: '',
    address: '',
    city: '',
    pincode: '',
    state: ''
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Sync with user profile metrics when database loads
  useEffect(() => {
    if (user) {
      setShippingInfo({
        fullName: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: '',
        pincode: '',
        state: ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    if (e) e.preventDefault(); // Prevents page reload crashes
    
    if (cartItems.length === 0) {
      alert("No items found to process. Please check out from your shopping cart.");
      return;
    }

    setIsProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/auth/checkout',
        { shippingDetails: shippingInfo },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        if (fetchFreshUserData) {
          await fetchFreshUserData();
        }
        setIsProcessing(false);
        setOrderSuccess(true);
      }
    } catch (err) {
      console.error("Order completion fault:", err);
      setIsProcessing(false);
      alert("Checkout network pipeline failure.");
    }
  };

  // 🍏 RENDER REDIRECT: If someone randomly refreshes on /checkout, show a friendly redirection instead of a blank screen
  if (cartItems.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-[70vh] flex flex-col justify-center items-center p-4">
        <span className="text-3xl mb-2">🛒</span>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Your checkout session timed out.</p>
        <p className="text-xs text-gray-400 mt-1">Please return to your cart and click checkout again.</p>
        <Link to="/cart" className="mt-5 px-6 py-2 bg-cyan-600 text-white text-xs font-bold rounded-xl uppercase tracking-wider">Go to Cart</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 text-left pb-24">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Inputs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-3xs">
            <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight border-b pb-3 mb-5">1. Delivery Address</h2>
            
            {/* 🍏 CLEANED FORM: Removed structural onSubmit bindings that split across grid layout dividers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" name="fullName" value={shippingInfo.fullName} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Contact Phone</label>
                <input type="text" name="phone" value={shippingInfo.phone} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Pincode</label>
                <input type="text" name="pincode" value={shippingInfo.pincode} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Street Address</label>
                <input type="text" name="address" value={shippingInfo.address} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">City</label>
                <input type="text" name="city" value={shippingInfo.city} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">State</label>
                <input type="text" name="state" value={shippingInfo.state} onChange={handleInputChange} className="w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-cyan-600" />
              </div>
            </div>
          </div>

          {/* Settlement Option */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-3xs">
            <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight border-b pb-3 mb-4">2. Settlement Option</h2>
            <div className="flex items-center justify-between p-4 border border-cyan-600 bg-cyan-50/20 rounded-xl">
              <div className="flex items-center gap-3">
                <input type="radio" checked readOnly className="text-cyan-600 focus:ring-cyan-600" />
                <div>
                  <span className="block text-xs font-bold text-gray-800 uppercase">Cash On Delivery (COD)</span>
                  <span className="text-[10px] text-gray-400 font-medium">Pay securely at your doorstep upon arrival.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summaries */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-3xs sticky top-24">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Review Order Details</h2>
            
            <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto mb-4 pr-1">
              {cartItems.map((item) => (
                <div key={item._id} className="py-3 space-y-2.5">
                  <div className="flex gap-3 items-center">
                    <img 
                      src={item.image} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-contain bg-gray-50 border shrink-0" 
                      onError={(e) => { e.target.src = 'https://placehold.co/150?text=Item'; }}
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-gray-800 uppercase truncate">{item.title}</h4>
                      <span className="text-xs font-black text-cyan-600 block mt-0.5">₹{item.price?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-2.5 rounded-xl border text-[11px] space-y-0.5 font-medium text-gray-500">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Merchant Profile:</p>
                    <p><span className="text-gray-700 font-semibold">Seller:</span> {item.seller?.name || "Verified App Merchant"}</p>
                    <p><span className="text-gray-700 font-semibold">Contact:</span> {item.seller?.phone || "Unavailable"}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-xs font-medium text-gray-400 uppercase tracking-wider">
                <span>Subtotal Items</span>
                <span className="text-gray-900 font-black">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs font-medium text-gray-400 uppercase tracking-wider">
                <span>Shipping Fee</span>
                <span className="text-emerald-600 font-black text-[10px]">FREE</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-gray-900">
                <span className="text-xs font-black uppercase tracking-wider">Total Amount</span>
                <span className="text-lg font-black text-cyan-600">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="mt-6 w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition disabled:opacity-50 cursor-pointer text-center shadow-xs"
            >
              {isProcessing ? 'Processing Transaction...' : 'Confirm & Place Order'}
            </button>
          </div>
        </div>

      </div>

      {/* CONFIRMATION OVERLAY */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl max-w-md w-full border border-gray-100 shadow-xl text-center">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 border border-emerald-100">✓</div>
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Order Confirmed!</h3>
            <p className="text-xs font-medium text-gray-400 mt-1 uppercase tracking-wider">Thank you for purchasing with CheckIt!</p>
            
            <div className="bg-gray-50 p-4 rounded-xl text-left my-6 space-y-2 border border-gray-100 text-xs font-medium text-gray-600">
              <p><span className="font-bold text-gray-400 uppercase text-[9px] block">Shipped Recipient:</span> {shippingInfo.fullName}</p>
              <p><span className="font-bold text-gray-400 uppercase text-[9px] block">Delivery Location Destination:</span> {shippingInfo.address || "Not Provided"}{shippingInfo.city ? `, ${shippingInfo.city}` : ""}{shippingInfo.state ? `, ${shippingInfo.state}` : ""}{shippingInfo.pincode ? ` - ${shippingInfo.pincode}` : ""}</p>
            </div>

            <button onClick={() => navigate('/')} className="w-full py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer">
              Back to Home Marketplace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}