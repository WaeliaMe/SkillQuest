import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { usePiUser } from '../../pi/PiAuth';
import { SkillQuestLogo } from './SkillQuestLogo';

export type AuthModalMode = 'login' | 'signup' | 'forgot' | 'recovery';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
}

export function PiBadgeIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#F59E0B] bg-[#F59E0B]/10 text-[#FBBF24] font-display font-bold leading-none shadow-[0_0_12px_rgba(245,158,11,0.3)] ${className}`}
    >
      <span className="text-[13px] -mt-[1px]">π</span>
    </span>
  );
}

export function AuthModal({ isOpen, initialMode = 'login', onClose }: AuthModalProps) {
  const {
    isConfigured,
    isPasswordRecovery,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    updatePassword,
    clearPasswordRecovery,
  } = useAuth();
  const { user: piUser, busy: piBusy, signIn: piSignIn } = usePiUser();
  const { navigate, showToast } = useSkillQuest();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setStatusMessage(null);
    if (isPasswordRecovery) {
      setMode('recovery');
    } else {
      setMode(initialMode);
    }
  }, [initialMode, isOpen, isPasswordRecovery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        if (isPasswordRecovery) clearPasswordRecovery();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearPasswordRecovery, isOpen, isPasswordRecovery, onClose, submitting]);

  if (!isOpen) {
    return null;
  }

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setStatusMessage(null);
  };

  const handleClose = () => {
    if (submitting) return;
    if (isPasswordRecovery) {
      clearPasswordRecovery();
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const result = await signInWithEmail(email, password);
        if (result.error) {
          setErrorMessage(result.error);
          return;
        }
        showToast('Welcome back', 'Signed in to your SkillQuest account.', 'success');
        onClose();
        navigate('dashboard');
        return;
      }

      if (mode === 'signup') {
        const result = await signUpWithEmail({ email, password, fullName });
        if (result.error) {
          setErrorMessage(result.error);
          return;
        }
        if (result.needsEmailConfirmation) {
          setStatusMessage(
            'Account created. Check your inbox to verify your email address before logging in.'
          );
          return;
        }
        showToast('Account created', 'Welcome to SkillQuest. Let us calibrate your path.', 'success');
        onClose();
        navigate('assessment');
        return;
      }

      if (mode === 'forgot') {
        const result = await resetPassword(email);
        if (result.error) {
          setErrorMessage(result.error);
          return;
        }
        setStatusMessage('Password reset instructions have been sent to your email.');
        return;
      }

      if (mode === 'recovery') {
        if (password !== confirmPassword) {
          setErrorMessage('Passwords do not match.');
          return;
        }
        const result = await updatePassword(password);
        if (result.error) {
          setErrorMessage(result.error);
          return;
        }
        showToast('Password updated', 'You are signed in with your new password.', 'success');
        onClose();
        navigate('dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueWithPi = async () => {
    if (piUser) {
      onClose();
      navigate('dashboard');
      return;
    }
    const verified = await piSignIn();
    if (verified) {
      onClose();
      navigate('dashboard');
    }
  };

  const titles: Record<AuthModalMode, { heading: string; subtitle: string }> = {
    login: {
      heading: 'Log in to SkillQuest',
      subtitle: 'Access your learning paths, quests, and verified portfolio.',
    },
    signup: {
      heading: 'Create your SkillQuest account',
      subtitle: 'Save your XP, learning path progress, and project deliverables.',
    },
    forgot: {
      heading: 'Reset your password',
      subtitle: 'Enter your email address and we will send a password reset link.',
    },
    recovery: {
      heading: 'Set a new password',
      subtitle: 'Choose a new password for your SkillQuest account.',
    },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sq-auth-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md sq-card rounded-3xl p-6 sm:p-7 space-y-5 relative">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkillQuestLogo variant="app-icon" size="md" />
            <div>
              <h2
                id="sq-auth-modal-title"
                className="font-display text-xl font-bold text-[#F3F4F6]"
              >
                {titles[mode].heading}
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">{titles[mode].subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close authentication dialog"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6] hover:border-[#8B5CF6]/45 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isConfigured && (
          <div
            role="status"
            className="rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3.5 py-2.5 text-xs text-[#DDD6FE] leading-relaxed"
          >
            Email sign-in activates once Supabase credentials are configured. You can also continue
            with Pi Network or start the skill assessment directly.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="rounded-xl border border-[#B6F36A]/45 bg-[#B6F36A]/10 px-3.5 py-2.5 text-xs text-[#DCFCE7] flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="sq-auth-fullname" className="block text-xs font-medium text-[#D1D5DB]">
                Full name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sq-auth-fullname"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'signup' || mode === 'forgot') && (
            <div className="space-y-1.5">
              <label htmlFor="sq-auth-email" className="block text-xs font-medium text-[#D1D5DB]">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sq-auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'signup' || mode === 'recovery') && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sq-auth-password"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  {mode === 'recovery' ? 'New password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs text-[#A78BFA] hover:text-[#C4B5FD] transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sq-auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={mode === 'login' ? 1 : 6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                  className="w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'recovery' && (
            <div className="space-y-1.5">
              <label
                htmlFor="sq-auth-confirm-password"
                className="block text-xs font-medium text-[#D1D5DB]"
              >
                Confirm new password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="sq-auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="sq-btn-primary w-full min-h-[46px] px-5 py-2.5 rounded-full font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Please wait…</span>
              </>
            ) : (
              <>
                <span>
                  {mode === 'login'
                    ? 'Log in'
                    : mode === 'signup'
                      ? 'Create Account'
                      : mode === 'forgot'
                        ? 'Send Reset Link'
                        : 'Update Password'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        {(mode === 'login' || mode === 'signup') && (
          <>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/12" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#9CA3AF]">
                OR
              </span>
              <div className="h-px flex-1 bg-white/12" />
            </div>

            <button
              type="button"
              onClick={() => void handleContinueWithPi()}
              disabled={piBusy}
              className="sq-glass-btn w-full min-h-[46px] px-5 py-2.5 rounded-full text-sm font-medium text-[#F3F4F6] flex items-center justify-between disabled:opacity-60"
            >
              <PiBadgeIcon className="w-6 h-6 shrink-0" />
              <span>
                {piBusy
                  ? 'Connecting to Pi…'
                  : piUser
                    ? `Continue as @${piUser.username}`
                    : 'Continue with Pi'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="pt-2 border-t border-white/10 text-center text-xs text-[#9CA3AF]">
          {mode === 'login' && (
            <p>
              New to SkillQuest?{' '}
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('assessment');
                }}
                className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] transition-colors"
              >
                Get Started
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-medium text-[#D1D5DB] hover:text-[#F3F4F6] underline-offset-4 hover:underline transition-colors"
              >
                Use email instead
              </button>
            </p>
          )}

          {mode === 'signup' && (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] transition-colors"
              >
                Log in
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] transition-colors"
            >
              Back to Log in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
