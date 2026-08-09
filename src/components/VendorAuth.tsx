import React, { useState, useEffect } from 'react';
import { VendorUser } from '../types';
import { Store, Mail, Phone, Lock, Sparkles, ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';
import { playScanSuccessSound, playBeep } from '../utils/audio';

interface VendorAuthProps {
  onLoginSuccess: (vendor: VendorUser) => void;
}

const STORAGE_KEY = 'showcasetcg_registered_vendors';

const DEFAULT_ACCOUNTS: VendorUser[] = [];

export const VendorAuth: React.FC<VendorAuthProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'register' | 'login'>('login');

  // Load registered vendors from localStorage
  const [registeredVendors, setRegisteredVendors] = useState<VendorUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved vendor accounts:', e);
    }
    return DEFAULT_ACCOUNTS;
  });

  // Save vendors to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registeredVendors));
    } catch (e) {
      console.warn('Failed to save vendor accounts:', e);
    }
  }, [registeredVendors]);

  // Form Fields
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to construct store name from email if not registered
  const formatStoreNameFromEmail = (userEmail: string) => {
    const handle = userEmail.split('@')[0] || 'Vendor';
    const domain = userEmail.split('@')[1]?.split('.')[0] || '';
    
    if (domain && !['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud'].includes(domain.toLowerCase())) {
      const formattedDomain = domain.charAt(0).toUpperCase() + domain.slice(1);
      return `${formattedDomain} TCG Collectibles`;
    }
    const formattedHandle = handle.charAt(0).toUpperCase() + handle.slice(1);
    return `${formattedHandle}'s Kiosk Store`;
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!companyName.trim()) {
      setErrorMsg('Please enter your Company Name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!telephone.trim()) {
      setErrorMsg('Please enter your telephone contact number.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify.');
      return;
    }

    setIsSubmitting(true);
    playBeep(800, 0.1, 'sine');

    setTimeout(() => {
      const newVendor: VendorUser = {
        id: `vendor-${Date.now()}`,
        companyName: companyName.trim(),
        email: email.trim(),
        telephone: telephone.trim(),
        registeredAt: new Date().toLocaleDateString(),
      };

      setRegisteredVendors((prev) => {
        const filtered = prev.filter((v) => v.email.toLowerCase() !== newVendor.email.toLowerCase());
        return [newVendor, ...filtered];
      });

      playScanSuccessSound();
      setIsSubmitting(false);
      onLoginSuccess(newVendor);
    }, 600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your registered email.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    playBeep(800, 0.1, 'sine');

    setTimeout(() => {
      // Lookup exact vendor by email
      const existingVendor = registeredVendors.find(
        (v) => v.email.toLowerCase() === trimmedEmail
      );

      let loggedInVendor: VendorUser;

      if (existingVendor) {
        loggedInVendor = existingVendor;
      } else {
        // Create matching profile for this email
        loggedInVendor = {
          id: `vendor-logged-${Date.now()}`,
          companyName: formatStoreNameFromEmail(trimmedEmail),
          email: email.trim(),
          telephone: telephone.trim() || '+1 (415) 555-0199',
          registeredAt: new Date().toLocaleDateString(),
        };

        setRegisteredVendors((prev) => [loggedInVendor, ...prev]);
      }

      playScanSuccessSound();
      setIsSubmitting(false);
      onLoginSuccess(loggedInVendor);
    }, 500);
  };

  const handleQuickSelectVendor = (vendor: VendorUser) => {
    playBeep(900, 0.08, 'sine');
    setEmail(vendor.email);
    setPassword('••••••••');
    
    // Auto login after quick select
    setTimeout(() => {
      playScanSuccessSound();
      onLoginSuccess(vendor);
    }, 300);
  };

  return (
    <div className="max-w-xl mx-auto my-4 sm:my-8 p-4 sm:p-8 bg-slate-900/90 border border-blue-900/60 rounded-3xl backdrop-blur-xl shadow-2xl space-y-6 sm:space-y-8 w-full max-w-full min-w-0 overflow-hidden">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-blue-950/80 border border-blue-500/30 rounded-full text-xs font-semibold text-cyan-300">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>KIOSK VENDOR PORTAL REGISTRATION</span>
        </div>
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white font-heading">
          {mode === 'register' ? 'Register Your Vendor Kiosk Account' : 'Vendor Sign In'}
        </h2>
        <p className="text-xs text-blue-200/60 max-w-md mx-auto">
          {mode === 'register'
            ? 'Set up your TCG kiosk profile to start organizing binders, running AI optical pricing, and managing automated sales.'
            : 'Access your vendor dashboard, active binders, and live kiosk sales.'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 bg-slate-950 rounded-2xl border border-blue-900/60 text-xs">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg('');
          }}
          className={`py-2.5 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 ${
            mode === 'login'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'text-blue-300/60 hover:text-white'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Existing Vendor Login</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg('');
          }}
          className={`py-2.5 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 ${
            mode === 'register'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'text-blue-300/60 hover:text-white'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>New Vendor Registration</span>
        </button>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 bg-red-950/80 border border-red-500/40 rounded-xl text-red-300 text-xs font-semibold flex items-center space-x-2 animate-shake">
          <span>⚠️ {errorMsg}</span>
        </div>
      )}

      {/* Form Body */}
      {mode === 'register' ? (
        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          {/* Company Name */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-blue-200 font-semibold flex items-center space-x-1.5">
                <Store className="w-3.5 h-3.5 text-blue-400" />
                <span>Company / Store Name</span>
              </label>
              <span className="text-[10px] text-cyan-300 font-medium bg-cyan-950/80 border border-cyan-800/40 px-2 py-0.5 rounded">
                Viewable by customers
              </span>
            </div>
            <input
              type="text"
              placeholder="e.g. Apex TCG Collectibles"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              required
            />
            <p className="text-[11px] text-blue-300/50 mt-1">
              This company name will be displayed on customer marketplace screens and digital card collections.
            </p>
          </div>

          {/* Email */}
          <div>
            <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>Business Email Address</span>
            </label>
            <input
              type="email"
              placeholder="vendor@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
              required
            />
          </div>

          {/* Telephone */}
          <div>
            <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
              <Phone className="w-3.5 h-3.5 text-blue-400" />
              <span>Telephone Contact Number</span>
            </label>
            <input
              type="tel"
              placeholder="e.g. +1 (415) 890-1234"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
              required
            />
          </div>

          {/* Password Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                <span>Password</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                <span>Confirm Password</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                required
              />
            </div>
          </div>

          {/* Features note */}
          <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-800/40 text-[11px] text-blue-300/80 space-y-1">
            <div className="font-bold text-white flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Included Vendor Features:</span>
            </div>
            <p>✓ Permanent account vault & auto-saved binders & inventory</p>
            <p>✓ Instant 3x3, 4x4, 5x5 Binder layout builder & AI Scanning</p>
            <p>✓ Live TCGPlayer market repricing & CSV exports</p>
            <p>✓ Digital Showcase sharing & Instant QR checkout</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 text-sm transition-all active:scale-98"
          >
            <span>{isSubmitting ? 'Registering Account...' : 'Register & Launch Vendor Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>Registered Business Email</span>
            </label>
            <input
              type="email"
              placeholder="vendor@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-blue-200 font-semibold mb-1.5 flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5 text-blue-400" />
              <span>Password</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 text-sm transition-all active:scale-98"
          >
            <span>{isSubmitting ? 'Signing in...' : 'Sign In to Vendor Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
};

