import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    phone: '',
    address: '' 
  });

  const [verificationStatus, setVerificationStatus] = useState({
    emailVerified: false,
    phoneVerified: false
  });

  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [showPhoneOtpField, setShowPhoneOtpField] = useState(false);

  const [loadingStates, setLoadingStates] = useState({ 
    register: false, 
    email: false, 
    phone: false,
    phoneVerifySubmit: false
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // 🍏 MOCK EMAIL VERIFICATION: Instant simulated verification
  const triggerEmailVerification = () => {
    if (!formData.email) return;
    setLoadingStates(prev => ({ ...prev, email: true }));
    setError('');
    setSuccess('');
    
    setTimeout(() => {
      setVerificationStatus(prev => ({ ...prev, emailVerified: true }));
      setSuccess('Mock email verification successful!');
      setLoadingStates(prev => ({ ...prev, email: false }));
    }, 1000);
  };

  // 🍏 MOCK PHONE OTP GENERATION: Displays OTP input and gives a hint
  const triggerPhoneVerification = () => {
    if (!formData.phone) return;
    setLoadingStates(prev => ({ ...prev, phone: true }));
    setError('');
    setSuccess('');
    
    setTimeout(() => {
      setShowPhoneOtpField(true);
      setSuccess('Mock OTP sent! Enter "123456" to verify phone.');
      setLoadingStates(prev => ({ ...prev, phone: false }));
    }, 1000);
  };

  // 🍏 MOCK OTP CHECKSUM CODE VERIFICATION
  const handleConfirmPhoneOtp = () => {
    if (!phoneOtpInput) return;
    setLoadingStates(prev => ({ ...prev, phoneVerifySubmit: true }));
    setError('');
    setSuccess('');
    
    setTimeout(() => {
      if (phoneOtpInput.trim() === '123456') {
        setVerificationStatus(prev => ({ ...prev, phoneVerified: true }));
        setShowPhoneOtpField(false);
        setSuccess('Your mobile number has been authenticated smoothly!');
      } else {
        setError('Incorrect mock code. Please enter "123456".');
      }
      setLoadingStates(prev => ({ ...prev, phoneVerifySubmit: false }));
    }, 800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!verificationStatus.emailVerified || !verificationStatus.phoneVerified) {
      setError('Please complete both Email and Phone verification steps before creating an account.');
      return;
    }

    if (!formData.address.trim()) {
      setError('A valid physical address is required.');
      return;
    }

    setLoadingStates(prev => ({ ...prev, register: true }));

    try {
      const result = await register(
        formData.name, 
        formData.email, 
        formData.password, 
        formData.phone,
        formData.address
      );
      
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An error occurred during profile registration.');
    } finally {
      setLoadingStates(prev => ({ ...prev, register: false }));
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 px-4 py-12 text-left">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-gray-200 shadow-xs">
        
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black tracking-tight text-gray-900">CREATE ACCOUNT</h2>
          <p className="text-xs text-gray-500 mt-1">Join CHECKIT! to start listing items instantly</p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="John Doe" />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Email Address</label>
            <div className="flex gap-2">
              <input type="email" name="email" required disabled={verificationStatus.emailVerified} value={formData.email} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600 disabled:bg-gray-50 disabled:text-gray-400" placeholder="name@example.com" />
              <button type="button" disabled={verificationStatus.emailVerified || loadingStates.email || !formData.email} onClick={triggerEmailVerification} className={`px-3 py-2 rounded-md font-bold text-[10px] uppercase border transition tracking-wider ${verificationStatus.emailVerified ? 'bg-green-50 border-green-200 text-green-600 font-extrabold' : 'bg-cyan-50 border-cyan-200 text-cyan-600 hover:bg-cyan-100 cursor-pointer'}`}>
                {loadingStates.email ? 'Verifying...' : verificationStatus.emailVerified ? 'Verified ✓' : 'Verify'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Phone Number</label>
            <div className="flex gap-2">
              <input type="tel" name="phone" required disabled={verificationStatus.phoneVerified} value={formData.phone} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600 disabled:bg-gray-50 disabled:text-gray-400" placeholder="e.g., +91 9876543210" />
              <button type="button" disabled={verificationStatus.phoneVerified || loadingStates.phone || !formData.phone} onClick={triggerPhoneVerification} className={`px-3 py-2 rounded-md font-bold text-[10px] uppercase border transition tracking-wider ${verificationStatus.phoneVerified ? 'bg-green-50 border-green-200 text-green-600 font-extrabold' : 'bg-cyan-50 border-cyan-200 text-cyan-600 hover:bg-cyan-100 cursor-pointer'}`}>
                {loadingStates.phone ? 'Sending...' : verificationStatus.phoneVerified ? 'Verified ✓' : 'Send OTP'}
              </button>
            </div>
            
            {showPhoneOtpField && (
              <div className="flex gap-2 mt-2 bg-slate-50 p-2 rounded-md border border-gray-200">
                <input type="text" maxLength="6" placeholder="Enter 123456" value={phoneOtpInput} onChange={(e) => setPhoneOtpInput(e.target.value)} className="flex-1 px-3 py-1.5 border border-gray-300 bg-white rounded-md text-sm focus:outline-none focus:border-cyan-600 text-center font-bold tracking-widest" />
                <button type="button" disabled={loadingStates.phoneVerifySubmit || !phoneOtpInput} onClick={handleConfirmPhoneOtp} className="px-4 py-1.5 bg-cyan-600 text-white rounded-md font-bold text-xs uppercase tracking-wider hover:bg-cyan-700 cursor-pointer transition">
                  {loadingStates.phoneVerifySubmit ? 'Checking...' : 'Submit'}
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Physical Address / Location</label>
            <input type="text" name="address" required value={formData.address} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="Enter your street, town, or city name..." />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">Password</label>
            <input type="password" name="password" required minLength="6" value={formData.password} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-cyan-600" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loadingStates.register} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase rounded-md tracking-wider transition disabled:opacity-50 cursor-pointer">
            {loadingStates.register ? 'Creating Profile...' : 'Register Profile'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-cyan-600 hover:underline">Sign In here</Link>
        </p>
      </div>
    </div>
  );
}