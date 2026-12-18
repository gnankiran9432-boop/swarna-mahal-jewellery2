import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE } from '../data/products';
import { generateTempOtp } from '../utils/format';

interface AuthGateProps {
  onOpenAdmin?: () => void;
}

export function AuthGate({ onOpenAdmin }: AuthGateProps) {
  const { registeredAccount, registerAccount, completeOtpLogin } = useStore();

  const [step, setStep] = useState<'register' | 'otp'>(() =>
    registeredAccount ? 'otp' : 'register'
  );

  // Step 1: Register with Gmail + Password
  const [fullName, setFullName] = useState(registeredAccount?.fullName || '');
  const [email, setEmail] = useState(registeredAccount?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Step 2: Login with Mobile + Temporary OTP
  const [mobile, setMobile] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setRegisterError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@gmail\.com$/i.test(trimmedEmail)) {
      setRegisterError('Please enter a valid Gmail address (e.g., bride@gmail.com).');
      return;
    }
    if (password.length < 6) {
      setRegisterError('Please choose a password with at least 6 characters.');
      return;
    }

    setIsRegistering(true);
    try {
      await registerAccount(trimmedName, trimmedEmail, password);
      setStep('otp');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setOtpError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    const nextOtp = generateTempOtp();
    setGeneratedOtp(nextOtp);
    setOtpInput('');
    setResendCooldown(25);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    if (!generatedOtp) {
      setOtpError('Please request your temporary OTP first.');
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setOtpError('The OTP entered does not match the temporary verification code.');
      return;
    }
    const cleaned = mobile.replace(/\D/g, '');
    completeOtpLogin(`+91 ${cleaned}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#241418] grid lg:grid-cols-12">
      {/* Left Heritage Showcase */}
      <div className="relative lg:col-span-6 bg-[#4A0B17] text-[#FAF6EE] flex flex-col justify-between min-h-[280px] lg:min-h-screen overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Swarna Mahal South Indian Bridal Temple Jewellery"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#360610] via-[#4A0B17]/65 to-[#360610]/60"
          aria-hidden="true"
        />

        <div className="relative z-10 p-8 sm:p-12">
          <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAF6EE]">
            Swarna Mahal
          </p>
          <p className="mt-1 text-sm text-[#E6C785]">
            South Indian Bridal Jewellery · Est. Mylapore
          </p>
        </div>

        <div className="relative z-10 p-8 sm:p-12 max-w-xl">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-[1.08] text-[#FAF6EE] [text-wrap:balance]">
            Heirloom 22K Gold for Sacred Muhurtham Moments
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#FAF6EE]/85 leading-relaxed">
            Register with your Gmail and complete mobile OTP verification to browse 54 handcrafted temple harams, jhumkas, vaddanams, and bridal suites with saved wishlists and insured order tracking.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#E6C785]">
            <span>916 BIS Hallmarked Gold</span>
            <span aria-hidden="true">·</span>
            <span>Pay Now & Cash on Delivery</span>
            <span aria-hidden="true">·</span>
            <span>Live Vault Tracking</span>
          </div>
        </div>
      </div>

      {/* Right Two-Step Authentication Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Step Progress */}
          <div className="flex items-center gap-3 text-xs font-medium text-[#66544E] mb-6">
            <button
              type="button"
              onClick={() => setStep('register')}
              className={`flex items-center gap-2 pb-2 border-b-2 transition-colors whitespace-nowrap ${
                step === 'register'
                  ? 'border-[#6A1222] text-[#6A1222]'
                  : 'border-transparent text-[#66544E] hover:text-[#241418]'
              }`}
            >
              <span>1. Register (Gmail)</span>
            </button>
            <span aria-hidden="true" className="pb-2 text-[#B8862D]">/</span>
            <button
              type="button"
              onClick={() => {
                if (registeredAccount) setStep('otp');
              }}
              disabled={!registeredAccount}
              className={`flex items-center gap-2 pb-2 border-b-2 transition-colors whitespace-nowrap ${
                step === 'otp'
                  ? 'border-[#6A1222] text-[#6A1222]'
                  : 'border-transparent text-[#66544E] disabled:opacity-45'
              }`}
            >
              <span>2. Mobile OTP Login</span>
            </button>
          </div>

          {step === 'register' ? (
            <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(74,11,23,0.06)]">
              <h2 className="font-display text-3xl font-semibold text-[#241418]">
                Create Your Patron Account
              </h2>
              <p className="mt-1.5 text-sm text-[#66544E]">
                Step 1: Register with your Gmail and password to save your wishlist, bag, and orders.
              </p>

              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Ananya Krishnan"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Gmail Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66544E] hover:text-[#241418]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {registerError && (
                  <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                    {registerError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full py-3 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{isRegistering ? 'Creating Account...' : 'Register & Proceed to OTP Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {registeredAccount && (
                <div className="mt-5 pt-4 border-t border-[#B8862D]/15 text-center">
                  <button
                    type="button"
                    onClick={() => setStep('otp')}
                    className="text-xs font-medium text-[#6A1222] hover:underline"
                  >
                    Already registered as {registeredAccount.email}? Proceed to Mobile OTP Login
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(74,11,23,0.06)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-3xl font-semibold text-[#241418]">
                  Mobile OTP Verification
                </h2>
                <ShieldCheck className="w-6 h-6 text-[#875F18] shrink-0" />
              </div>
              <p className="mt-1.5 text-sm text-[#66544E]">
                Step 2: Enter your mobile number to receive a temporary 6-digit OTP and enter the boutique
                {registeredAccount ? ` as ${registeredAccount.email}` : ''}.
              </p>

              <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-mobile" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Mobile Number (India +91)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] tabular-nums placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={resendCooldown > 0 && Boolean(generatedOtp)}
                      className="px-4 py-2.5 rounded-lg border border-[#6A1222] text-[#6A1222] text-xs font-medium hover:bg-[#6A1222] hover:text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      {generatedOtp
                        ? resendCooldown > 0
                          ? `Resend (${resendCooldown}s)`
                          : 'Resend OTP'
                        : 'Send Temp OTP'}
                    </button>
                  </div>
                </div>
              </form>

              {generatedOtp && (
                <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
                  <div className="bg-[#F3ECE0] border border-[#B8862D]/35 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#66544E]">
                        Temporary Verification OTP
                      </p>
                      <p className="text-xl font-bold tracking-[0.2em] text-[#6A1222] tabular-nums mt-0.5">
                        {generatedOtp}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpInput(generatedOtp);
                        setOtpError(null);
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#FFFDF8] border border-[#B8862D]/40 text-xs font-medium text-[#241418] hover:border-[#6A1222] whitespace-nowrap shrink-0"
                    >
                      Fill OTP
                    </button>
                  </div>

                  <div>
                    <label htmlFor="otp-code" className="block text-xs font-medium text-[#241418] mb-1.5">
                      Enter 6-Digit OTP
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="otp-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit OTP"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tracking-[0.2em] text-[#241418] tabular-nums placeholder:tracking-normal placeholder:text-[#66544E]/60 focus:border-[#6A1222] focus:outline-none"
                      />
                    </div>
                  </div>

                  {otpError && (
                    <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                      {otpError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify OTP & Enter Swarna Mahal</span>
                  </button>
                </form>
              )}

              {!generatedOtp && otpError && (
                <p className="mt-4 text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                  {otpError}
                </p>
              )}

              <div className="mt-5 pt-4 border-t border-[#B8862D]/15 flex items-center justify-between text-xs text-[#66544E]">
                <button
                  type="button"
                  onClick={() => setStep('register')}
                  className="hover:text-[#6A1222] hover:underline"
                >
                  Back to Gmail Registration
                </button>
                <span>Temporary OTP Demo</span>
              </div>
            </div>
          )}

          {onOpenAdmin && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-xs font-medium text-[#6A1222] hover:underline"
              >
                Boutique Staff? Admin Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
