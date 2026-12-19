'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  QrCode,
  Building2,
  Lock,
  ShieldCheck,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  Smartphone,
  AlertCircle,
} from 'lucide-react';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number; // in paise
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  onSuccess: (paymentId: string, signature?: string) => Promise<void>;
}

export default function PaymentGatewayModal({
  isOpen,
  onClose,
  orderNumber,
  customerName,
  customerPhone,
  amount,
  onSuccess,
}: PaymentGatewayModalProps) {
  const reducedMotion = useReducedMotion();
  const [activeMethod, setActiveMethod] = useState<'CARD' | 'UPI' | 'NETBANKING'>('CARD');

  // Card state
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardHolder, setCardHolder] = useState(customerName || 'Priya Sharma');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('888');

  // UPI state
  const [upiId, setUpiId] = useState(`${customerPhone || '9876543210'}@okhdfcbank`);

  // Net banking state
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Processing state
  const [step, setStep] = useState<'INPUT' | 'OTP' | 'SUCCESS'>('INPUT');
  const [otp, setOtp] = useState('123456');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const totalRupees = (amount / 100).toLocaleString('en-IN');

  const handleCardPay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (cardNumber.replace(/\s/g, '').length < 15) {
      setErrorMsg('Please enter a valid 16-digit card number.');
      return;
    }
    setStep('OTP');
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrorMsg('');

    try {
      const paymentId = `pay_sim_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
      await onSuccess(paymentId, 'simulated_signature_valid');
      setStep('SUCCESS');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment authorization failed');
      setProcessing(false);
    }
  };

  const handleDirectUpiOrBankPay = async () => {
    setProcessing(true);
    setErrorMsg('');

    try {
      await new Promise((r) => setTimeout(r, 1200));
      const paymentId = `pay_sim_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
      await onSuccess(paymentId, 'simulated_signature_valid');
      setStep('SUCCESS');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment authorization failed');
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        // Backdrop fade (opacity only)
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reducedMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.3, ease: LUXURY_EASE }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          // Modal entrance: subtle scale + opacity using LUXURY_EASE
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.45, ease: LUXURY_EASE }}
          className="bg-[#12110f] text-[#f1dcd0] rounded-3xl border border-[#c9a45c]/30 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95)] max-w-xl w-full overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Modal Top Header */}
          <div className="bg-gradient-to-r from-[#161411] via-[#1d1912] to-[#161411] p-5 flex items-center justify-between border-b border-[#c9a45c]/25">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#c9a45c]/15 border border-[#c9a45c]/40 flex items-center justify-center text-[#e7cfa0]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg font-normal tracking-wide uppercase text-[#f1dcd0]">
                    Razorpay Secure
                  </span>
                  <span className="text-[9px] bg-emerald-950/60 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/35">
                    Instant Verification
                  </span>
                </div>
                <p className="text-[11px] text-[#a8998c]">
                  Order #{orderNumber} • ₹{totalRupees}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              aria-label="Close payment gateway"
              className="p-1.5 rounded-full text-[#a8998c] hover:text-[#f1dcd0] hover:bg-[#c9a45c]/15 transition-colors disabled:opacity-40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto flex-1">
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/45 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {step === 'INPUT' && (
                <motion.div
                  key="step-input"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                >
                  {/* Method Tabs */}
                  <div className="grid grid-cols-3 gap-2 p-1 bg-[#181613] border border-[#c9a45c]/15 rounded-2xl mb-6">
                    <button
                      type="button"
                      onClick={() => setActiveMethod('CARD')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeMethod === 'CARD'
                          ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-sm'
                          : 'text-[#a8998c] hover:text-[#f1dcd0]'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Cards</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveMethod('UPI')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeMethod === 'UPI'
                          ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-sm'
                          : 'text-[#a8998c] hover:text-[#f1dcd0]'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>UPI &amp; QR</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveMethod('NETBANKING')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeMethod === 'NETBANKING'
                          ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-sm'
                          : 'text-[#a8998c] hover:text-[#f1dcd0]'
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                      <span>Net Banking</span>
                    </button>
                  </div>

                  {/* TAB 1: CARDS */}
                  {activeMethod === 'CARD' && (
                    <form onSubmit={handleCardPay} className="space-y-4">
                      {/* Visual Credit Card Preview */}
                      <div className="p-5 rounded-2xl bg-gradient-to-tr from-[#0a0a0a] via-[#1c1812] to-[#0a0a0a] text-[#f1dcd0] shadow-lg border border-[#c9a45c]/35 relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-10 h-7 bg-[#c9a45c]/80 rounded-md border border-[#e7cfa0]/60" />
                          <span className="font-serif italic font-semibold tracking-widest text-[#e7cfa0] text-sm">
                            GOLD PRIVILEGE
                          </span>
                        </div>
                        <div className="font-mono text-lg tracking-widest mb-3 text-[#f1dcd0]">
                          {cardNumber || '•••• •••• •••• ••••'}
                        </div>
                        <div className="flex justify-between items-end text-xs text-[#a8998c]">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider block text-[#a8998c]/80">
                              Cardholder
                            </span>
                            <span className="font-semibold uppercase text-[#f1dcd0]">
                              {cardHolder || 'CUSTOMER NAME'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase tracking-wider block text-[#a8998c]/80">
                              Expires
                            </span>
                            <span className="font-mono text-[#f1dcd0]">{expiry || 'MM/YY'}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          Card Number (Visa, Mastercard, RuPay)
                        </label>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4111 2222 3333 4444"
                          className="w-full text-xs font-mono py-2.5 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={(e) => setExpiry(e.target.value)}
                            className="w-full text-xs font-mono py-2.5 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                            CVV / CVC
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            placeholder="888"
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value)}
                            className="w-full text-xs font-mono py-2.5 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          Name on Card
                        </label>
                        <input
                          type="text"
                          required
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          className="w-full text-xs py-2.5 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-colors shadow-[0_12px_30px_-8px_rgba(201,164,92,0.45)] flex items-center justify-center gap-2 mt-2"
                      >
                        <span>Proceed to 3D Secure OTP (₹{totalRupees})</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}

                  {/* TAB 2: UPI */}
                  {activeMethod === 'UPI' && (
                    <div className="space-y-5 text-center">
                      <div className="p-4 bg-[#181613] rounded-2xl border border-[#c9a45c]/25 inline-block">
                        <div className="w-40 h-40 bg-[#f1dcd0] p-3 rounded-xl border border-[#c9a45c]/40 mx-auto flex flex-col items-center justify-center shadow-inner relative">
                          <QrCode className="w-32 h-32 text-[#0a0a0a]" />
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-10 h-10 rounded-full bg-[#0a0a0a] shadow-md flex items-center justify-center border border-[#c9a45c]/60 text-[#e7cfa0] font-serif font-semibold text-xs">
                              SFJ
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-[#a8998c] mt-2.5 block">
                          Scan with any UPI App (GPay, PhonePe, Paytm)
                        </span>
                      </div>

                      <div className="text-[11px] text-[#a8998c] uppercase tracking-[0.2em]">
                        Or Enter UPI ID
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="e.g. mobile@upi or username@okhdfcbank"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="flex-1 text-xs py-2.5 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40"
                        />
                        <button
                          type="button"
                          disabled={processing}
                          onClick={handleDirectUpiOrBankPay}
                          className="px-5 py-2.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.18em] rounded-xl transition-colors disabled:opacity-50"
                        >
                          {processing ? 'Verifying...' : `Pay ₹${totalRupees}`}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: NET BANKING */}
                  {activeMethod === 'NETBANKING' && (
                    <div className="space-y-4">
                      <span className="text-xs font-medium text-[#e7cfa0] block">
                        Select Your Bank:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          'HDFC Bank',
                          'ICICI Bank',
                          'State Bank of India',
                          'Axis Bank',
                          'Kotak Bank',
                          'Punjab National Bank',
                        ].map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setSelectedBank(b)}
                            className={`p-3 rounded-xl border text-xs font-medium text-left transition-all ${
                              selectedBank === b
                                ? 'border-[#c9a45c] bg-[#c9a45c]/15 text-[#f1dcd0] font-semibold'
                                : 'border-[#f1dcd0]/12 bg-[#181613] hover:border-[#c9a45c]/40 text-[#a8998c]'
                            }`}
                          >
                            <Building2 className="w-4 h-4 text-[#c9a45c] mb-1.5" />
                            <span>{b}</span>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleDirectUpiOrBankPay}
                        className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-colors disabled:opacity-50 mt-4"
                      >
                        {processing
                          ? 'Connecting to Bank...'
                          : `Pay ₹${totalRupees} via ${selectedBank}`}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: 3D SECURE OTP SIMULATOR */}
              {step === 'OTP' && (
                <motion.form
                  key="step-otp"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  onSubmit={handleOtpVerify}
                  className="space-y-5 text-center py-4"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-950/60 text-emerald-300 flex items-center justify-center mx-auto border border-emerald-500/35">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-[#f1dcd0]">
                      Bank 3D Secure Authorization
                    </h3>
                    <p className="text-xs text-[#a8998c] mt-1">
                      A one-time security code has been sent to your registered mobile ending in{' '}
                      <strong className="text-[#f1dcd0]">{customerPhone.slice(-4) || '3210'}</strong>
                    </p>
                  </div>

                  <div className="max-w-xs mx-auto">
                    <label className="block text-xs font-medium text-[#e7cfa0] mb-1.5 text-left">
                      Enter 6-Digit Bank OTP
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full text-center tracking-[0.5em] font-mono text-xl py-3 px-3 rounded-xl border-2 border-[#c9a45c] bg-[#181613] text-[#f1dcd0] focus:outline-none focus:ring-1 focus:ring-[#c9a45c]"
                    />
                    <span className="text-[10px] text-[#a8998c] mt-1.5 block">
                      (Test Sandbox OTP is pre-filled: 123456)
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full max-w-xs mx-auto py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.18em] rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {processing ? (
                      <span>Authorizing ₹{totalRupees}...</span>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Approve &amp; Authorize Payment</span>
                      </>
                    )}
                  </button>
                </motion.form>
              )}

              {/* STEP 3: SUCCESS */}
              {step === 'SUCCESS' && (
                <motion.div
                  key="step-success"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="text-center py-8 space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-950/60 text-emerald-300 flex items-center justify-center mx-auto border border-emerald-500/40">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="font-serif text-3xl font-normal text-[#f1dcd0]">
                    Payment Authorized
                  </h3>
                  <p className="text-xs text-[#a8998c] max-w-xs mx-auto leading-relaxed">
                    Generating invoice, Shiprocket transit AWB, and preparing your order confirmation...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Modal Footer Trust Bar */}
          <div className="bg-[#161411] px-6 py-3.5 border-t border-[#c9a45c]/18 flex items-center justify-between text-[11px] text-[#a8998c]">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#c9a45c]" />
              <span>256-Bit SSL Bank Grade Security</span>
            </div>
            <span>PCI-DSS Level 1 Certified</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
