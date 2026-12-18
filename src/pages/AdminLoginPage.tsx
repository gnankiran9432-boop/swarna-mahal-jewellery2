import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageRoute } from '../types/store';
import { fetchAdminAuthStatus, loginAdmin, setupFirstAdmin } from '../utils/adminApi';

interface AdminLoginPageProps {
  onNavigate: (page: PageRoute) => void;
  onLoginSuccess: () => void;
}

export function AdminLoginPage({ onNavigate, onLoginSuccess }: AdminLoginPageProps) {
  const { setAdminSession, showToast } = useStore();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [email, setEmail] = useState('admin@swarnamahal.in');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAdminAuthStatus()
      .then((status) => {
        if (!active) return;
        setNeedsSetup(status.needsSetup);
        if (status.adminEmailHint) {
          setEmail(status.adminEmailHint);
        }
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach the admin authentication service.');
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.includes('@')) {
      setError('Please enter a valid administrator email address.');
      return;
    }

    if (needsSetup) {
      if (password.length < 8) {
        setError('Please choose an administrator password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter your administrator password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = needsSetup
        ? await setupFirstAdmin(trimmedEmail, password)
        : await loginAdmin(trimmedEmail, password);
      setAdminSession(response.token, response.admin);
      showToast('Signed in to Swarna Mahal Admin Console');
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#241418] flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={() => onNavigate(PageRoute.Home)}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6A1222] hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Swarna Mahal Boutique</span>
        </button>

        <div className="bg-[#FFFDF8] border border-[#B8862D]/30 rounded-2xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(74,11,23,0.06)]">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#B8862D]/20">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#875F18]">
                Swarna Mahal Vault
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold text-[#241418]">
                {needsSetup ? 'Claim Admin Access' : 'Admin Portal Login'}
              </h1>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#F3ECE0] text-[#6A1222] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          {checkingStatus ? (
            <div className="py-10 text-center text-sm text-[#66544E]">
              Verifying administrative security status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <p className="text-sm text-[#66544E] leading-relaxed">
                {needsSetup
                  ? 'First-time setup: set your administrator email and password to manage the Swarna Mahal catalogue and customer orders.'
                  : 'Sign in with your administrator credentials to manage bridal creations, pricing, stock, and shipment statuses.'}
              </p>

              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-[#241418] mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@swarnamahal.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-[#241418] mb-1.5">
                  {needsSetup ? 'Create Admin Password (min 8 chars)' : 'Admin Password / Passcode'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'Minimum 8 characters' : 'Enter admin password'}
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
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

              {needsSetup && (
                <div>
                  <label htmlFor="admin-confirm-password" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Confirm Admin Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors disabled:opacity-60"
              >
                {submitting
                  ? 'Verifying...'
                  : needsSetup
                    ? 'Claim Admin Account & Enter Dashboard'
                    : 'Sign In to Admin Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
