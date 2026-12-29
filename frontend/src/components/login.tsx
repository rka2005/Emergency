'use client';

import React, { useState, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, User, MapPin, Phone, ArrowLeft, ArrowRight, ShieldCheck, Clock, X, CheckCircle2 } from 'lucide-react';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export function saveUserSession(userData: UserProfile | null) {
  if (typeof window === 'undefined') return;
  if (userData) {
    localStorage.setItem('medirush_user', JSON.stringify(userData));
  } else {
    localStorage.removeItem('medirush_user');
  }
  window.dispatchEvent(new Event('medirush_auth_change'));
}

export function useStoredUser(): UserProfile | null {
  const raw = React.useSyncExternalStore(
    (callback) => {
      window.addEventListener('storage', callback);
      window.addEventListener('medirush_auth_change', callback);
      return () => {
        window.removeEventListener('storage', callback);
        window.removeEventListener('medirush_auth_change', callback);
      };
    },
    () => {
      try {
        return localStorage.getItem('medirush_user');
      } catch {
        return null;
      }
    },
    () => null
  );

  return React.useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, [raw]);
}

export interface LoginProps {
  initialMode?: 'signin' | 'signup';
  onAuthSuccess?: (loggedInUser: UserProfile) => void;
  onBackToLanding?: () => void;
  isModal?: boolean;
  onClose?: () => void;
}

export function LoginForm({
  initialMode = 'signin',
  onAuthSuccess,
  onClose,
}: LoginProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get('mode');

  const defaultMode = modeParam === 'signup' || modeParam === 'signin' ? modeParam : initialMode;
  const [selectedMode, setSelectedMode] = useState<'signin' | 'signup' | null>(null);
  const mode = selectedMode ?? defaultMode;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const handleDemoFill = () => {
    setName('Aarav Sharma');
    setEmail('aarav.sharma@example.com');
    setPassword('SastaBazar@2026');
    setPhone('+91 98765 43210');
    setAddress('Flat 402, Emerald Heights, Sector 18');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.includes('@') || password.length < 6) {
      setError('Please enter a valid email address and a password of at least 6 characters.');
      return;
    }

    if (mode === 'signup' && (!name.trim() || !address.trim())) {
      setError('Please provide your full name and doorstep delivery address for 1-hour dispatch.');
      return;
    }

    const userData: UserProfile = {
      name: mode === 'signup' ? name : (name || 'Aarav Sharma'),
      email,
      phone: phone || '+91 98765 43210',
      address: address || 'Flat 402, Emerald Heights, Sector 18',
    };

    saveUserSession(userData);
    if (onAuthSuccess) {
      onAuthSuccess(userData);
    } else {
      router.push('/dashboard');
    }

    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="w-full">
      {/* Top Header inside Card */}
      <div className="text-center mb-6">
        <div className="flex justify-center mb-3">
          <img
            src="/sasta-bazar.png"
            alt="Sasta-Bazar Logo"
            className="h-16 w-16 object-contain rounded-2xl shadow-sm border border-slate-100"
          />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          Sasta<span className="text-teal-700">Bazar</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Fast & Affordable Healthcare • 1-Hour Doorstep Delivery
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 p-1 bg-slate-100/90 rounded-2xl mb-5 border border-slate-200/60">
        <button
          type="button"
          onClick={() => { setSelectedMode('signin'); setError(''); }}
          className={`py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${mode === 'signin'
            ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50 scale-[1.01]'
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
            }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setSelectedMode('signup'); setError(''); }}
          className={`py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${mode === 'signup'
            ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50 scale-[1.01]'
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
            }`}
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium animate-in fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <div className="animate-in fade-in duration-200">
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Patient Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
            />
          </div>
        </div>

        {mode === 'signup' && (
          <div className="space-y-3.5 animate-in fade-in duration-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (for Rider OTP)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">1-Hour Express Delivery Address</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House No., Street, Landmark"
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-press w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold rounded-xl shadow-md shadow-emerald-700/20 text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{mode === 'signin' ? 'Sign In to Order Medicines' : 'Create Account & Start Ordering'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Auto-Fill Demo Credentials Button */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={handleDemoFill}
          className="btn-press w-full py-2.5 px-3 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-200 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
          <span>Auto-Fill Demo Patient Credentials</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-medium">
        <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> CDSCO Licensed & SSL Encrypted</span>
        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-600" /> ≤ 60 Min Express Delivery</span>
      </div>
    </div>
  );
}

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onAuthSuccess?: (loggedInUser: UserProfile) => void;
}

export function LoginModal({ isOpen, onClose, initialMode = 'signin', onAuthSuccess }: LoginModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-md animate-backdrop-fade"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-white/95 backdrop-blur-2xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-emerald-100/60 animate-modal-pop">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:scale-90 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <LoginForm
          initialMode={initialMode}
          onAuthSuccess={onAuthSuccess}
          isModal={true}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

export default function LoginPage(props: LoginProps) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading Patient Portal...</div>}>
      <div className="min-h-screen bg-slate-50/80 flex flex-col justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
          <Link
            href="/"
            onClick={(e) => {
              if (props.onBackToLanding) {
                e.preventDefault();
                props.onBackToLanding();
              }
            }}
            className="btn-press inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sasta Bazar Home
          </Link>

          <div className="bg-white py-6 sm:py-8 px-5 sm:px-10 shadow-xl rounded-3xl border border-slate-200">
            <LoginForm {...props} />
          </div>
        </div>
      </div>
    </Suspense>
  );
}