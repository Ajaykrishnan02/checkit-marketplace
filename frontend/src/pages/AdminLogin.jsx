import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/admin-login', { adminId, password });
      sessionStorage.setItem('adminVerified', 'true'); // Temporarily logs admin session in browser memory
      navigate('/admin-panel');
    } catch (err) {
      setError(err.response?.data?.message || 'Access Denied');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-gray-200 shadow-md">
        <div className="text-center mb-6">
          <span className="text-3xl">🛡️</span>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight mt-2">ADMIN PANEL PORTAL</h2>
          <p className="text-xs text-gray-400 mt-1">Authorized access checkpoint controls</p>
        </div>
        {error && <div className="mb-4 p-2.5 bg-red-50 text-red-600 border border-red-200 rounded text-xs font-bold">{error}</div>}
        <form onSubmit={handleAdminSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1">Admin ID</label>
            <input type="text" required value={adminId} onChange={(e) => setAdminId(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-red-500" placeholder="Enter Admin Username" />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1">Secure Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:border-red-500" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-md transition cursor-pointer">
            Authenticate Access
          </button>
        </form>
      </div>
    </div>
  );
}