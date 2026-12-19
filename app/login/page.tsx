'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Phone,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCustomerStore } from '@/lib/customer-store';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/account';
  const reducedMotion = useReducedMotion();

  const { fetchUser, setUser } = useCustomerStore();
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register state
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerAddress, setRegisterAddress] = useState('');
  const [registerPincode, setRegisterPincode] = useState('');
  const [registerCity, setRegisterCity] = useState('');
  const [registerState, setRegisterState] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchUser().then((loggedInUser) => {
      if (loggedInUser) {
        router.push(redirectUrl);
      }
    });
  }, [fetchUser, router, redirectUrl]);

  // Handle Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setSuccessMsg('Welcome back! Redirecting...');
        setTimeout(() => {
          router.push(redirectUrl);
        }, 600);
      } else {
        setErrorMsg(data.error || 'Failed to sign in. Please verify your credentials.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Register
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerName,
          phone: registerPhone,
          email: registerEmail,
          password: registerPassword,
          address: registerAddress,
          pincode: registerPincode,
          city: registerCity,
          state: registerState,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setSuccessMsg('Account created successfully! Redirecting...');
        setTimeout(() => {
          router.push(redirectUrl);
        }, 700);
      } else {
        setErrorMsg(data.error || 'Failed to create account.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    'w-full text-xs py-3 rounded-xl bg-[#181613] border border-[#c9a45c]/22 text-[#f1dcd0] placeholder:text-[#a8998c]/55 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40 transition-colors';

  return (
    <motion.div
      // Entrance animation: smooth fade-up settle
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: LUXURY_EASE }}
      className="w-full max-w-lg mx-auto bg-[#12110f] rounded-3xl border border-[#c9a45c]/24 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] overflow-hidden p-6 sm:p-10 relative"
    >
      {/* Brand Header */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.25em] text-[#e7cfa0] bg-[#1a1712] px-4 py-1.5 rounded-full border border-[#c9a45c]/30 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#c9a45c]" />
          Shree Fashion Jewellery Concierge
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-[#f1dcd0] tracking-tight">
          {tab === 'LOGIN' ? 'Sign In to Your Account' : 'Create an Account'}
        </h1>
        <p className="text-xs text-[#a8998c] mt-2 leading-relaxed">
          {tab === 'LOGIN'
            ? 'Access your orders, track shipments, and enjoy effortless 1-click checkout.'
            : 'Join our bespoke collectors club for exclusive jewellery and order tracking.'}
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex bg-[#181613] border border-[#c9a45c]/15 p-1.5 rounded-2xl mb-8">
        <button
          type="button"
          onClick={() => {
            setTab('LOGIN');
            setErrorMsg('');
            setSuccessMsg('');
          }}
          className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] rounded-xl transition-all ${
            tab === 'LOGIN'
              ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-sm'
              : 'text-[#a8998c] hover:text-[#f1dcd0]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('REGISTER');
            setErrorMsg('');
            setSuccessMsg('');
          }}
          className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] rounded-xl transition-all ${
            tab === 'REGISTER'
              ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-sm'
              : 'text-[#a8998c] hover:text-[#f1dcd0]'
          }`}
        >
          New Customer
        </button>
      </div>

      {/* Alert Notices */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="mb-6 p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs font-medium"
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="mb-6 p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs font-medium flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {/* LOGIN TAB */}
        {tab === 'LOGIN' && (
          <motion.form
            key="form-login"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onSubmit={handleLoginSubmit}
            className="space-y-5"
          >
            <div>
              <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                Mobile Number or Email
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210 or name@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={`${inputBase} pl-10 pr-3`}
                />
                <Phone className="w-4 h-4 text-[#c9a45c] absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#e7cfa0]/90">Password</label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputBase} pl-10 pr-10`}
                />
                <Lock className="w-4 h-4 text-[#c9a45c] absolute left-3.5 top-3.5" />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-[#a8998c] hover:text-[#e7cfa0] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2 shadow-[0_12px_30px_-8px_rgba(201,164,92,0.45)]"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In Securely</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.form>
        )}

        {/* REGISTER TAB */}
        {tab === 'REGISTER' && (
          <motion.form
            key="form-register"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onSubmit={handleRegisterSubmit}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                Full Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  className={`${inputBase} py-2.5 pl-9 pr-3`}
                />
                <UserIcon className="w-4 h-4 text-[#c9a45c] absolute left-3 top-3" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={registerPhone}
                    onChange={(e) =>
                      setRegisterPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className={`${inputBase} py-2.5 pl-9 pr-3`}
                  />
                  <Phone className="w-4 h-4 text-[#c9a45c] absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                  Email (Optional)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="priya@example.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className={`${inputBase} py-2.5 pl-9 pr-3`}
                  />
                  <Mail className="w-4 h-4 text-[#c9a45c] absolute left-3 top-3" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                Create Password (min. 6 characters) *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Choose a strong password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  className={`${inputBase} py-2.5 pl-9 pr-9`}
                />
                <Lock className="w-4 h-4 text-[#c9a45c] absolute left-3 top-3" />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#a8998c] hover:text-[#e7cfa0]"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Optional Delivery Address */}
            <div className="pt-3 border-t border-[#c9a45c]/15">
              <span className="text-[11px] font-medium text-[#a8998c] mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#c9a45c]" />
                Default Delivery Address (Optional)
              </span>
              <input
                type="text"
                placeholder="Flat / House / Building / Street"
                value={registerAddress}
                onChange={(e) => setRegisterAddress(e.target.value)}
                className={`${inputBase} py-2.5 px-3 mb-2`}
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Pincode"
                  value={registerPincode}
                  onChange={(e) =>
                    setRegisterPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  className={`${inputBase} py-2 px-2.5`}
                />
                <input
                  type="text"
                  placeholder="City"
                  value={registerCity}
                  onChange={(e) => setRegisterCity(e.target.value)}
                  className={`${inputBase} py-2 px-2.5`}
                />
                <input
                  type="text"
                  placeholder="State"
                  value={registerState}
                  onChange={(e) => setRegisterState(e.target.value)}
                  className={`${inputBase} py-2 px-2.5`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2 shadow-[0_12px_30px_-8px_rgba(201,164,92,0.45)]"
            >
              {loading ? (
                <span>Registering Account...</span>
              ) : (
                <>
                  <span>Complete Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Security note & Admin Link */}
      <div className="mt-8 pt-6 border-t border-[#c9a45c]/15 flex flex-col items-center gap-3 text-[#a8998c] text-xs">
        <div className="flex items-center gap-2 text-[#a8998c]">
          <ShieldCheck className="w-4 h-4 text-[#c9a45c]" />
          <span>Your personal data and payments are 100% encrypted &amp; secure</span>
        </div>
        <div>
          Are you the store owner?{' '}
          <Link href="/admin/login" className="text-[#e7cfa0] underline hover:text-[#c9a45c]">
            Admin Login
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 pt-28 sm:pt-32 pb-20 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.09)_0%,rgba(10,10,10,0)_70%)]"
        />
        <Suspense
          fallback={<div className="w-full max-w-lg h-96 rounded-3xl luxury-skeleton" />}
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
