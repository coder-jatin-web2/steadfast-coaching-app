import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BottomWaveBanner, SteadfastLogo, TopWaveBanner } from '../components/BrandAssets';
import { DesktopBackdrop } from '../components/DesktopBackdrop';

export function LoginPage() {
  const { login, bootstrapOwner, hasOwner, sendPasswordReset } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // First-time Owner setup state
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupPassword, setSetupPassword] = useState('');

  // Forgot password modal
  const [showHelp, setShowHelp] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login({ email, password });
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnerSetup = async (e) => {
    e.preventDefault();
    setError('');
    if (setupPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await bootstrapOwner({
        name: setupName,
        email: setupEmail,
        phone: setupPhone,
        password: setupPassword,
      });
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetLoading(true);
    try {
      const res = await sendPasswordReset(resetEmail);
      if (res.ok) {
        setResetSent(true);
      } else {
        setResetError(res.error);
      }
    } finally {
      setResetLoading(false);
    }
  };

  const isFirstTimeSetup = hasOwner === false;

  return (
    <DesktopBackdrop showBrandColumn={true}>
      <div className="w-full sm:w-[410px] min-h-screen sm:min-h-[780px] bg-white sm:rounded-[38px] sm:border-[6px] sm:border-[#0d1f30] sf-phone-shadow relative overflow-hidden flex flex-col justify-between">
        {/* Top Flowing Wave Header (with Android status-bar safe spacer) */}
        <div className="relative">
          <div className="bg-[#0b2c4d] sm:hidden sf-status-spacer" aria-hidden="true" />
          <TopWaveBanner className="h-[100px]" />
        </div>

        {/* Center Brand & Form */}
        <div className="px-7 -mt-6 flex-1 flex flex-col justify-center relative z-10">
          {/* Logo & Title */}
          <div className="flex flex-col items-center text-center mb-5">
            <SteadfastLogo size={66} className="mb-1 drop-shadow-sm" />
            <h2 className="text-[31px] font-extrabold tracking-tight text-[#0b2c4d] leading-none">
              Steadfast
            </h2>
            <p className="text-[12.5px] font-semibold text-[#0b2c4d]/80 mt-1">
              English Speaking Classes
            </p>
            <p className="font-script text-[20px] text-[#007381] mt-1.5">
              Speak Better. Grow Bigger.
            </p>
          </div>

          {isFirstTimeSetup ? (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2.5 mb-3.5 flex items-start gap-2.5">
                <Crown className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12px] font-extrabold text-amber-900">
                    First-Time Owner Setup
                  </p>
                  <p className="text-[11px] text-amber-800/85 leading-snug">
                    Create your main Owner account to manage staff, batches, students &amp;
                    attendance. This form locks permanently after setup.
                  </p>
                </div>
              </div>

              <form onSubmit={handleOwnerSetup} className="space-y-3">
                <div className="flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-2.5 focus-within:border-[#0092a1]">
                  <User className="w-4 h-4 text-[#007381] mr-3 shrink-0" />
                  <input
                    required
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-transparent text-[13px] font-medium text-[#0b2c4d] outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-2.5 focus-within:border-[#0092a1]">
                  <Mail className="w-4 h-4 text-[#007381] mr-3 shrink-0" />
                  <input
                    type="email"
                    required
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    placeholder="Owner email address"
                    className="w-full bg-transparent text-[13px] font-medium text-[#0b2c4d] outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-2.5 focus-within:border-[#0092a1]">
                  <Phone className="w-4 h-4 text-[#007381] mr-3 shrink-0" />
                  <input
                    value={setupPhone}
                    onChange={(e) => setSetupPhone(e.target.value)}
                    placeholder="Phone number (optional)"
                    className="w-full bg-transparent text-[13px] font-medium text-[#0b2c4d] outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-2.5 focus-within:border-[#0092a1]">
                  <Lock className="w-4 h-4 text-[#007381] mr-3 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Create password (min 6 chars)"
                    className="w-full bg-transparent text-[13px] font-medium text-[#0b2c4d] outline-none pr-2"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[#007381] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {error && (
                  <p className="text-[12px] font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sf-btn-gradient disabled:opacity-60 text-white font-bold text-[14px] py-3.5 rounded-full flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Create Owner Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[20px] font-extrabold text-[#0b2c4d]">Login</h3>
                <span className="text-[10.5px] font-bold text-[#007381] bg-[#e9f7f8] border border-[#cdecef] px-2.5 py-1 rounded-full">
                  Email Sign In
                </span>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                {/* Email Input */}
                <div className="relative flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-3 focus-within:border-[#0092a1] focus-within:ring-2 focus-within:ring-[#26c6da]/25 transition-all">
                  <div className="w-7 h-7 rounded-full bg-[#dff3f5] flex items-center justify-center mr-3 shrink-0">
                    <Mail className="w-4 h-4 text-[#007381]" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="you@email.com"
                    autoComplete="email"
                    className="w-full bg-transparent text-[13.5px] font-medium text-[#0b2c4d] placeholder:text-slate-400 outline-none"
                  />
                </div>

                {/* Password Input */}
                <div className="relative flex items-center bg-[#f1f9fa] border border-[#dceef0] rounded-full px-4 py-3 focus-within:border-[#0092a1] focus-within:ring-2 focus-within:ring-[#26c6da]/25 transition-all">
                  <div className="w-7 h-7 rounded-full bg-[#dff3f5] flex items-center justify-center mr-3 shrink-0">
                    <Lock className="w-4 h-4 text-[#007381]" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full bg-transparent text-[13.5px] font-medium text-[#0b2c4d] placeholder:text-slate-400 outline-none pr-2"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[#007381] hover:text-[#0b2c4d] transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {error && (
                  <p className="text-[12px] font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                    {error}
                  </p>
                )}

                {/* Primary Log In Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sf-btn-gradient disabled:opacity-60 text-white font-bold text-[14.5px] py-3.5 rounded-full flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer mt-2"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Log In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Remember me & Trouble in Login? */}
                <div className="flex items-center justify-between pt-1 px-1">
                  <label className="flex items-center gap-2 text-[12px] font-medium text-[#0b2c4d]/80 cursor-pointer select-none">
                    <button
                      type="button"
                      onClick={() => setRememberMe((v) => !v)}
                      className={`w-4 h-4 rounded-[4px] flex items-center justify-center border transition-colors cursor-pointer ${
                        rememberMe
                          ? 'bg-[#0b2c4d] border-[#0b2c4d] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                      aria-label="Remember me"
                    >
                      {rememberMe && <Check className="w-3 h-3" strokeWidth={3} />}
                    </button>
                    Remember me
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetSent(false);
                      setResetError('');
                      setShowHelp(true);
                    }}
                    className="text-[12px] font-semibold text-[#007381] underline underline-offset-2 hover:text-[#0b2c4d] cursor-pointer"
                  >
                    Trouble in Login?
                  </button>
                </div>
              </form>

              <p className="text-[11px] text-slate-400 text-center mt-5 leading-relaxed">
                Your role (Owner, Staff, or Student) is detected automatically from your account.
              </p>
            </>
          )}
        </div>

        {/* Footer matching photo */}
        <div className="relative mt-4">
          <div className="flex items-center justify-center gap-1.5 pb-1 relative z-10">
            <span className="text-[11px] font-medium text-[#0b2c4d]/60">Powered by</span>
            <SteadfastLogo size={18} />
            <span className="text-[11.5px] font-bold text-[#0b2c4d]">Steadfast</span>
          </div>
          <BottomWaveBanner className="h-[68px]" />
        </div>

        {/* Password Reset Modal */}
        {showHelp && (
          <div className="absolute inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-5 z-50">
            <div className="bg-white rounded-3xl p-5 w-full shadow-2xl border border-[#d9eef0] animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#008996]" />
                  <h4 className="font-bold text-[#0b2c4d] text-base">Reset Password</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHelp(false)}
                  className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              {resetSent ? (
                <div className="space-y-3 text-center py-2">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    If an account exists for <strong className="text-[#0b2c4d]">{resetEmail}</strong>
                    , a password reset link has been sent.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowHelp(false)}
                    className="w-full py-2.5 rounded-full bg-[#0b2c4d] text-white font-semibold text-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your registered email address and we&apos;ll send you a reset link. New
                    student/staff accounts are created by Steadfast staff or owner.
                  </p>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                  {resetError && (
                    <p className="text-[11px] font-medium text-rose-600">{resetError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-2.5 rounded-full sf-btn-gradient text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {resetLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Send Reset Link'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </DesktopBackdrop>
  );
}
