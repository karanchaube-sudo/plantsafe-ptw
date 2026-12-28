import { AlertTriangle, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { ALLOWED_DOMAIN } from '@/src/lib/firebase';

interface BritanniaAuthGateProps {
  onSignIn: () => Promise<void>;
  signingIn: boolean;
  rejectedEmail: string | null;
  errorMessage: string | null;
}

export function BritanniaAuthGate({
  onSignIn,
  signingIn,
  rejectedEmail,
  errorMessage,
}: BritanniaAuthGateProps) {
  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center">
          <img
            src="/britannia-logo.png"
            alt="Britannia"
            className="h-10 sm:h-11 w-auto object-contain select-none"
          />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-slate-900 px-6 py-7 text-center text-white">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#0052CC]/20 border border-[#3B82F6]/40 flex items-center justify-center mb-4">
              <ShieldCheck className="w-7 h-7 text-[#60A5FA]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Digital Permit to Work
            </h1>
            <p className="text-xs text-slate-300 mt-1.5">
              Authorized Britannia personnel only (@{ALLOWED_DOMAIN})
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <p className="text-sm text-slate-700 leading-relaxed text-center">
              Sign in with your verified <strong>@{ALLOWED_DOMAIN}</strong> Google account to open this application. Personal email accounts (Gmail, Yahoo, Outlook, etc.) are blocked.
            </p>

            {rejectedEmail && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 p-3.5 flex items-start gap-2.5 text-left"
              >
                <AlertTriangle className="w-4.5 h-4.5 text-red-700 shrink-0 mt-0.5" />
                <div className="text-xs text-red-900 leading-relaxed">
                  <strong className="block font-bold">Access Denied</strong>
                  <span className="font-mono break-all">{rejectedEmail}</span> is not a valid{' '}
                  <strong>@{ALLOWED_DOMAIN}</strong> ID. Please sign in using your official Britannia email.
                </div>
              </div>
            )}

            {errorMessage && !rejectedEmail && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 text-center"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
              ) : (
                <LogIn className="w-4.5 h-4.5" />
              )}
              {signingIn ? 'Verifying Britannia ID...' : 'Sign in with Britannia Google ID'}
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              Only verified corporate emails ending with @{ALLOWED_DOMAIN} can view or issue permits.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
