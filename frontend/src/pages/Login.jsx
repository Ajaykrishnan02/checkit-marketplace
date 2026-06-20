import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-gray-200 shadow-xs">
        
        {/* Title Alignment Format */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black tracking-tight text-gray-900">WELCOME BACK</h2>
          <p className="text-xs text-gray-500 mt-1">Sign in to access your listed products and profile</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="name@example.com" />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase tracking-wider rounded-md transition disabled:opacity-50 cursor-pointer">
            {loading ? 'Verifying Account...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-600">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-cyan-600 hover:underline">Register here</Link>
        </p>

        {/* 🍏 THE SECRET GATEWAY LINK: Clean line divider + discrete route redirect into /admin */}
        <div className="mt-4 pt-4 border-t border-gray-100 text-center">
          <Link 
            to="/admin" 
            className="text-[10px] font-bold tracking-wider text-gray-400 hover:text-cyan-600 uppercase transition"
          >
            🔒 Security Gateway: Admin Access
          </Link>
        </div>

      </div>
    </div>
  );
}