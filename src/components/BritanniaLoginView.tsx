import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Mail } from 'lucide-react';
import {
  BRITANNIA_DOMAIN,
  isValidBritanniaId,
  normalizeBritanniaId,
} from '@/src/lib/britId';

interface BritanniaLoginViewProps {
  onVerified: (email: string) => void;
}

export function BritanniaLoginView({ onVerified }: BritanniaLoginViewProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = normalizeBritanniaId(email);
    if (!cleaned) {
      setError(`Apna @${BRITANNIA_DOMAIN} email ID enter karein.`);
      return;
    }
    if (!isValidBritanniaId(cleaned)) {
      setError(
        `Sirf @${BRITANNIA_DOMAIN} email ID allowed hai (e.g., name@${BRITANNIA_DOMAIN}).`,
      );
      return;
    }
    setError(null);
    onVerified(cleaned);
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
            <h1 className="text-lg font-bold tracking-tight">Britannia ID Entry</h1>
            <p className="text-xs text-slate-300 mt-1">
              Enter your{' '}
              <span className="font-mono text-white">@{BRITANNIA_DOMAIN}</span> email ID
              once to open the app.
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

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="britEmailInput"
                className="block text-xs font-bold text-slate-800 mb-1.5"
              >
                Britannia Email ID <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="britEmailInput"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoFocus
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

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Open Britannia App
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
