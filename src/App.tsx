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
  Smartphone,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  testConnection,
} from '@/src/lib/firebase';
import { loadSamplePermits, mapPermitDoc, sortPermitsNewestFirst } from '@/src/lib/ptwService';
import { loadPermitDraft } from '@/src/lib/draftStorage';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import { LiveDashboardView } from '@/src/components/LiveDashboardView';
import { CreatePermitView } from '@/src/components/CreatePermitView';
import { HistoryArchiveView } from '@/src/components/HistoryArchiveView';
import { PermitDetailModal } from '@/src/components/PermitDetailModal';
import { ClosePermitModal } from '@/src/components/ClosePermitModal';
import { EditPermitModal } from '@/src/components/EditPermitModal';
import { InstallAppModal } from '@/src/components/InstallAppModal';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { DemoVideoModal } from '@/src/components/DemoVideoModal';
import { PermitSmsModal } from '@/src/components/PermitSmsModal';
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
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [demoVideoOpen, setDemoVideoOpen] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(() => Boolean(loadPermitDraft()));
  const [pendingApproveId, setPendingApproveId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('approve');
  });
  const [toast, setToast] = useState<string | null>(null);
  const pwa = usePWAInstall();

  const detailPermit = detailPermitId
    ? permits.find((p) => p.id === detailPermitId) ?? null
    : null;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 4200);
  }

  // Startup connectivity probe + real-time shared plant board (no auth required)
  useEffect(() => {
    void testConnection();
    setLoadingPermits(true);
    setListenerError(null);

    const q = query(
      collection(db, 'permits'),
      where('isPublic', '==', true),
      limit(150),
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
  }, []);

  // Open target permit automatically when arriving from a WhatsApp ?approve= deep-link
  useEffect(() => {
    if (!pendingApproveId || loadingPermits) return;
    const match = permits.find(
      (p) =>
        p.id.toLowerCase() === pendingApproveId.toLowerCase() ||
        p.permitNumber.toLowerCase() === pendingApproveId.toLowerCase(),
    );
    if (match) {
      setDetailPermitId(match.id);
      setPendingApproveId(null);
      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('approve');
        window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      } catch {
        // Ignore history errors
      }
    } else if (permits.length > 0) {
      setPendingApproveId(null);
      showToast(`Permit ${pendingApproveId} was not found.`);
    }
  }, [permits, pendingApproveId, loadingPermits]);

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
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 border-transparent text-slate-300 hover:text-white"
            >
              Download APK
            </button>
          </nav>

          {/* Zone 3: Quick Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setView('create')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0B5FD9] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            onViewPermit={(permit) => setDetailPermitId(permit.id)}
            onEditPermit={(permit) => setEditTargetPermit(permit)}
            onClosePermit={(permit) => setCloseTargetPermit(permit)}
            onLoadSamples={handleLoadSamples}
            loadingSamples={loadingSamples}
            onOpenDemoVideo={() => setDemoVideoOpen(true)}
            hasSavedDraft={hasSavedDraft}
          />
        )}

        {view === 'create' && (
          <CreatePermitView
            onCancel={() => setView('dashboard')}
            onDraftSaved={(msg) => showToast(msg)}
            onDraftChanged={() => setHasSavedDraft(Boolean(loadPermitDraft()))}
            onCreated={(permitNumber, smsSummary, pdfData) => {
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
            onViewPermit={(permit) => setDetailPermitId(permit.id)}
            onEditPermit={(permit) => setEditTargetPermit(permit)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (compact <= 64px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 h-16 no-print"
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
        <button
          type="button"
          onClick={() => setInstallModalOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer text-slate-500 hover:text-slate-900"
        >
          <Smartphone className="w-5 h-5" aria-hidden="true" />
          <span className="whitespace-nowrap">Get APK</span>
        </button>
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
        onRequestEditPermit={(permit) => setEditTargetPermit(permit)}
        onRequestClosePermit={(permit) => setCloseTargetPermit(permit)}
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
        onClose={() => setCloseTargetPermit(null)}
        onClosed={(permitNumber) => {
          showToast(`Permit ${permitNumber} marked as Closed.`);
        }}
      />

      {/* Install App / Android APK Packaging Modal */}
      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        onInstall={pwa.install}
      />

      {/* Downloadable Demo Overview Video Modal */}
      <DemoVideoModal
        open={demoVideoOpen}
        onClose={() => setDemoVideoOpen(false)}
      />

      {/* Send Permit Details via SMS / WhatsApp Modal */}
      <PermitSmsModal
        summary={smsTarget?.summary ?? null}
        pdfData={smsTarget?.pdfData ?? null}
        justIssued={smsTarget?.justIssued}
        onClose={() => setSmsTarget(null)}
      />

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />
    </div>
  );
}
