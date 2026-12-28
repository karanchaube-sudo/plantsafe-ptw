import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { SAMPLE_IMAGES } from '@/src/constants/ptw';

interface DemoVideoModalProps {
  open: boolean;
  onClose: () => void;
}

type Lang = 'hinglish' | 'en';

interface SlideSpec {
  id: string;
  tag: string;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  bullets: Record<Lang, string[]>;
  accent: string;
  kind: 'intro' | 'ppe' | 'zones' | 'photos' | 'dashboard' | 'archive' | 'mobile';
}

const SLIDE_DURATION_MS = 5500;
const CANVAS_W = 1280;
const CANVAS_H = 720;

const SLIDES: SlideSpec[] = [
  {
    id: 'intro',
    tag: '01 / OVERVIEW',
    title: {
      hinglish: 'Britannia — Digital Permit to Work (PTW)',
      en: 'Britannia — Digital Permit to Work (PTW)',
    },
    subtitle: {
      hinglish: 'Paperless factory safety system · Mobile, Tablet aur Desktop ke liye',
      en: 'Paperless industrial safety platform for mobile, tablet, and desktop',
    },
    bullets: {
      hinglish: [
        'Live plant-floor visibility bina complex login ke',
        'Har permit date-wise cloud database me safely save',
        'Tez, high-contrast industrial safety design',
      ],
      en: [
        'Open live plant-floor visibility with zero login hurdles',
        'Every permit stored securely in real-time cloud database',
        'Fast, high-contrast industrial safety interface',
      ],
    },
    accent: '#FACC15',
    kind: 'intro',
  },
  {
    id: 'ppe',
    tag: '02 / PERMIT TYPES & PPE',
    title: {
      hinglish: '4 Permit Types + Smart PPE Checklist',
      en: '4 Permit Types & Flexible PPE Checklist',
    },
    subtitle: {
      hinglish: 'Sirf zaroori PPE tick karein — aur custom PPE bhi add karein',
      en: 'Select only applicable PPE items — and add custom gear anytime',
    },
    bullets: {
      hinglish: [
        'Height Work, Hot Work, Confined Space & General Work',
        'Har item click karna zaroori nahi — flexible selection',
        'Add PPE button se Ear plugs, Dust mask, etc. jodein',
      ],
      en: [
        'Height Work, Hot Work, Confined Space & General Work',
        'No forced check-all — select only job-specific PPE',
        'Add custom PPE items directly on the permit form',
      ],
    },
    accent: '#EF4444',
    kind: 'ppe',
  },
  {
    id: 'zones',
    tag: '03 / PLANT AREAS',
    title: {
      hinglish: 'Britannia Plant-Specific Area Selector',
      en: 'Britannia Cascading Plant Area Selector',
    },
    subtitle: {
      hinglish: 'Department select karte hi uske exact Sub-Area & Equipment dikhte hain',
      en: 'Choosing a department filters its exact sub-areas & equipment',
    },
    bullets: {
      hinglish: [
        'Biscuit Lines: Line 1, Line 2, Line 3, Line 4',
        'Mixing, Premixing, Oven (Line 1–4), Silo & Palm Oil Area',
        'Utility: Air Compressors, DG Set, General Utility',
      ],
      en: [
        'Biscuit Lines: Line 1, Line 2, Line 3, Line 4',
        'Mixing, Premixing, Oven (Line 1–4), Silo & Palm Oil Area',
        'Utility: Air Compressors, DG Set, General Utility',
      ],
    },
    accent: '#3B82F6',
    kind: 'zones',
  },
  {
    id: 'photos',
    tag: '04 / PHOTO EVIDENCE',
    title: {
      hinglish: 'Mandatory LOTO & Work Area Photo Proof',
      en: 'Mandatory LOTO & Work Area Photo Evidence',
    },
    subtitle: {
      hinglish: 'Mobile camera se direct capture karein ya gallery se upload karein',
      en: 'Capture directly from mobile camera or upload from gallery',
    },
    bullets: {
      hinglish: [
        'Lockout/Tagout (LOTO) disconnect switch ka clear photo',
        'Kaam shuru hone se pehle site condition ka photo',
        'Auto-compressed images fast factory network upload ke liye',
      ],
      en: [
        'Clear proof of Lockout/Tagout (LOTO) padlocks & tags',
        'Site condition photo before starting maintenance work',
        'Automatic compression for fast factory mobile uploads',
      ],
    },
    accent: '#F59E0B',
    kind: 'photos',
  },
  {
    id: 'dashboard',
    tag: '05 / LIVE BOARD',
    title: {
      hinglish: 'Live Active Permits Dashboard',
      en: 'Shared Live Active Permits Dashboard',
    },
    subtitle: {
      hinglish: 'Poori team link kholkar turant dekh sakti hai kaunsa kaam chal raha hai',
      en: 'Instant visibility across shifts on which machines are under permit',
    },
    bullets: {
      hinglish: [
        'Top KPIs: Active, Closed Today, Hot Work, Height Work',
        'Color status: Green (Active), Amber (Expiring), Red (Expired), Grey (Closed)',
        '1-click Close Permit with supervisor name & handover remarks',
      ],
      en: [
        'Live KPIs: Active, Closed Today, Hot Work, Height Work',
        'Clear status tags: Active, Expiring Soon, Expired & Closed',
        'Fast permit closure with supervisor sign-off & timestamp',
      ],
    },
    accent: '#22C55E',
    kind: 'dashboard',
  },
  {
    id: 'archive',
    tag: '06 / ARCHIVE & REPORTS',
    title: {
      hinglish: 'Daily History, Search, PDF & Excel Export',
      en: 'Daily History, Search, PDF & CSV/Excel Export',
    },
    subtitle: {
      hinglish: 'Kisi bhi purani date ka audit log seconds me nikalein',
      en: 'Retrieve any past date audit record in seconds',
    },
    bullets: {
      hinglish: [
        'Calendar date picker + search by Machine ID, Area, Issuer',
        'Full-size photo lightbox aur verified PPE history view',
        'Individual Print/Download PDF & daily CSV/Excel export',
      ],
      en: [
        'Date picker plus instant search by machine, area, or name',
        'Zoomable LOTO/area evidence photos & complete timeline',
        'One-click A4 PDF print and Excel-ready CSV download',
      ],
    },
    accent: '#6366F1',
    kind: 'archive',
  },
  {
    id: 'mobile',
    tag: '07 / MOBILE APP READY',
    title: {
      hinglish: 'Phone par App Install Karein · Start Karein',
      en: 'Install on Mobile & Ready for Plant Rollout',
    },
    subtitle: {
      hinglish: 'Yellow PTW home screen icon · Offline shell · Cloud sync',
      en: 'Yellow PTW launcher icon · Offline app shell · Cloud sync',
    },
    bullets: {
      hinglish: [
        'Android & iPhone par Get App se direct Home Screen install',
        'PWABuilder se signed .APK file generate karne ke liye ready',
        'Viewing open · Issue & Close verified Google Sign-In ke saath',
      ],
      en: [
        'Install straight to Android or iPhone via the Get App tab',
        'Ready for signed .APK packaging via PWABuilder / Bubblewrap',
        'Open team viewing · Verified Google Sign-In for write actions',
      ],
    },
    accent: '#FACC15',
    kind: 'mobile',
  },
];

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY + lineHeight;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  ctx.save();
  drawRoundRect(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x, y, w, h);
  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

function renderSlideFrame(
  ctx: CanvasRenderingContext2D,
  slideIndex: number,
  progressInSlide: number,
  lang: Lang,
  photos: { loto: HTMLImageElement | null; area: HTMLImageElement | null; height: HTMLImageElement | null },
) {
  const slide = SLIDES[slideIndex];
  const fade = Math.min(1, progressInSlide / 0.12);
  const ease = 1 - Math.pow(1 - fade, 3);

  // Dark industrial canvas background
  const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(1, '#111F38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < CANVAS_W; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, CANVAS_H);
    ctx.stroke();
  }
  for (let gy = 0; gy < CANVAS_H; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(CANVAS_W, gy);
    ctx.stroke();
  }

  // Top yellow/accent hairline bar
  ctx.fillStyle = slide.accent;
  ctx.fillRect(0, 0, CANVAS_W, 6);

  // Header brand lockup
  drawRoundRect(ctx, 64, 40, 56, 56, 12);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.font = '800 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PTW', 92, 69);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Britannia', 136, 60);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 14px "DM Sans", Arial, sans-serif';
  ctx.fillText('Digital Permit to Work System', 136, 82);

  // Slide index tag
  ctx.textAlign = 'right';
  ctx.fillStyle = slide.accent;
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText(slide.tag, CANVAS_W - 64, 68);
  ctx.textAlign = 'left';

  // Left text content (animated rise & fade)
  ctx.save();
  ctx.globalAlpha = ease;
  const shiftY = (1 - ease) * 20;
  ctx.translate(0, shiftY);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  const nextY = wrapText(ctx, slide.title[lang], 64, 178, 560, 54);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 21px "DM Sans", Arial, sans-serif';
  const afterSubY = wrapText(ctx, slide.subtitle[lang], 64, nextY + 12, 550, 31);

  let bulletY = afterSubY + 28;
  for (const bullet of slide.bullets[lang]) {
    ctx.fillStyle = slide.accent;
    drawRoundRect(ctx, 64, bulletY - 6, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 19px "DM Sans", Arial, sans-serif';
    bulletY = wrapText(ctx, bullet, 92, bulletY, 515, 28) + 16;
  }
  ctx.restore();

  // Right visual panel
  ctx.save();
  ctx.globalAlpha = ease;
  const px = 676;
  const py = 142;
  const pw = 540;
  const ph = 468;

  drawRoundRect(ctx, px, py, pw, ph, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (slide.kind === 'intro') {
    // Large Yellow PTW badge + summary strip
    drawRoundRect(ctx, px + 145, py + 76, 250, 250, 44);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 84px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PTW', px + pw / 2, py + 206);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Britannia Plant Safety', px + pw / 2, py + 378);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 16px "DM Sans", Arial, sans-serif';
    ctx.fillText('Live Board · Photo Proof · PDF & Excel', px + pw / 2, py + 412);
    ctx.textAlign = 'left';
  } else if (slide.kind === 'ppe') {
    const cards = [
      { label: 'Height Work', sub: 'Harness, Lifeline, Arrestor', color: '#F59E0B' },
      { label: 'Hot Work', sub: 'Welding Shield, Apron, Ext.', color: '#EF4444' },
      { label: 'Confined Space', sub: 'Gas Detector, SCBA, Blower', color: '#6366F1' },
      { label: 'General Work', sub: 'Helmet, Shoes, Goggles, Gloves', color: '#0EA5E9' },
    ];
    cards.forEach((c, idx) => {
      const cy = py + 28 + idx * 84;
      drawRoundRect(ctx, px + 26, cy, pw - 52, 70, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = c.color;
      drawRoundRect(ctx, px + 40, cy + 16, 10, 38, 4);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 18px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(c.label, px + 66, cy + 28);
      ctx.fillStyle = '#475569';
      ctx.font = '500 14px "DM Sans", Arial, sans-serif';
      ctx.fillText(c.sub, px + 66, cy + 50);
      ctx.fillStyle = '#16A34A';
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('OPTIONAL', px + pw - 42, cy + 36);
      ctx.textAlign = 'left';
    });
    drawRoundRect(ctx, px + 26, py + 374, pw - 52, 62, 12);
    ctx.fillStyle = '#0052CC';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 17px "DM Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+ Add Custom PPE (e.g. Ear plugs, Dust mask)', px + pw / 2, py + 406);
    ctx.textAlign = 'left';
  } else if (slide.kind === 'zones') {
    const zones = [
      ['Biscuit Lines', 'Line 1 · Line 2 · Line 3 · Line 4'],
      ['Mixing Area', 'Mixing Zone / Dough Mixers'],
      ['Premixing Area', 'Premix Unit / Sugar & Ingredients'],
      ['Oven Area', 'Baking Ovens (Line 1–4)'],
      ['Utility Area', 'Compressors · DG Set · General'],
      ['Palm Oil & Silo', 'Tank Farm · Flour/Grain Silos'],
    ];
    zones.forEach(([dept, sub], i) => {
      const cy = py + 24 + i * 71;
      drawRoundRect(ctx, px + 24, cy, pw - 48, 59, 10);
      ctx.fillStyle = i === 0 ? '#DBEAFE' : '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(dept, px + 42, cy + 22);
      ctx.fillStyle = '#334155';
      ctx.font = '500 13px "DM Sans", Arial, sans-serif';
      ctx.fillText(sub, px + 42, cy + 43);
    });
  } else if (slide.kind === 'photos') {
    drawCoverImage(ctx, photos.loto, px + 24, py + 32, 236, 290, 14);
    drawCoverImage(ctx, photos.area, px + 280, py + 32, 236, 290, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1. LOTO Photo Proof', px + 142, py + 350);
    ctx.fillText('2. Work Area Photo', px + 398, py + 350);
    drawRoundRect(ctx, px + 24, py + 382, pw - 48, 54, 12);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 16px "DM Sans", Arial, sans-serif';
    ctx.fillText('Direct Camera Capture + Gallery Upload', px + pw / 2, py + 410);
    ctx.textAlign = 'left';
  } else if (slide.kind === 'dashboard') {
    const kpis = [
      { label: 'Active', val: '3', bg: '#DCFCE7', fg: '#166534' },
      { label: 'Closed Today', val: '1', bg: '#E2E8F0', fg: '#334155' },
      { label: 'Hot Work', val: '1', bg: '#FEE2E2', fg: '#991B1B' },
      { label: 'Height Work', val: '1', bg: '#FEF3C7', fg: '#92400E' },
    ];
    kpis.forEach((k, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const kx = px + 24 + col * 252;
      const ky = py + 28 + row * 102;
      drawRoundRect(ctx, kx, ky, 240, 88, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = '600 14px "DM Sans", Arial, sans-serif';
      ctx.fillText(k.label, kx + 18, ky + 28);
      ctx.fillStyle = k.fg;
      ctx.font = '800 34px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(k.val, kx + 18, ky + 62);
    });
    const rows = [
      ['PTW-2026-001', 'BL1-CNV-104 · Biscuit Line 1', 'ACTIVE', '#16A34A'],
      ['PTW-2026-002', 'OVN-EXH-02B · Oven Area', 'EXPIRING', '#D97706'],
      ['PTW-2026-003', 'SILO-FLR-07 · Silo Area', 'CLOSED', '#64748B'],
    ];
    rows.forEach(([id, area, st, col], i) => {
      const ry = py + 248 + i * 66;
      drawRoundRect(ctx, px + 24, ry, pw - 48, 54, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillText(id, px + 40, ry + 21);
      ctx.fillStyle = '#475569';
      ctx.font = '500 12px "DM Sans", Arial, sans-serif';
      ctx.fillText(area, px + 40, ry + 40);
      drawRoundRect(ctx, px + pw - 134, ry + 14, 94, 26, 6);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st, px + pw - 87, ry + 27);
      ctx.textAlign = 'left';
    });
  } else if (slide.kind === 'archive') {
    drawRoundRect(ctx, px + 28, py + 32, pw - 56, 210, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Daily Search & Calendar Filter', px + 48, py + 68);
    drawRoundRect(ctx, px + 48, py + 92, 210, 44, 8);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText('2026-12-27', px + 66, py + 114);
    drawRoundRect(ctx, px + 274, py + 92, 218, 44, 8);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = '500 14px "DM Sans", Arial, sans-serif';
    ctx.fillText('Search machine / area...', px + 290, py + 114);
    ctx.fillStyle = '#64748B';
    ctx.font = '500 13px "DM Sans", Arial, sans-serif';
    ctx.fillText('Saved automatically by date in Cloud Firestore', px + 48, py + 178);
    ctx.fillText('Click any permit row for full-size photos & PPE audit', px + 48, py + 204);

    drawRoundRect(ctx, px + 28, py + 266, 232, 166, 14);
    ctx.fillStyle = '#0052CC';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('PDF', px + 144, py + 332);
    ctx.font = '500 14px "DM Sans", Arial, sans-serif';
    ctx.fillText('Individual Permit Print', px + 144, py + 368);

    drawRoundRect(ctx, px + 280, py + 266, 232, 166, 14);
    ctx.fillStyle = '#15803D';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('CSV / Excel', px + 396, py + 332);
    ctx.font = '500 14px "DM Sans", Arial, sans-serif';
    ctx.fillText('Daily Log Export', px + 396, py + 368);
    ctx.textAlign = 'left';
  } else {
    // Mobile phone frame with Yellow PTW icon
    drawRoundRect(ctx, px + 150, py + 24, 240, 420, 32);
    ctx.fillStyle = '#020617';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.stroke();

    drawRoundRect(ctx, px + 168, py + 58, 204, 352, 18);
    ctx.fillStyle = '#F4F6F9';
    ctx.fill();

    drawRoundRect(ctx, px + 216, py + 112, 108, 108, 24);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 36px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PTW', px + 270, py + 168);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Britannia', px + 270, py + 258);
    ctx.fillStyle = '#475569';
    ctx.font = '500 13px "DM Sans", Arial, sans-serif';
    ctx.fillText('Digital Permit to Work', px + 270, py + 282);

    drawRoundRect(ctx, px + 196, py + 318, 148, 44, 10);
    ctx.fillStyle = '#0052CC';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 14px "DM Sans", Arial, sans-serif';
    ctx.fillText('Install App / APK', px + 270, py + 341);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Bottom progress bar across all slides
  const barY = CANVAS_H - 54;
  const barW = CANVAS_W - 128;
  drawRoundRect(ctx, 64, barY, barW, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();

  const totalProgress = (slideIndex + progressInSlide) / SLIDES.length;
  drawRoundRect(ctx, 64, barY, Math.max(12, barW * totalProgress), 8, 4);
  ctx.fillStyle = slide.accent;
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(`Slide ${slideIndex + 1} / ${SLIDES.length}`, 64, CANVAS_H - 24);
  ctx.textAlign = 'right';
  ctx.fillText('Britannia PTW Demo Walkthrough', CANVAS_W - 64, CANVAS_H - 24);
  ctx.textAlign = 'left';
}

export function DemoVideoModal({ open, onClose }: DemoVideoModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photosRef = useRef<{
    loto: HTMLImageElement | null;
    area: HTMLImageElement | null;
    height: HTMLImageElement | null;
  }>({ loto: null, area: null, height: null });

  const [lang, setLang] = useState<Lang>('hinglish');
  const [slideIndex, setSlideIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [lastVideoUrl, setLastVideoUrl] = useState<string | null>(null);
  const [lastVideoExt, setLastVideoExt] = useState<string>('webm');
  const [recordError, setRecordError] = useState<string | null>(null);

  const slideStartRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingStartRef = useRef<number>(0);

  // Preload local industrial images once
  useEffect(() => {
    const loto = new Image();
    loto.src = SAMPLE_IMAGES.loto;
    const area = new Image();
    area.src = SAMPLE_IMAGES.weldingArea;
    const height = new Image();
    height.src = SAMPLE_IMAGES.boilerHeight;
    photosRef.current = { loto, area, height };
  }, []);

  // Cleanup generated object URL on unmount
  useEffect(() => {
    return () => {
      if (lastVideoUrl) URL.revokeObjectURL(lastVideoUrl);
    };
  }, [lastVideoUrl]);

  const drawCurrent = useCallback(
    (idx: number, prog: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderSlideFrame(ctx, idx, prog, lang, photosRef.current);
    },
    [lang],
  );

  // Preview animation loop
  useEffect(() => {
    if (!open || recording) return;
    slideStartRef.current = performance.now();

    const tick = (now: number) => {
      if (playing) {
        const elapsed = now - slideStartRef.current;
        if (elapsed >= SLIDE_DURATION_MS) {
          slideStartRef.current = now;
          setSlideIndex((prev) => (prev + 1) % SLIDES.length);
          drawCurrent((slideIndex + 1) % SLIDES.length, 0);
        } else {
          drawCurrent(slideIndex, elapsed / SLIDE_DURATION_MS);
        }
      } else {
        drawCurrent(slideIndex, 1);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [open, playing, recording, slideIndex, drawCurrent]);

  // Reset when modal opens
  useEffect(() => {
    if (open) {
      setSlideIndex(0);
      setPlaying(true);
      setRecordError(null);
      slideStartRef.current = performance.now();
    } else if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, [open]);

  function triggerDownload(url: string, ext: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `Britannia-PTW-Demo-Overview-${lang}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function handleRecordAndDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setRecordError(null);

    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setRecordError('Your browser does not support video export. Try Chrome or Edge on desktop/Android.');
      return;
    }

    const mimeCandidates = [
      { mime: 'video/mp4;codecs=avc1', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' },
    ];
    const picked = mimeCandidates.find((c) => {
      try {
        return MediaRecorder.isTypeSupported(c.mime);
      } catch {
        return false;
      }
    }) || { mime: '', ext: 'webm' };

    const stream = canvas.captureStream(30);
    const chunks: BlobPart[] = [];
    let recorder: MediaRecorder;
    try {
      recorder = picked.mime
        ? new MediaRecorder(stream, { mimeType: picked.mime, videoBitsPerSecond: 3_500_000 })
        : new MediaRecorder(stream);
    } catch {
      recorder = new MediaRecorder(stream);
    }

    recorderRef.current = recorder;
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: picked.mime || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setLastVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setLastVideoExt(picked.ext);
      setRecording(false);
      setRecordProgress(100);
      triggerDownload(url, picked.ext);
    };

    const totalMs = SLIDES.length * SLIDE_DURATION_MS;
    recordingStartRef.current = performance.now();
    setRecording(true);
    setPlaying(false);
    setRecordProgress(0);

    // Draw frame 0 synchronously before starting recording
    drawCurrent(0, 0);
    recorder.start(250);

    const recordLoop = (now: number) => {
      const elapsed = now - recordingStartRef.current;
      if (elapsed >= totalMs) {
        drawCurrent(SLIDES.length - 1, 1);
        setSlideIndex(SLIDES.length - 1);
        setRecordProgress(100);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        return;
      }

      const idx = Math.min(SLIDES.length - 1, Math.floor(elapsed / SLIDE_DURATION_MS));
      const inSlide = (elapsed % SLIDE_DURATION_MS) / SLIDE_DURATION_MS;
      drawCurrent(idx, inSlide);
      setSlideIndex(idx);
      setRecordProgress(Math.round((elapsed / totalMs) * 100));
      rafRef.current = requestAnimationFrame(recordLoop);
    };

    rafRef.current = requestAnimationFrame(recordLoop);
  }

  function handleStopRecordingEarly() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  }

  if (!open) return null;

  const totalSec = Math.round((SLIDES.length * SLIDE_DURATION_MS) / 1000);
  const recordedSec = Math.round((recordProgress / 100) * totalSec);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 overflow-y-auto p-3 sm:p-6 flex items-center justify-center no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-video-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-[#FACC15]" />
            <h2 id="demo-video-title" className="text-base font-bold">
              Britannia PTW — Demo Overview Video ({totalSec}s HD)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 text-xs font-semibold">
              <button
                type="button"
                disabled={recording}
                onClick={() => setLang('hinglish')}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  lang === 'hinglish' ? 'bg-[#FACC15] text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
              >
                Hinglish
              </button>
              <button
                type="button"
                disabled={recording}
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  lang === 'en' ? 'bg-[#FACC15] text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close demo video modal"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Canvas Preview */}
        <div className="bg-slate-950 relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full aspect-video block"
          />
          {recording && (
            <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow tabular-nums">
              Generating Video... {recordedSec}s / {totalSec}s ({recordProgress}%)
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={recording}
                onClick={() => {
                  slideStartRef.current = performance.now();
                  setSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
                }}
                className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer disabled:opacity-40"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={recording}
                onClick={() => {
                  slideStartRef.current = performance.now();
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-40"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                disabled={recording}
                onClick={() => {
                  slideStartRef.current = performance.now();
                  setSlideIndex((prev) => (prev + 1) % SLIDES.length);
                }}
                className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer disabled:opacity-40"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={recording}
                onClick={() => {
                  slideStartRef.current = performance.now();
                  setSlideIndex(0);
                  setPlaying(true);
                }}
                className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer disabled:opacity-40"
                aria-label="Restart overview"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {recording ? (
                <button
                  type="button"
                  onClick={handleStopRecordingEarly}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Stop &amp; Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRecordAndDownload}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  Download Demo Video
                </button>
              )}
              {lastVideoUrl && !recording && (
                <button
                  type="button"
                  onClick={() => triggerDownload(lastVideoUrl, lastVideoExt)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Save Again (.{lastVideoExt})
                </button>
              )}
            </div>
          </div>

          {recordError && (
            <p className="text-xs font-medium text-red-700" role="alert">
              {recordError}
            </p>
          )}

          {/* Slide selector strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                disabled={recording}
                onClick={() => {
                  slideStartRef.current = performance.now();
                  setSlideIndex(idx);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  slideIndex === idx
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {idx + 1}. {s.tag.split('/ ')[1]}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500">
            Click <strong>Download Demo Video</strong> to record all {SLIDES.length} slides smoothly in 1280×720 HD ({totalSec}s). Video auto-downloads as MP4/WebM ready to share on WhatsApp, Teams, or projector.
          </p>
        </div>
      </div>
    </div>
  );
}
