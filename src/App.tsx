import { useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  Archive,
  CheckCircle2,
  ClipboardPlus,
  LayoutDashboard,
  LogOut,
  MailCheck,
  X,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  testConnection,
} from '@/src/lib/firebase';
import { loadSamplePermits, mapPermitDoc, sortPermitsNewestFirst } from '@/src/lib/ptwService';
import { loadPermitDraft } from '@/src/lib/draftStorage';
import { LiveDashboardView } from '@/src/components/LiveDashboardView';
import { CreatePermitView } from '@/src/components/CreatePermitView';
import { HistoryArchiveView } from '@/src/components/HistoryArchiveView';
import { PermitDetailModal } from '@/src/components/PermitDetailModal';
import { ClosePermitModal } from '@/src/components/ClosePermitModal';
import { EditPermitModal } from '@/src/components/EditPermitModal';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { DemoVideoModal } from '@/src/components/DemoVideoModal';
import { PptPresentationModal } from '@/src/components/PptPresentationModal';
import { PermitSmsModal } from '@/src/components/PermitSmsModal';
import { BritanniaLoginView } from '@/src/components/BritanniaLoginView';
import {
  clearVerifiedBritanniaId,
  isValidBritanniaId,
  loadVerifiedBritanniaId,
  saveVerifiedBritanniaId,
} from '@/src/lib/britId';
import type { PdfPermitData } from '@/src/lib/exportPdf';
import type { SmsPermitSummary } from '@/src/lib/smsUtils';
import { OperationType, type AppView, type PermitRecord } from '@/src/types/ptw';

export default function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [permits, setPermits] = useState<PermitRecord[]>([]);
  const [loadingPermits, setLoadingPermits] = useState(true);
  const [listenerError, setListenerError] = useState<string | null>(null);

  const [detailPermitId, setDetailPermitId] = useState<string | null>(null);
  const [editTargetPermit, setEditTargetPermit] = useState<PermitRecord | null>(null);
  const [closeTargetPermit, setCloseTargetPermit] = useState<PermitRecord | null>(null);
  const [smsTarget, setSmsTarget] = useState<{
    summary: SmsPermitSummary;
    pdfData?: PdfPermitData;
    justIssued: boolean;
  } | null>(null);
  const [demoVideoOpen, setDemoVideoOpen] = useState(false);
  const [pptDeckOpen, setPptDeckOpen] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(() => Boolean(loadPermitDraft()));
  const [pendingApproveId, setPendingApproveId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('approve');
  });
  const [verifiedBritId, setVerifiedBritId] = useState<string>(() => loadVerifiedBritanniaId());
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isAuthenticated = isValidBritanniaId(verifiedBritId);

  function requireBritanniaId(onSuccess: () => void) {
    if (isAuthenticated) {
      onSuccess();
    }
  }

  const detailPermit = detailPermitId
    ? permits.find((p) => p.id === detailPermitId) ?? null
    : null;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 4200);
  }

  // Startup connectivity probe + real-time shared plant board (after one-time @britindia.com ID entry)
  useEffect(() => {
    if (!isAuthenticated) {
      setPermits([]);
      setLoadingPermits(false);
      setListenerError(null);
      return;
    }

    void testConnection();
    setLoadingPermits(true);
    setListenerError(null);

    const q = query(
      collection(db, 'permits'),
      where('isPublic', '==', true),
      limit(1500),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) =>
          mapPermitDoc(d.id, d.data() as Record<string, unknown>),
        );
        setPermits(sortPermitsNewestFirst(items));
        setLoadingPermits(false);
      },
      (error) => {
        setLoadingPermits(false);
        setListenerError('Unable to sync live permits right now. Please refresh or check connection.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'permits');
        } catch (err) {
          console.error(err);
        }
      },
    );

    return unsubscribe;
  }, [isAuthenticated]);

  // Open target permit automatically when arriving from a WhatsApp ?approve= deep-link
  useEffect(() => {
    if (!isAuthenticated || !pendingApproveId || loadingPermits) return;
    const match = permits.find(
      (p) =>
        p.id.toLowerCase() === pendingApproveId.toLowerCase() ||
        p.permitNumber.toLowerCase() === pendingApproveId.toLowerCase(),
    );
    if (match) {
      setPendingApproveId(null);
      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('approve');
        window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      } catch {
        // Ignore history errors
      }
      setDetailPermitId(match.id);
    } else if (permits.length > 0) {
      setPendingApproveId(null);
      showToast(`Permit ${pendingApproveId} was not found.`);
    }
  }, [isAuthenticated, permits, pendingApproveId, loadingPermits]);

  function handleSignOut() {
    clearVerifiedBritanniaId();
    setVerifiedBritId('');
    setAccountModalOpen(false);
    setDetailPermitId(null);
    setEditTargetPermit(null);
    setCloseTargetPermit(null);
    setSmsTarget(null);
    setView('dashboard');
  }

  async function handleLoadSamples() {
    setLoadingSamples(true);
    try {
      const count = await loadSamplePermits('');
      showToast(`Loaded ${count} sample factory permits.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load sample permits.');
    } finally {
      setLoadingSamples(false);
    }
  }

  const navItems: { id: AppView; label: string; Icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Live Dashboard', Icon: LayoutDashboard },
    { id: 'create', label: 'New Permit', Icon: ClipboardPlus },
    { id: 'history', label: 'History Archive', Icon: Archive },
  ];

  if (!isAuthenticated) {
    return (
      <BritanniaLoginView
        onVerified={(email) => {
          saveVerifiedBritanniaId(email);
          setVerifiedBritId(email);
          showToast(`Welcome: ${email}`);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col">
      {/* Top Bar Contract: Single row, 3 balanced zones */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => setView('dashboard')}
            aria-label="Britannia home"
            className="flex items-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
          >
            <img
              src="/britannia-logo.png"
              alt="Britannia"
              className="h-10 sm:h-11 w-auto object-contain select-none"
            />
          </button>

          {/* Zone 2: Primary Text Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-white border-[#3B82F6]'
                      : 'text-slate-300 border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Britannia ID chip & Quick Primary Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              title={`Verified Britannia ID: ${verifiedBritId} (Click for account options)`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[140px] sm:max-w-[200px]"
            >
              <MailCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">{verifiedBritId.split('@')[0]}</span>
            </button>
            <button
              type="button"
              onClick={() => setView('create')}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0B5FD9] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              New Permit
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-20 md:pb-10 ${
          detailPermit ? 'no-print' : ''
        }`}
      >
        {listenerError && (
          <div className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {listenerError}
          </div>
        )}

        {view === 'dashboard' && (
          <LiveDashboardView
            permits={permits}
            loading={loadingPermits}
            onCreateNew={() => setView('create')}
            onViewPermit={(permit) =>
              requireBritanniaId(() => setDetailPermitId(permit.id))
            }
            onEditPermit={(permit) =>
              requireBritanniaId(() => setEditTargetPermit(permit))
            }
            onClosePermit={(permit) =>
              requireBritanniaId(() => setCloseTargetPermit(permit))
            }
            onLoadSamples={handleLoadSamples}
            loadingSamples={loadingSamples}
            onOpenDemoVideo={() => setDemoVideoOpen(true)}
            onOpenPptDeck={() => setPptDeckOpen(true)}
            hasSavedDraft={hasSavedDraft}
          />
        )}

        {view === 'create' && (
          <CreatePermitView
            onCancel={() => setView('dashboard')}
            onDraftSaved={(msg) => showToast(msg)}
            onDraftChanged={() => setHasSavedDraft(Boolean(loadPermitDraft()))}
            onCreated={(permitNumber, smsSummary, pdfData) => {
              const activeId = loadVerifiedBritanniaId();
              if (activeId) setVerifiedBritId(activeId);
              showToast(`Permit ${permitNumber} issued and live on the board.`);
              setHasSavedDraft(false);
              setView('dashboard');
              if (smsSummary) {
                setSmsTarget({ summary: smsSummary, pdfData, justIssued: true });
              }
            }}
          />
        )}

        {view === 'history' && (
          <HistoryArchiveView
            permits={permits}
            loading={loadingPermits}
            onViewPermit={(permit) =>
              requireBritanniaId(() => setDetailPermitId(permit.id))
            }
            onEditPermit={(permit) =>
              requireBritanniaId(() => setEditTargetPermit(permit))
            }
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (compact <= 64px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-3 h-16 no-print"
      >
        {navItems.map(({ id, Icon }) => {
          const active = view === id;
          const shortLabel = id === 'dashboard' ? 'Live' : id === 'create' ? 'New' : 'Archive';
          return (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-[#0052CC]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="whitespace-nowrap">{shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2.5 max-w-sm no-print"
        >
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Detail & Printable PDF Modal */}
      <PermitDetailModal
        permit={detailPermit}
        onClose={() => setDetailPermitId(null)}
        onRequestSms={(summary) => setSmsTarget({ summary, justIssued: false })}
        onRequestEditPermit={(permit) =>
          requireBritanniaId(() => setEditTargetPermit(permit))
        }
        onRequestClosePermit={(permit) =>
          requireBritanniaId(() => setCloseTargetPermit(permit))
        }
        onApprovalUpdated={(permitNumber, status) => {
          showToast(
            status === 'approved'
              ? `Permit ${permitNumber} approved.`
              : `Permit ${permitNumber} rejected.`,
          );
        }}
      />

      {/* Edit Active Permit Modal */}
      <EditPermitModal
        permit={editTargetPermit}
        onClose={() => setEditTargetPermit(null)}
        onUpdated={(permitNumber) => {
          showToast(`Permit ${permitNumber} updated.`);
        }}
      />

      {/* Quick Close Permit Modal */}
      <ClosePermitModal
        permit={closeTargetPermit}
        verifiedBritId={verifiedBritId}
        onClose={() => setCloseTargetPermit(null)}
        onClosed={(permitNumber) => {
          showToast(`Permit ${permitNumber} marked as Closed.`);
        }}
      />

      {/* Downloadable Demo Overview Video Modal */}
      <DemoVideoModal
        open={demoVideoOpen}
        onClose={() => setDemoVideoOpen(false)}
      />

      {/* Downloadable PowerPoint Presentation Deck Modal */}
      <PptPresentationModal
        open={pptDeckOpen}
        onClose={() => setPptDeckOpen(false)}
      />

      {/* Send Permit Details via SMS / WhatsApp Modal */}
      <PermitSmsModal
        summary={smsTarget?.summary ?? null}
        pdfData={smsTarget?.pdfData ?? null}
        justIssued={smsTarget?.justIssued}
        onClose={() => setSmsTarget(null)}
      />

      {/* Verified Britannia Account Modal */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          onClick={() => setAccountModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <MailCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                <h2 id="account-modal-title" className="text-sm font-bold truncate">
                  Verified Britannia Account
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                aria-label="Close account modal"
                className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-3">
                <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  Active Britannia ID
                </div>
                <div className="text-sm font-mono font-bold text-slate-900 mt-0.5 break-all">
                  {verifiedBritId}
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Aapki Britannia ID is device par save hai. Dubara app kholne par ID nahi mangega jab tak aap switch/sign out na karein.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(false)}
                  className="flex-1 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex-1 min-h-[40px] rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Switch ID
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />
    </div>
  );
}
