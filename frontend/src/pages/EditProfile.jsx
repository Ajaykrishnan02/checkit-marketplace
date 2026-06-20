import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function EditProfile() {
  const { user, updateProfile, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '' 
  });

  // Verification status gates
  const [verificationStatus, setVerificationStatus] = useState({
    emailVerified: true,
    phoneVerified: true
  });

  const [loadingStates, setLoadingStates] = useState({
    save: false,
    email: false,
    phone: false
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Hydrate local form state smoothly when context finishes mounting
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        password: ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Flag changes to force re-verification steps if they touch old fields
    if (name === 'email') {
      setVerificationStatus(prev => ({ ...prev, emailVerified: value === user?.email }));
    }
    if (name === 'phone') {
      setVerificationStatus(prev => ({ ...prev, phoneVerified: value === user?.phone }));
    }
  };

  // 🍏 MOCK EMAIL RE-VERIFICATION HANDLER
  const triggerEmailVerification = () => {
    if (!formData.email) return;
    setLoadingStates(prev => ({ ...prev, email: true }));
    setError('');
    setSuccess('');

    setTimeout(() => {
      setVerificationStatus(prev => ({ ...prev, emailVerified: true }));
      setSuccess('Mock email updated and verified successfully!');
      setLoadingStates(prev => ({ ...prev, email: false }));
    }, 1000);
  };

  // 🍏 MOCK PHONE SMS OTP RE-VERIFICATION HANDLER
  const triggerPhoneVerification = () => {
    if (!formData.phone) return;
    setLoadingStates(prev => ({ ...prev, phone: true }));
    setError('');
    setSuccess('');

    setTimeout(() => {
      const otpInput = prompt("Enter the mock verification code texted to your phone (Enter 123456):");
      if (otpInput && otpInput.trim() === '123456') {
        setVerificationStatus(prev => ({ ...prev, phoneVerified: true }));
        setSuccess('Your new phone number has been verified successfully via mock handshake!');
      } else if (otpInput) {
        setError('Incorrect mock token code. Profile settings require "123456".');
      }
      setLoadingStates(prev => ({ ...prev, phone: false }));
    }, 1000);
  };

  // MASTER UPDATE METHOD UTILIING INTERCONNECTED WRAPPER ROUTINES
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!verificationStatus.emailVerified || !verificationStatus.phoneVerified) {
      setError('Please verify your updated communication credentials before saving.');
      return;
    }

    if (!formData.address.trim()) {
      setError('A valid location address is required.');
      return;
    }

    setLoadingStates(prev => ({ ...prev, save: true }));

    try {
      // 🍏 THE CRITICAL RENDER FIX: Consume changes straight through our centralized AuthContext state wrapper!
      const result = await updateProfile(
        formData.name,
        formData.email,
        formData.phone,
        formData.address,
        formData.password
      );

      if (result && result.success) {
        setSuccess('Profile records updated successfully!');
        setTimeout(() => navigate('/'), 1500);
      } else {
        setError(result?.message || 'An error occurred while updating profile.');
      }
    } catch (err) {
      console.error("Profile submit workflow collision error:", err);
      setError('An error occurred while updating profile.');
    } finally {
      setLoadingStates(prev => ({ ...prev, save: false }));
    }
  };

  const handleProfileLogout = () => {
    logout();
    sessionStorage.clear();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 px-4 py-12 text-left">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-gray-200 shadow-xs relative">
        
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black tracking-tight text-gray-900">EDIT PROFILE</h2>
          <p className="text-xs text-gray-400 mt-1">Modify your marketplace identity and verification settings</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-md">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-xs font-semibold rounded-md">
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          
          {/* Full Name Input Field */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" />
          </div>

          {/* Email Address Modification Row */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Email Address</label>
            <div className="flex gap-2">
              <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" />
              {!verificationStatus.emailVerified && (
                <button 
                  type="button" 
                  disabled={loadingStates.email || !formData.email}
                  onClick={triggerEmailVerification} 
                  className="px-3 py-2 rounded-md font-bold text-[10px] uppercase border bg-cyan-50 border-cyan-200 text-cyan-600 hover:bg-cyan-100 transition tracking-wider cursor-pointer"
                >
                  {loadingStates.email ? 'Verifying...' : 'Verify'}
                </button>
              )}
              {verificationStatus.emailVerified && (
                <span className="px-3 py-2 text-[10px] bg-green-50 text-green-600 font-extrabold border border-green-200 rounded-md flex items-center">Verified ✓</span>
              )}
            </div>
          </div>

          {/* Phone Number Modification Row */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Phone Number</label>
            <div className="flex gap-2">
              <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" />
              {!verificationStatus.phoneVerified && (
                <button 
                  type="button" 
                  disabled={loadingStates.phone || !formData.phone}
                  onClick={triggerPhoneVerification} 
                  className="px-3 py-2 rounded-md font-bold text-[10px] uppercase border bg-cyan-50 border-cyan-200 text-cyan-600 hover:bg-cyan-100 transition tracking-wider cursor-pointer"
                >
                  {loadingStates.phone ? 'Sending...' : 'Send OTP'}
                </button>
              )}
              {verificationStatus.phoneVerified && (
                <span className="px-3 py-2 text-[10px] bg-green-50 text-green-600 font-extrabold border border-green-200 rounded-md flex items-center">Verified ✓</span>
              )}
            </div>
          </div>

          {/* Simplified Address Text Input */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Physical Location Address</label>
            <input 
              type="text" 
              name="address"
              required
              value={formData.address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" 
              placeholder="Type your current town, city or address string manually..." 
            />
          </div>

          {/* Optional Password Update Entry Block */}
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">New Password (Leave blank to keep unchanged)</label>
            <input type="password" name="password" minLength="6" value={formData.password} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="••••••••" />
          </div>

          {/* Action Form Grid Call-to-actions */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button 
              type="button" 
              onClick={() => navigate('/')} 
              className="w-full py-2.5 rounded-md border border-gray-300 text-gray-600 font-bold text-xs uppercase tracking-wider hover:bg-gray-50 transition cursor-pointer text-center"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loadingStates.save} 
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase rounded-md tracking-wider transition disabled:opacity-50 cursor-pointer shadow-3xs text-center"
            >
              {loadingStates.save ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Sign-Out Section */}
        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
          <button
            onClick={handleProfileLogout}
            className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-red-600 transition cursor-pointer"
          >
            Sign Out From Account
          </button>
        </div>

      </div>
    </div>
  );
}