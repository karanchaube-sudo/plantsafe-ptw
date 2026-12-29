import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  BRITANNIA_DOMAIN,
  generateDevicePassword,
  isValidBritanniaId,
  loadLegacyBritanniaId,
  loadSavedDeviceAccount,
  normalizeBritanniaId,
  setupDeviceAccount,
  verifyDevicePassword,
} from '@/src/lib/britId';

interface BritanniaLoginViewProps {
  onVerified: (email: string) => void;
}

export function BritanniaLoginView({ onVerified }: BritanniaLoginViewProps) {
  const [savedAccount, setSavedAccount] = useState(() => loadSavedDeviceAccount());
  const [email, setEmail] = useState(
    () => loadSavedDeviceAccount()?.email || loadLegacyBritanniaId() || '',
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);

  const isSetupMode = !savedAccount;

  function handleGeneratePassword() {
    const generated = generateDevicePassword(8);
    setPassword(generated);
    setConfirmPassword(generated);
    setShowPassword(true);
    setShowConfirm(true);
    setError(null);
    setGeneratedNotice(`Generated password: ${generated} (save or remember it for this device)`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cleaned = normalizeBritanniaId(email);

    if (!cleaned) {
      setError(`Enter your @${BRITANNIA_DOMAIN} email ID.`);
      return;
    }
    if (!isValidBritanniaId(cleaned)) {
      setError(
        `Only @${BRITANNIA_DOMAIN} email IDs are allowed (e.g., name@${BRITANNIA_DOMAIN}).`,
      );
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSetupMode) {
        if (password.length < 4) {
          setError('Password must be at least 4 characters long.');
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          return;
        }
        const verifiedEmail = await setupDeviceAccount(cleaned, password);
        onVerified(verifiedEmail);
      } else {
        const verifiedEmail = await verifyDevicePassword(cleaned, password);
        onVerified(verifiedEmail);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock the app.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetDevice() {
    try {
      window.localStorage.removeItem('brit_ptw_device_account_v1');
      window.sessionStorage.removeItem('brit_ptw_session_unlocked');
    } catch {
      // Ignore storage errors
    }
    setSavedAccount(null);
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setGeneratedNotice(null);
    setResetConfirmOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-6 text-center space-y-2.5">
          <div className="flex justify-center">
            <img
              src="/britannia-logo.png"
              alt="Britannia"
              className="h-12 w-auto object-contain select-none"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              {isSetupMode ? 'Create Device Password' : 'Unlock Britannia PTW'}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              {isSetupMode
                ? `Enter your @${BRITANNIA_DOMAIN} email ID and set a password for this device.`
                : `Enter your @${BRITANNIA_DOMAIN} username and password to open the app.`}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {generatedNotice && isSetupMode && (
            <div
              className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900 font-medium"
              role="status"
            >
              {generatedNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="britEmailInput"
                className="block text-xs font-bold text-slate-800 mb-1.5"
              >
                Username (@{BRITANNIA_DOMAIN}) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="britEmailInput"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  autoFocus={!savedAccount}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={`name@${BRITANNIA_DOMAIN}`}
                  className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="britPasswordInput"
                  className="block text-xs font-bold text-slate-800"
                >
                  {isSetupMode ? 'Create Password' : 'Password'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                {isSetupMode && (
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0052CC] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-Generate
                  </button>
                )}
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="britPasswordInput"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  autoFocus={Boolean(savedAccount)}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                    if (generatedNotice) setGeneratedNotice(null);
                  }}
                  placeholder={isSetupMode ? 'Enter or auto-generate password' : 'Enter your password'}
                  className="w-full min-h-[46px] pl-10 pr-11 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSetupMode && (
              <div>
                <label
                  htmlFor="britConfirmPasswordInput"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  Confirm Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="britConfirmPasswordInput"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Re-enter password"
                    className="w-full min-h-[46px] pl-10 pr-11 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isSetupMode ? 'Saving Password...' : 'Unlocking...'}
                </>
              ) : (
                <>
                  {isSetupMode ? 'Set Password & Open App' : 'Unlock App'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {!isSetupMode && (
            <div className="pt-3 border-t border-slate-100">
              {!resetConfirmOpen ? (
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="w-full text-center text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  Forgot password or switch account on this device?
                </button>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2.5">
                  <p className="text-[11px] text-amber-950 leading-relaxed">
                    Resetting will clear the saved password on this device so you can create a new password with a <span className="font-mono font-bold">@{BRITANNIA_DOMAIN}</span> ID.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(false)}
                      className="flex-1 min-h-[36px] rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDevice}
                      className="flex-1 min-h-[36px] rounded-md bg-red-600 hover:bg-red-700 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Device
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
