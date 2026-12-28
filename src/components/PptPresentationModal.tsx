import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Presentation,
  X,
} from 'lucide-react';

interface PptPresentationModalProps {
  open: boolean;
  onClose: () => void;
}

interface SlidePreview {
  num: number;
  kicker: string;
  title: string;
  subtitle: string;
  theme: 'navy' | 'light';
  accent: string;
  highlights: { heading: string; detail: string }[];
  footerNote?: string;
}

const SLIDES: SlidePreview[] = [
  {
    num: 1,
    kicker: 'EHS Management System · Digital PTW',
    title: 'Digital Permit to Work (PTW) System',
    subtitle:
      'Complete paperless safety compliance for manufacturing plants — live active permit board, bilingual PPE & LOTO checklists, photo proof, digital signatures, and audit-ready PDF archives.',
    theme: 'navy',
    accent: 'bg-blue-600',
    highlights: [
      { heading: '4 Official Formats', detail: 'General, Height, Hot Work & Confined Space' },
      { heading: '100% Paperless', detail: 'Web & installable mobile PWA' },
      { heading: 'Real-Time Sync', detail: 'Live plant-floor permit visibility' },
      { heading: 'Verified Proof', detail: 'LOTO photos & 3-way digital signatures' },
    ],
  },
  {
    num: 2,
    kicker: 'Executive Summary',
    title: 'Why Move From Manual Paper to Digital PTW?',
    subtitle:
      'Eliminating delays, blind spots, and missing documentation across plant operations.',
    theme: 'light',
    accent: 'bg-emerald-600',
    highlights: [
      { heading: 'Before: Manual Delays', detail: 'Slow physical sign-offs, zero floor visibility, skipped checkboxes & paper binder audits.' },
      { heading: 'After: Fast Mobile Issuance', detail: 'Create complete permits in minutes from phone, tablet, or desktop.' },
      { heading: 'After: Guided Compliance', detail: 'Official Level 3 & Level 4 checklists with bilingual English + Hindi ticks.' },
      { heading: 'After: Instant Traceability', detail: 'Photo proof, digital signatures, live dashboard, PDF & CSV archives.' },
    ],
  },
  {
    num: 3,
    kicker: 'End-to-End Workflow',
    title: '5-Step Digital Permit Lifecycle',
    subtitle:
      'Standardized, auditable flow from initial permit creation through safe equipment hand-back.',
    theme: 'light',
    accent: 'bg-blue-600',
    highlights: [
      { heading: '01 · Britannia ID Entry', detail: 'One-time @britindia.com email ID saved on device with Switch ID option.' },
      { heading: '02 · Select Permit & Fill', detail: 'Pick from 4 EHS types with area, machine, LOTO, PPE & food safety checks.' },
      { heading: '03 · Evidence & Signatures', detail: 'LOTO & area photos plus Issuer, Receiver & Isolator digital sign-offs.' },
      { heading: '04–05 · Live Board & Close', detail: 'WhatsApp/SMS alerts, shift approval, LOTO restore, PDF & Archive CSV.' },
    ],
    footerNote: 'Includes Auto-Draft save so staff can pause and resume permits anytime.',
  },
  {
    num: 4,
    kicker: 'Digitized EHS Forms',
    title: 'All 4 Official Britannia Permit Formats',
    subtitle:
      'Modeled directly after Britannia plant paper formats with exact document numbers and validity durations.',
    theme: 'light',
    accent: 'bg-indigo-600',
    highlights: [
      { heading: 'General / Cold Work (8 hrs)', detail: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Line breaking, excavation, material movement.' },
      { heading: 'Work at Height (8 hrs)', detail: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Elevation ≥1.8m, JSA, scaffold & ladder checks.' },
      { heading: 'Hot Work (6 hrs)', detail: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Flame types, LEL/UEL gas test & fire watch.' },
      { heading: 'Confined Space (4 hrs)', detail: 'BRIT/EHS/LEVEL III / OCP-33 · O2/LEL/toxic gas test, rescue plan & entry/exit register.' },
    ],
  },
  {
    num: 5,
    kicker: 'Safety & Food Hygiene',
    title: 'Bilingual PPE, Precautions & Food Safety Checks',
    subtitle:
      'Designed for shop-floor clarity so technicians and contractors read every requirement effortlessly.',
    theme: 'light',
    accent: 'bg-amber-600',
    highlights: [
      { heading: 'Bilingual PPE Checklists', detail: 'English + Hindi ticks for Eye, Head/Ear, Hand/Arm, Breathing, Fall & Body gear.' },
      { heading: 'Dynamic YES / NO / NA Controls', detail: 'Precautions automatically adapt for Height, Hot, Confined & General jobs.' },
      { heading: 'Food Safety (Section E)', detail: 'Ingredients nearby, tarpaulin coverage, clean sheets & cross-contamination check.' },
      { heading: 'Custom Entries Supported', detail: 'Add task-specific PPE or precautions whenever unique site risks apply.' },
    ],
  },
  {
    num: 6,
    kicker: 'Verification & Accountability',
    title: 'Energy Isolation (LOTO), Photo Proof & Signatures',
    subtitle:
      'Hard evidence attached directly to every permit record — zero guesswork during hand-over or audits.',
    theme: 'light',
    accent: 'bg-slate-900',
    highlights: [
      { heading: 'Electrical & Process LOTO', detail: 'Normal/Backup supply, lock numbers, fuses pulled, red tags & Transit LOTO.' },
      { heading: 'Compressed Photo Evidence', detail: 'Mandatory LOTO & work area photos compressed client-side for fast uploads.' },
      { heading: 'Touch & Mouse Signatures', detail: 'Smooth on-screen digital signatures for Issuer, Receiver & Isolator.' },
      { heading: 'Embedded in Official PDF', detail: 'Photos and signatures print straight onto official EHS permit forms.' },
    ],
  },
  {
    num: 7,
    kicker: 'Operations Control',
    title: 'Real-Time Live Dashboard & Shift Approvals',
    subtitle:
      'Instant plant-floor situational awareness for EHS officers, engineering leads, and shift in-charges.',
    theme: 'light',
    accent: 'bg-blue-600',
    highlights: [
      { heading: 'Live KPI Summary Cards', detail: 'Active Permits, Closed Today, Hot Work Active & Height Work Active.' },
      { heading: 'Powerful Search & Filters', detail: 'Filter by Permit No., Machine, Area, Issuer, Type, or Status instantly.' },
      { heading: 'Automatic Status Badges', detail: 'Color-coded Active, Expiring, Expired & Closed tracking.' },
      { heading: 'Shift-Based Approver Routing', detail: 'EHS Officer (Day/General) or Line Incharge (Off-Shift) review tracking.' },
    ],
  },
  {
    num: 8,
    kicker: 'Communication & Reporting',
    title: 'Instant Sharing, Print-Ready PDF & Audit Archive',
    subtitle:
      'Close the loop with field teams, approvers, and EHS auditors in seconds.',
    theme: 'light',
    accent: 'bg-emerald-600',
    highlights: [
      { heading: 'WhatsApp & SMS Deep-Links', detail: 'One-tap summary with direct ?approve= link for instant review.' },
      { heading: 'Official Print-Ready PDF', detail: 'Complete Level 3 / Level 4 layout with Doc ID, ticks, signatures & photos.' },
      { heading: '6-Month Digital Archive', detail: 'Searchable history filtered by date range, shift, permit type & status.' },
      { heading: '1-Click CSV Export', detail: 'Audit-ready spreadsheets for Excel and corporate EHS analytics.' },
    ],
  },
  {
    num: 9,
    kicker: 'Field Readiness',
    title: 'Mobile-First PWA, Offline Safety & Access Rules',
    subtitle:
      'Built to perform reliably across plant floors, utility areas, and low-network zones.',
    theme: 'light',
    accent: 'bg-amber-600',
    highlights: [
      { heading: 'One-Time @britindia.com Entry', detail: 'Saved on device with Switch ID in header; mandatory for all permit actions.' },
      { heading: 'Installable PWA', detail: 'Custom Britannia PTW app icon & compact bottom nav on phones & tablets.' },
      { heading: 'Offline Banner & Auto-Draft', detail: 'Alerts on dropped connectivity while saving half-filled forms safely.' },
      { heading: 'Built-In Demo Video', detail: 'Quick visual onboarding accessible directly from the Live Dashboard.' },
    ],
  },
  {
    num: 10,
    kicker: 'Platform Architecture',
    title: 'Modern Cloud Stack & Structured Data Model',
    subtitle:
      'Engineered for fast real-time sync, clean evidence separation, and zero maintenance overhead.',
    theme: 'light',
    accent: 'bg-indigo-600',
    highlights: [
      { heading: 'Frontend PWA Layer', detail: 'React 19, TypeScript, Tailwind CSS, Workbox SW, Canvas Pad & jsPDF.' },
      { heading: 'Cloud Firestore Sync', detail: 'Real-time onSnapshot listeners keeping all plant boards instantly updated.' },
      { heading: 'Fast Sub-Collection Design', detail: '/evidence (photos/sigs) & /contacts (mobiles) isolated from list queries.' },
      { heading: 'Security & Governance', detail: 'Deployed security rules & mandatory @britindia.com domain validation.' },
    ],
  },
  {
    num: 11,
    kicker: 'Key Impact & Summary',
    title: 'Thank You — Britannia Digital PTW',
    subtitle:
      'Empowering Britannia plants with safer operations, faster maintenance turnaround, and effortless EHS compliance.',
    theme: 'navy',
    accent: 'bg-blue-600',
    highlights: [
      { heading: '100% Paperless', detail: 'Replaces physical permit books & lost sheets' },
      { heading: '4 EHS Formats', detail: 'General, Height, Hot Work & Confined Space' },
      { heading: '3-Way Signatures', detail: 'Issuer, Receiver & Isolator digitally recorded' },
      { heading: '24/7 Audit Ready', detail: 'Instant PDF, CSV & searchable 6-month archive' },
    ],
  },
];

export function PptPresentationModal({ open, onClose }: PptPresentationModalProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const slide = SLIDES[index];
  const isNavy = slide.theme === 'navy';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ppt-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Presentation className="w-5 h-5 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <h2 id="ppt-modal-title" className="text-sm font-bold truncate">
                Britannia PTW — Presentation Deck (11 Slides · 16:9)
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Slide {slide.num} of {SLIDES.length} · Ready to download as PowerPoint (.pptx)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/Britannia_PTW_Presentation.pptx"
              download="Britannia_PTW_Presentation.pptx"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0B5FD9] text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download .PPTX
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close presentation modal"
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Main 16:9 Slide Preview Stage */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6 flex items-center justify-center">
          <div
            className={`w-full max-w-4xl aspect-[16/9] rounded-xl border shadow-lg overflow-hidden flex flex-col ${
              isNavy
                ? 'bg-slate-900 border-slate-700 text-white'
                : 'bg-[#F4F6F9] border-slate-200 text-slate-900'
            }`}
          >
            {/* Top accent bar */}
            <div className={`h-1.5 w-full ${slide.accent}`} />

            {/* Slide Header */}
            <div
              className={`px-6 sm:px-8 pt-5 sm:pt-6 pb-3 flex items-start justify-between gap-4 ${
                isNavy ? '' : 'bg-white border-b border-slate-200'
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest ${
                    isNavy ? 'text-blue-400' : 'text-[#0052CC]'
                  }`}
                >
                  {slide.kicker}
                </div>
                <h3
                  className={`text-lg sm:text-2xl font-bold leading-tight mt-1 ${
                    isNavy ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {slide.title}
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-1.5 max-w-2xl leading-snug ${
                    isNavy ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {slide.subtitle}
                </p>
              </div>
              <div
                className={`shrink-0 px-2.5 py-1.5 rounded-lg ${
                  isNavy ? 'bg-slate-800/80' : 'bg-slate-900'
                }`}
              >
                <img
                  src="/britannia-logo.png"
                  alt="Britannia"
                  className="h-6 sm:h-7 w-auto object-contain select-none"
                />
              </div>
            </div>

            {/* Slide Body Grid */}
            <div className="flex-1 px-6 sm:px-8 py-4 sm:py-5 flex flex-col justify-center gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {slide.highlights.map((item) => (
                  <div
                    key={item.heading}
                    className={`rounded-xl p-3.5 sm:p-4 border ${
                      isNavy
                        ? 'bg-slate-800/85 border-slate-700'
                        : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div
                      className={`text-xs sm:text-sm font-bold ${
                        isNavy ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {item.heading}
                    </div>
                    <p
                      className={`text-[11px] sm:text-xs mt-1 leading-relaxed ${
                        isNavy ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
              {slide.footerNote && (
                <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-2 text-[11px] font-medium">
                  {slide.footerNote}
                </div>
              )}
            </div>

            {/* Slide Footer */}
            <div
              className={`px-6 sm:px-8 py-2.5 flex items-center justify-between text-[10px] border-t ${
                isNavy
                  ? 'border-slate-800 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span>Britannia Industries · Digital Permit to Work (PTW) · Corporate EHS</span>
              <span className="font-bold">
                {slide.num} / {SLIDES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Bar */}
        <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {SLIDES.map((s, i) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${s.num}`}
                className={`w-7 h-7 rounded-md text-[11px] font-bold shrink-0 transition-colors cursor-pointer ${
                  i === index
                    ? 'bg-[#0052CC] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s.num}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={index === SLIDES.length - 1}
            onClick={() => setIndex((i) => Math.min(SLIDES.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
