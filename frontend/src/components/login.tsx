'use client';

import React, { useState, Suspense, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Mail, Lock, User, MapPin, Phone, ArrowLeft, ArrowRight,
  ShieldCheck, Clock, X, Eye, EyeOff, CheckCircle2, Sparkles
} from 'lucide-react';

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

type ActiveField = 'idle' | 'name' | 'email' | 'password' | 'phone' | 'address';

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
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  // Interactive logo & submission states
  const [activeField, setActiveField] = useState<ActiveField>('idle');
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });
  const [boostActive, setBoostActive] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  // Live completion progress (0 - 100%)
  const completionPct = useMemo(() => {
    if (mode === 'signin') {
      const checks = [email.includes('@'), password.length >= 6];
      return Math.round((checks.filter(Boolean).length / checks.length) * 100);
    }
    const checks = [
      name.trim().length >= 2,
      email.includes('@'),
      password.length >= 6,
      phone.trim().length >= 8,
      address.trim().length >= 5,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [mode, name, email, password, phone, address]);

  const logoStatusText = useMemo(() => {
    if (isLaunching) return 'Dispatching Patient Portal...';
    if (boostActive) return '1-Hour Express Hub Ready';
    if (activeField === 'password') return '256-Bit Encrypted Password';
    if (activeField === 'address') return 'Mapping Nearest 3km Dark-Store';
    if (activeField === 'phone') return 'Rider Delivery OTP Enabled';
    if (activeField === 'email' || activeField === 'name') return 'Verifying Patient Profile';
    if (completionPct === 100) return 'All Set — Ready to Ride';
    return mode === 'signin' ? 'Fast & Affordable Pharmacy' : 'Setup 1-Hour Express Profile';
  }, [isLaunching, boostActive, activeField, completionPct, mode]);

  const handleLogoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (0.5 - py) * 18,
      y: (px - 0.5) * 18,
      glareX: px * 100,
      glareY: py * 100,
    });
  };

  const handleLogoMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
  };

  const handleLogoBoost = () => {
    setBoostActive(true);
    setTimeout(() => setBoostActive(false), 750);
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeCount((c) => c + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLaunching) return;
    setError('');

    if (!email.includes('@') || password.length < 6) {
      triggerError('Please enter a valid email address and a password of at least 6 characters.');
      return;
    }

    if (mode === 'signup' && (!name.trim() || !address.trim())) {
      triggerError('Please provide your full name and doorstep delivery address for 1-hour dispatch.');
      return;
    }

    const userData: UserProfile = {
      name: mode === 'signup' ? name.trim() : (name.trim() || email.split('@')[0]),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };

    setIsLaunching(true);
    saveUserSession(userData);

    setTimeout(() => {
      if (onAuthSuccess) {
        onAuthSuccess(userData);
      } else {
        router.push('/dashboard');
      }
      if (onClose) {
        onClose();
      }
    }, 650);
  };

  const isTypingActive = activeField !== 'idle' || boostActive;

  return (
    <div className="w-full">
      <style>{`
        @keyframes lf-form-in {
          0% { opacity: 0; transform: translateY(14px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes lf-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes lf-streak {
          0% { transform: translateX(8px); opacity: 0; }
          35% { opacity: 0.9; }
          100% { transform: translateX(-22px); opacity: 0; }
        }
        @keyframes lf-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes lf-launch {
          0% { transform: translateX(0) rotate(0deg) scale(1); opacity: 1; }
          30% { transform: translateX(-6px) rotate(-4deg) scale(1.04); opacity: 1; }
          100% { transform: translateX(90px) rotate(6deg) scale(0.92); opacity: 0; }
        }
        .lf-stagger {
          opacity: 0;
          animation: lf-form-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .lf-float { animation: lf-float 3.4s ease-in-out infinite; }
        .lf-streak-1 { animation: lf-streak 0.65s ease-out infinite; }
        .lf-streak-2 { animation: lf-streak 0.65s ease-out 0.18s infinite; }
        .lf-streak-3 { animation: lf-streak 0.65s ease-out 0.34s infinite; }
        .lf-shake { animation: lf-shake 0.38s ease-in-out; }
        .lf-launch { animation: lf-launch 0.62s cubic-bezier(0.55, 0.06, 0.68, 0.19) forwards; }
        @media (prefers-reduced-motion: reduce) {
          .lf-stagger, .lf-float, .lf-streak-1, .lf-streak-2, .lf-streak-3, .lf-shake, .lf-launch {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Interactive Brand Logo Stage */}
      <div className="text-center mb-5 lf-stagger" style={{ animationDelay: '0ms' }}>
        <div className="relative flex items-center justify-center mb-3">
          {/* Ambient Mint-to-Teal Glow Matching Brand Logo */}
          <div
            aria-hidden="true"
            className={`absolute h-24 w-24 rounded-full blur-2xl transition-all duration-500 ${
              activeField === 'password'
                ? 'bg-[#004782]/30 scale-110'
                : boostActive || isLaunching
                ? 'bg-[#45D89C]/50 scale-125'
                : 'bg-[#2BB598]/30 scale-100'
            }`}
          />

          {/* Interactive Speed Streaks When Typing / Revving / Submitting */}
          {(isTypingActive || isLaunching) && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[calc(50%-72px)] flex flex-col gap-1.5"
            >
              <span className="lf-streak-1 block h-0.5 w-6 rounded-full bg-[#45D89C]" />
              <span className="lf-streak-2 block h-0.5 w-8 rounded-full bg-[#1F8E88]" />
              <span className="lf-streak-3 block h-0.5 w-5 rounded-full bg-[#004782]" />
            </div>
          )}

          {/* 3D Tilt Interactive Logo Badge */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Emergency Brand Logo — Click for Express Boost"
            onClick={handleLogoBoost}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleLogoBoost();
              }
            }}
            onMouseMove={handleLogoMouseMove}
            onMouseLeave={handleLogoMouseLeave}
            style={{ perspective: '600px' }}
            className={`relative cursor-pointer select-none focus:outline-none ${
              isLaunching ? 'lf-launch' : 'lf-float'
            }`}
          >
            <div
              style={{
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) ${
                  boostActive ? 'scale(1.08) translateX(5px)' : activeField !== 'idle' ? 'scale(1.03)' : 'scale(1)'
                }`,
                transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative h-20 w-20 rounded-[22px] bg-white p-1.5 shadow-lg shadow-[#1F8E88]/20 ring-1 ring-slate-200/90 overflow-hidden"
            >
              <img
                src="/sasta-bazar.png"
                alt="Emergency Brand Logo"
                className="h-full w-full object-contain rounded-2xl"
              />
              {/* Interactive Specular Glare */}
              <div
                aria-hidden="true"
                style={{
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.55) 0%, transparent 65%)`,
                }}
                className="pointer-events-none absolute inset-0 rounded-[22px]"
              />
            </div>

            {/* Context Badge on Logo Corner */}
            <span
              className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm transition-all duration-300 ${
                activeField === 'password'
                  ? 'bg-[#004782] text-white scale-110'
                  : completionPct === 100
                  ? 'bg-[#1F8E88] text-white scale-110'
                  : 'bg-[#0E4B45] text-[#45D89C]'
              }`}
            >
              {activeField === 'password' ? (
                <Lock className="w-3 h-3" />
              ) : completionPct === 100 ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
            </span>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
          Emergency
        </h2>

        {/* Live Reactive Pill */}
        <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100/90 border border-slate-200/80 text-xs sm:text-[13px] font-semibold text-[#0E4B45] transition-all">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#45D89C] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1F8E88]" />
          </span>
          <span>{logoStatusText}</span>
        </div>

        {/* Live Form Completion Progress Track */}
        <div className="mt-3.5 mx-auto max-w-[220px]">
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#45D89C] via-[#1F8E88] to-[#004782] transition-all duration-500 ease-out"
              style={{ width: `${Math.max(8, completionPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Animated Sliding Mode Switcher Tabs */}
      <div
        className="relative grid grid-cols-2 p-1 bg-slate-100/90 rounded-2xl mb-5 border border-slate-200/70 lf-stagger"
        style={{ animationDelay: '60ms' }}
      >
        <div
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-sm border border-slate-200/60 transition-transform duration-300 ease-out"
          style={{
            transform: mode === 'signup' ? 'translateX(100%)' : 'translateX(0%)',
          }}
        />
        <button
          type="button"
          onClick={() => {
            setSelectedMode('signin');
            setError('');
          }}
          className={`relative z-10 py-2.5 text-sm font-bold rounded-xl transition-colors duration-200 cursor-pointer ${
            mode === 'signin' ? 'text-[#004782]' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedMode('signup');
            setError('');
          }}
          className={`relative z-10 py-2.5 text-sm font-bold rounded-xl transition-colors duration-200 cursor-pointer ${
            mode === 'signup' ? 'text-[#004782]' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Validation Error with Shake Feedback */}
      {error && (
        <div
          key={shakeCount}
          className="lf-shake mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium"
        >
          {error}
        </div>
      )}

      {/* Animated Forming Fields */}
      <form key={mode} onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div className="lf-stagger" style={{ animationDelay: '80ms' }}>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Full Patient Name
            </label>
            <div className="relative group">
              <User
                className={`w-4 h-4 absolute left-3.5 top-3.5 transition-colors ${
                  activeField === 'name' ? 'text-[#1F8E88]' : 'text-slate-400'
                }`}
              />
              <input
                type="text"
                required
                value={name}
                onFocus={() => setActiveField('name')}
                onBlur={() => setActiveField('idle')}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/80 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F8E88]/30 focus:bg-white focus:border-[#1F8E88] transition"
              />
            </div>
          </div>
        )}

        <div className="lf-stagger" style={{ animationDelay: mode === 'signup' ? '130ms' : '90ms' }}>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Email Address
          </label>
          <div className="relative group">
            <Mail
              className={`w-4 h-4 absolute left-3.5 top-3.5 transition-colors ${
                activeField === 'email' ? 'text-[#1F8E88]' : 'text-slate-400'
              }`}
            />
            <input
              type="email"
              required
              value={email}
              onFocus={() => setActiveField('email')}
              onBlur={() => setActiveField('idle')}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/80 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F8E88]/30 focus:bg-white focus:border-[#1F8E88] transition"
            />
          </div>
        </div>

        <div className="lf-stagger" style={{ animationDelay: mode === 'signup' ? '180ms' : '150ms' }}>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Password
          </label>
          <div className="relative group">
            <Lock
              className={`w-4 h-4 absolute left-3.5 top-3.5 transition-colors ${
                activeField === 'password' ? 'text-[#004782]' : 'text-slate-400'
              }`}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onFocus={() => setActiveField('password')}
              onBlur={() => setActiveField('idle')}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-11 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/80 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004782]/25 focus:bg-white focus:border-[#004782] transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-3 p-0.5 text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mode === 'signup' && (
          <>
            <div className="lf-stagger" style={{ animationDelay: '230ms' }}>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Mobile Number (for Rider OTP)
              </label>
              <div className="relative group">
                <Phone
                  className={`w-4 h-4 absolute left-3.5 top-3.5 transition-colors ${
                    activeField === 'phone' ? 'text-[#1F8E88]' : 'text-slate-400'
                  }`}
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onFocus={() => setActiveField('phone')}
                  onBlur={() => setActiveField('idle')}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/80 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F8E88]/30 focus:bg-white focus:border-[#1F8E88] transition"
                />
              </div>
            </div>

            <div className="lf-stagger" style={{ animationDelay: '280ms' }}>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                1-Hour Express Delivery Address
              </label>
              <div className="relative group">
                <MapPin
                  className={`w-4 h-4 absolute left-3.5 top-3.5 transition-colors ${
                    activeField === 'address' ? 'text-[#1F8E88]' : 'text-slate-400'
                  }`}
                />
                <input
                  type="text"
                  required
                  value={address}
                  onFocus={() => setActiveField('address')}
                  onBlur={() => setActiveField('idle')}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House No., Street, Landmark"
                  className="w-full pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/80 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F8E88]/30 focus:bg-white focus:border-[#1F8E88] transition"
                />
              </div>
            </div>
          </>
        )}

        <div className="pt-1 lf-stagger" style={{ animationDelay: mode === 'signup' ? '330ms' : '210ms' }}>
          <button
            type="submit"
            disabled={isLaunching}
            className="btn-press w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold rounded-xl shadow-md shadow-emerald-700/20 text-sm sm:text-base cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isLaunching ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/80 border-t-transparent animate-spin" />
                  <span>Launching Express Portal...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'signin'
                      ? 'Sign In to Order Medicines'
                      : 'Create Account & Start Ordering'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </span>
          </button>
        </div>
      </form>

      {/* Bottom Clinical Trust Strip */}
      <div
        className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-slate-600 font-medium lf-stagger"
        style={{ animationDelay: mode === 'signup' ? '380ms' : '260ms' }}
      >
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1F8E88]" />
          CDSCO Licensed &amp; SSL Encrypted
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#004782]" />
          ≤ 60 Min Express Delivery
        </span>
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

export function LoginModal({
  isOpen,
  onClose,
  initialMode = 'signin',
  onAuthSuccess,
}: LoginModalProps) {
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
      <div className="relative w-full max-w-md max-h-[92vh] bg-white/95 text-slate-900 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden animate-modal-pop flex flex-col">
        {/* Top Accent Specular Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-0.5 z-10 bg-gradient-to-r from-transparent via-[#45D89C] to-transparent"
        />

        {/* Pinned Close Button (always above content & never scrolled away) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 p-2 rounded-xl bg-white/90 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 shadow-xs active:scale-90 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto p-5 sm:p-8">
          <LoginForm
            initialMode={initialMode}
            onAuthSuccess={onAuthSuccess}
            isModal={true}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage(props: LoginProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading Patient Portal...
        </div>
      }
    >
      <div className="relative min-h-screen overflow-hidden bg-slate-50 flex flex-col justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
        {/* Subtle Brand-Tinted Ambient Background Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#45D89C]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-[#004782]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative w-full max-w-md mx-auto">
          <Link
            href="/"
            onClick={(e) => {
              if (props.onBackToLanding) {
                e.preventDefault();
                props.onBackToLanding();
              }
            }}
            className="btn-press inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#004782] mb-5 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Emergency Home
          </Link>

          <div className="relative bg-white/95 text-slate-900 backdrop-blur-xl py-7 sm:py-9 px-5 sm:px-9 shadow-xl shadow-slate-900/5 rounded-3xl border border-slate-200/90 overflow-hidden">
            {/* Subtle Brand Gradient Top Bar */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#45D89C] via-[#1F8E88] to-[#004782]"
            />
            <Link
              href="/"
              onClick={(e) => {
                if (props.onBackToLanding) {
                  e.preventDefault();
                  props.onBackToLanding();
                }
              }}
              aria-label="Close login page"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 p-2 rounded-xl bg-white/90 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 shadow-xs active:scale-90 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </Link>
            <LoginForm {...props} />
          </div>
        </div>
      </div>
    </Suspense>
  );
}