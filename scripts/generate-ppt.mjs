import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

const ROOT = process.cwd();
const LOGO_PATH = path.join(ROOT, 'public', 'britannia-logo.png');
const APP_ICON_PATH = path.join(ROOT, 'public', 'pwa-512x512.png');
const OUTPUT_PATH = path.join(ROOT, 'public', 'Britannia_PTW_Presentation.pptx');

const C = {
  navy: '0F172A',
  navyLight: '1E293B',
  blue: '0052CC',
  blueMid: '2563EB',
  blueSoft: 'EFF6FF',
  blueBorder: 'BFDBFE',
  emerald: '059669',
  emeraldSoft: 'ECFDF5',
  emeraldBorder: 'A7F3D0',
  amber: 'D97706',
  amberSoft: 'FFFBEB',
  amberBorder: 'FDE68A',
  red: 'DC2626',
  redSoft: 'FEF2F2',
  redBorder: 'FECACA',
  indigo: '4F46E5',
  indigoSoft: 'EEF2FF',
  indigoBorder: 'C7D2FE',
  sky: '0284C7',
  skySoft: 'F0F9FF',
  skyBorder: 'BAE6FD',
  bg: 'F4F6F9',
  white: 'FFFFFF',
  border: 'E2E8F0',
  textDark: '0F172A',
  textMid: '334155',
  textMuted: '64748B',
};

const FONT = 'Calibri';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
pptx.author = 'Britannia EHS — Digital PTW';
pptx.company = 'Britannia Industries';
pptx.title = 'Britannia — Digital Permit to Work (PTW) System';
pptx.subject = 'Executive Overview & Feature Presentation';

const hasLogo = fs.existsSync(LOGO_PATH);
const hasIcon = fs.existsSync(APP_ICON_PATH);

function addSlideHeader(slide, kicker, title, subtitle, pageNum, totalPages = 11) {
  slide.background = { color: C.bg };
  // Top thin accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.08,
    fill: { color: C.blue },
    line: { type: 'none' },
  });

  // White header strip
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0.08,
    w: 13.33,
    h: 1.15,
    fill: { color: C.white },
    line: { color: C.border, width: 0.75 },
  });

  slide.addText(kicker.toUpperCase(), {
    x: 0.65,
    y: 0.2,
    w: 8.5,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.blue,
    charSpacing: 1.5,
  });

  slide.addText(title, {
    x: 0.65,
    y: 0.42,
    w: 10.2,
    h: 0.46,
    fontFace: FONT,
    fontSize: 22,
    bold: true,
    color: C.textDark,
  });

  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.65,
      y: 0.87,
      w: 10.5,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11,
      color: C.textMuted,
    });
  }

  // Logo badge top-right
  if (hasLogo) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 11.15,
      y: 0.3,
      w: 1.58,
      h: 0.68,
      rectRadius: 0.08,
      fill: { color: C.navy },
      line: { type: 'none' },
    });
    slide.addImage({
      path: LOGO_PATH,
      x: 11.27,
      y: 0.38,
      w: 1.34,
      h: 0.52,
      sizing: { type: 'contain', w: 1.34, h: 0.52 },
    });
  }

  // Footer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 7.02,
    w: 12.03,
    h: 0,
    line: { color: C.border, width: 0.75 },
  });
  slide.addText('Britannia Industries  ·  Digital Permit to Work (PTW)  ·  Corporate EHS Management System', {
    x: 0.65,
    y: 7.08,
    w: 9.5,
    h: 0.3,
    fontFace: FONT,
    fontSize: 8.5,
    color: C.textMuted,
  });
  slide.addText(`${pageNum} / ${totalPages}`, {
    x: 11.5,
    y: 7.08,
    w: 1.18,
    h: 0.3,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: C.textMid,
    align: 'right',
  });
}

function addCard(slide, x, y, w, h, fill = C.white, border = C.border, radius = 0.1) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: radius,
    fill: { color: fill },
    line: { color: border, width: 1 },
  });
}

// ---------------------------------------------------------------------------
// SLIDE 1: COVER SLIDE
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  slide.background = { color: C.navy };

  // Subtle decorative geometry on right
  slide.addShape(pptx.ShapeType.rect, {
    x: 9.1,
    y: 0,
    w: 4.23,
    h: 7.5,
    fill: { color: '132038' },
    line: { type: 'none' },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.16,
    h: 7.5,
    fill: { color: C.blue },
    line: { type: 'none' },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 9.1,
    y: 0,
    w: 0.05,
    h: 7.5,
    fill: { color: C.blueMid },
    line: { type: 'none' },
  });

  if (hasLogo) {
    slide.addImage({
      path: LOGO_PATH,
      x: 0.85,
      y: 0.95,
      w: 2.8,
      h: 1.05,
      sizing: { type: 'contain', w: 2.8, h: 1.05 },
    });
  }

  // Pill kicker
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.85,
    y: 2.38,
    w: 3.45,
    h: 0.36,
    rectRadius: 0.06,
    fill: { color: '1E3A8A' },
    line: { color: '3B82F6', width: 0.75 },
  });
  slide.addText('EHS MANAGEMENT SYSTEM  ·  DIGITAL PTW', {
    x: 0.95,
    y: 2.42,
    w: 3.25,
    h: 0.28,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: 'DBEAFE',
    align: 'center',
    valign: 'middle',
  });

  slide.addText('Digital Permit to Work\n(PTW) System', {
    x: 0.85,
    y: 2.95,
    w: 7.8,
    h: 1.65,
    fontFace: FONT,
    fontSize: 40,
    bold: true,
    color: C.white,
    lineSpacingMultiple: 1.12,
  });

  slide.addText(
    'Complete paperless safety compliance for manufacturing plants — live active permit board, bilingual PPE & LOTO checklists, photo proof, digital signatures, and audit-ready PDF archives.',
    {
      x: 0.85,
      y: 4.78,
      w: 7.5,
      h: 0.95,
      fontFace: FONT,
      fontSize: 13.5,
      color: 'CBD5E1',
      lineSpacingMultiple: 1.35,
    },
  );

  // Bottom stat strip
  const coverStats = [
    { val: '4', lbl: 'Official EHS Formats' },
    { val: '100%', lbl: 'Digital & Paperless' },
    { val: 'Real-Time', lbl: 'Plant-Floor Visibility' },
  ];
  coverStats.forEach((st, i) => {
    const sx = 0.85 + i * 2.55;
    slide.addShape(pptx.ShapeType.line, {
      x: sx,
      y: 6.08,
      w: 2.1,
      h: 0,
      line: { color: '3B82F6', width: 2 },
    });
    slide.addText(st.val, {
      x: sx,
      y: 6.18,
      w: 2.2,
      h: 0.4,
      fontFace: FONT,
      fontSize: 19,
      bold: true,
      color: C.white,
    });
    slide.addText(st.lbl, {
      x: sx,
      y: 6.55,
      w: 2.2,
      h: 0.28,
      fontFace: FONT,
      fontSize: 10,
      color: '94A3B8',
    });
  });

  // Right visual card with app icon + checklist summary
  addCard(slide, 9.65, 1.35, 3.15, 4.85, '1E293B', '334155', 0.14);
  if (hasIcon) {
    slide.addImage({
      path: APP_ICON_PATH,
      x: 10.52,
      y: 1.72,
      w: 1.4,
      h: 1.4,
      sizing: { type: 'contain', w: 1.4, h: 1.4 },
    });
  }
  slide.addText('Britannia PTW App', {
    x: 9.85,
    y: 3.3,
    w: 2.75,
    h: 0.36,
    fontFace: FONT,
    fontSize: 14,
    bold: true,
    color: C.white,
    align: 'center',
  });
  slide.addText('Web & Installable PWA', {
    x: 9.85,
    y: 3.63,
    w: 2.75,
    h: 0.25,
    fontFace: FONT,
    fontSize: 9.5,
    color: '94A3B8',
    align: 'center',
  });

  const highlights = [
    'LEVEL 4 F-43 · General, Height & Hot',
    'LEVEL III / OCP-33 · Confined Space',
    '@britindia.com Access Governance',
    'Digital Signatures & Photo Proof',
    'WhatsApp / SMS Deep-Link Alerts',
  ];
  highlights.forEach((txt, i) => {
    const hy = 4.1 + i * 0.36;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 9.95,
      y: hy + 0.08,
      w: 0.11,
      h: 0.11,
      fill: { color: '10B981' },
      line: { type: 'none' },
    });
    slide.addText(txt, {
      x: 10.16,
      y: hy,
      w: 2.48,
      h: 0.28,
      fontFace: FONT,
      fontSize: 9.2,
      color: 'E2E8F0',
      valign: 'middle',
    });
  });

  slide.addNotes('Opening slide introducing Britannia Digital Permit to Work (PTW) system.');
}

// ---------------------------------------------------------------------------
// SLIDE 2: CHALLENGE VS SOLUTION
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Executive Summary',
    'Why Move From Manual Paper to Digital PTW?',
    'Eliminating delays, blind spots, and missing documentation across plant operations.',
    2,
  );

  // Left card: Before (Manual)
  addCard(slide, 0.65, 1.55, 5.75, 5.05, C.redSoft, C.redBorder, 0.12);
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.95,
    y: 1.85,
    w: 2.6,
    h: 0.36,
    rectRadius: 0.06,
    fill: { color: C.red },
    line: { type: 'none' },
  });
  slide.addText('MANUAL PAPER PERMITS', {
    x: 0.95,
    y: 1.85,
    w: 2.6,
    h: 0.36,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  const beforePoints = [
    ['Slow Issuance & Hand-offs', 'Walking across plant floors for physical signatures delays urgent maintenance.'],
    ['Zero Real-Time Visibility', 'Supervisors cannot see all active Hot, Height, or Confined permits at one glance.'],
    ['Incomplete Checklists', 'Tick boxes, gas readings, or food safety checks can be accidentally skipped.'],
    ['No Photo Proof of LOTO', 'Hard to verify locks, tags, barricading, or housekeeping after permit closure.'],
    ['Difficult Audit Retrieval', 'Filing paper binders for 6-month EHS retention makes audits slow and error-prone.'],
    ['Illegible Handwriting', 'Names, lock numbers, and remarks become hard to trace during incident reviews.'],
  ];
  beforePoints.forEach(([head, desc], i) => {
    const py = 2.48 + i * 0.66;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 0.97,
      y: py + 0.08,
      w: 0.14,
      h: 0.14,
      fill: { color: C.red },
      line: { type: 'none' },
    });
    slide.addText(
      [
        { text: `${head}:  `, options: { bold: true, color: '7F1D1D' } },
        { text: desc, options: { color: C.textMid } },
      ],
      {
        x: 1.22,
        y: py,
        w: 4.9,
        h: 0.56,
        fontFace: FONT,
        fontSize: 10.5,
        valign: 'top',
      },
    );
  });

  // Right card: After (Digital PTW)
  addCard(slide, 6.93, 1.55, 5.75, 5.05, C.emeraldSoft, C.emeraldBorder, 0.12);
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 7.23,
    y: 1.85,
    w: 2.85,
    h: 0.36,
    rectRadius: 0.06,
    fill: { color: C.emerald },
    line: { type: 'none' },
  });
  slide.addText('BRITANNIA DIGITAL PTW', {
    x: 7.23,
    y: 1.85,
    w: 2.85,
    h: 0.36,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  const afterPoints = [
    ['Fast Mobile Issuance', 'Create complete permits in minutes from phone, tablet, or desktop browser.'],
    ['Live Plant-Floor Board', 'Real-time dashboard shows every active, expiring, expired, and closed permit.'],
    ['Guided EHS Compliance', 'Official Level 3 & Level 4 checklists with bilingual English + Hindi ticks.'],
    ['Visual Evidence Attached', 'Capture LOTO lock and work area photos with automatic compression.'],
    ['Instant Audit-Ready Records', 'Searchable History Archive with 1-click PDF printouts and CSV spreadsheets.'],
    ['Verified Digital Signatures', 'Clear Issuer, Receiver, and Isolator signatures timestamped on every permit.'],
  ];
  afterPoints.forEach(([head, desc], i) => {
    const py = 2.48 + i * 0.66;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 7.25,
      y: py + 0.08,
      w: 0.14,
      h: 0.14,
      fill: { color: C.emerald },
      line: { type: 'none' },
    });
    slide.addText(
      [
        { text: `${head}:  `, options: { bold: true, color: '064E3B' } },
        { text: desc, options: { color: C.textMid } },
      ],
      {
        x: 7.5,
        y: py,
        w: 4.9,
        h: 0.56,
        fontFace: FONT,
        fontSize: 10.5,
        valign: 'top',
      },
    );
  });

  // Center arrow
  slide.addShape(pptx.ShapeType.rightArrow, {
    x: 6.46,
    y: 3.75,
    w: 0.4,
    h: 0.52,
    fill: { color: C.blue },
    line: { type: 'none' },
  });

  slide.addNotes('Highlight the transition from manual paper binders to real-time digital compliance.');
}

// ---------------------------------------------------------------------------
// SLIDE 3: END-TO-END WORKFLOW
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'End-to-End Workflow',
    '5-Step Digital Permit Lifecycle',
    'A standardized, auditable flow from initial permit creation through safe equipment hand-back.',
    3,
  );

  const steps = [
    {
      num: '01',
      title: 'Britannia ID Entry',
      color: C.navy,
      soft: 'F1F5F9',
      items: ['One-time @britindia.com email ID', 'Saved on device for instant reuse', 'Switch ID option in header', 'No password or OTP friction'],
    },
    {
      num: '02',
      title: 'Select Permit & Fill',
      color: C.blue,
      soft: C.blueSoft,
      items: ['Pick from 4 official EHS types', 'Shift, area, machine & work scope', 'Energy isolation & hazards (Y/N/NA)', 'Bilingual PPE & food safety checks'],
    },
    {
      num: '03',
      title: 'Evidence & Signatures',
      color: C.indigo,
      soft: C.indigoSoft,
      items: ['Capture LOTO lock/tag photo', 'Capture work area photo', 'Issuer & Receiver digital sign', 'Isolator sign & lock details'],
    },
    {
      num: '04',
      title: 'Live Board & Approval',
      color: C.amber,
      soft: C.amberSoft,
      items: ['Instant sync to plant dashboard', 'Share via WhatsApp / SMS link', 'Shift EHS / Line Incharge review', 'Live status & expiry tracking'],
    },
    {
      num: '05',
      title: 'Close, PDF & Archive',
      color: C.emerald,
      soft: C.emeraldSoft,
      items: ['Verify LOTO restoration', 'Record closing remarks & ID', 'Print / export official PDF form', 'Retain in Archive + CSV export'],
    },
  ];

  const cardW = 2.26;
  const gap = 0.18;
  const startX = 0.65;

  steps.forEach((st, i) => {
    const x = startX + i * (cardW + gap);
    // Top step chevron banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 1.75,
      w: cardW,
      h: 0.72,
      rectRadius: 0.08,
      fill: { color: st.color },
      line: { type: 'none' },
    });
    slide.addText(`STEP ${st.num}`, {
      x: x + 0.14,
      y: 1.83,
      w: cardW - 0.28,
      h: 0.22,
      fontFace: FONT,
      fontSize: 8.5,
      bold: true,
      color: 'DBEAFE',
      charSpacing: 1.2,
    });
    slide.addText(st.title, {
      x: x + 0.14,
      y: 2.04,
      w: cardW - 0.28,
      h: 0.34,
      fontFace: FONT,
      fontSize: 12.2,
      bold: true,
      color: C.white,
    });

    // Connector arrow
    if (i < steps.length - 1) {
      slide.addShape(pptx.ShapeType.rightArrow, {
        x: x + cardW + 0.02,
        y: 2.02,
        w: 0.14,
        h: 0.2,
        fill: { color: C.textMuted },
        line: { type: 'none' },
      });
    }

    // Body card
    addCard(slide, x, 2.6, cardW, 2.85, C.white, C.border, 0.09);
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y: 2.6,
      w: cardW,
      h: 0.07,
      fill: { color: st.color },
      line: { type: 'none' },
    });
    st.items.forEach((it, j) => {
      const iy = 2.85 + j * 0.62;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.14,
        y: iy,
        w: cardW - 0.28,
        h: 0.48,
        rectRadius: 0.05,
        fill: { color: st.soft },
        line: { type: 'none' },
      });
      slide.addText(it, {
        x: x + 0.22,
        y: iy + 0.04,
        w: cardW - 0.44,
        h: 0.4,
        fontFace: FONT,
        fontSize: 9.2,
        color: C.textDark,
        valign: 'middle',
      });
    });
  });

  // Bottom callout ribbon
  addCard(slide, 0.65, 5.75, 12.03, 0.95, C.navy, C.navy, 0.1);
  slide.addText('AUTO-DRAFT & SAFETY GUARDRAILS', {
    x: 0.95,
    y: 5.9,
    w: 4.5,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: '60A5FA',
    charSpacing: 1.2,
  });
  slide.addText(
    'Users can save drafts mid-form and resume anytime. Mandatory @britindia.com issuer ID rules ensure full accountability before any permit can be issued, opened, edited, or closed.',
    {
      x: 0.95,
      y: 6.14,
      w: 11.4,
      h: 0.42,
      fontFace: FONT,
      fontSize: 11,
      color: 'E2E8F0',
      valign: 'middle',
    },
  );

  slide.addNotes('Walk through the 5 core steps of every digital permit from start to archival.');
}

// ---------------------------------------------------------------------------
// SLIDE 4: ALL 4 OFFICIAL BRITANNIA PERMIT FORMATS
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Digitized EHS Forms',
    'All 4 Official Britannia Permit Formats',
    'Modeled directly after Britannia plant paper formats with exact document numbers and safety checklists.',
    4,
  );

  const permits = [
    {
      title: 'General / Cold Work Permit',
      doc: 'BRIT/LKO/EHS/LEVEL 4 F-43  ·  Default 8 hrs',
      color: C.sky,
      soft: C.skySoft,
      border: C.skyBorder,
      bullets: [
        'Routine maintenance, line breaking, excavation & material movement',
        '6-point Energy Isolation (Normal/Backup supply, locks, red tags)',
        'Working team names (1–4) & concerned department notification',
        'Food Safety & cross-contamination protection checks',
        'Mandatory Safety Footwear, Gloves & risk-based PPE grid',
      ],
    },
    {
      title: 'Work at Height Permit',
      doc: 'BRIT/LKO/EHS/LEVEL 4 F-43  ·  Default 8 hrs',
      color: C.amber,
      soft: C.amberSoft,
      border: C.amberBorder,
      bullets: [
        'Mandatory for elevated work at 1.8m or above (roofs, racks, platforms)',
        'JSA & worker training verification plus lone-working check',
        'Dedicated Ladder, Scaffolding & Lifting Equipment checklists',
        'Hazard identification & Head/Eye, Hand/Arm, Fall Protection PPE',
        'Transit LOTO, equipment LOTO hand-back & renewal chart',
      ],
    },
    {
      title: 'Hot Work Permit',
      doc: 'BRIT/LKO/EHS/LEVEL 4 F-43  ·  Default 6 hrs',
      color: C.red,
      soft: C.redSoft,
      border: C.redBorder,
      bullets: [
        'Welding, gas cutting, drilling, open flame, or spark-generating jobs',
        'Pre-flame checks: combustibles, line blinding, drains & wind direction',
        'Gas Test results (% LEL / UEL) & dedicated Fire Watcher details',
        'Water hose, CO2/DCP extinguisher & surrounding structure protection',
        '5-category PPE matrix (Eye, Hand, Ear, Breathing, Body)',
      ],
    },
    {
      title: 'Confined Space Entry Permit',
      doc: 'BRIT/EHS/LEVEL III / OCP-33  ·  Default 4 hrs',
      color: C.indigo,
      soft: C.indigoSoft,
      border: C.indigoBorder,
      bullets: [
        'Tanks, silos, sumps, boilers, pits & vessels with limited entry/exit',
        'Electrical, Mechanical, Immobilization & Process isolation matrix',
        'Gas Test limits: Combustibles (% LEL), Toxic & Oxygen (20.5%–23%)',
        '24V low-voltage lighting, Rescue Plan & mandatory Hole Watcher',
        'Digital Confined Space Entry / Exit Register log for workers',
      ],
    },
  ];

  permits.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.65 + col * 6.18;
    const y = 1.55 + row * 2.65;
    const w = 5.85;
    const h = 2.42;

    addCard(slide, x, y, w, h, C.white, p.border, 0.1);
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y,
      w: 0.12,
      h,
      fill: { color: p.color },
      line: { type: 'none' },
    });

    // Header pill strip inside card
    slide.addShape(pptx.ShapeType.roundRect, {
      x: x + 0.28,
      y: y + 0.2,
      w: w - 0.48,
      h: 0.56,
      rectRadius: 0.06,
      fill: { color: p.soft },
      line: { type: 'none' },
    });
    slide.addText(p.title, {
      x: x + 0.42,
      y: y + 0.24,
      w: w - 0.76,
      h: 0.28,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.textDark,
    });
    slide.addText(p.doc, {
      x: x + 0.42,
      y: y + 0.5,
      w: w - 0.76,
      h: 0.22,
      fontFace: FONT,
      fontSize: 8.8,
      bold: true,
      color: p.color,
    });

    p.bullets.forEach((b, bi) => {
      const by = y + 0.9 + bi * 0.28;
      slide.addShape(pptx.ShapeType.ellipse, {
        x: x + 0.34,
        y: by + 0.08,
        w: 0.08,
        h: 0.08,
        fill: { color: p.color },
        line: { type: 'none' },
      });
      slide.addText(b, {
        x: x + 0.5,
        y: by,
        w: w - 0.68,
        h: 0.25,
        fontFace: FONT,
        fontSize: 9.5,
        color: C.textMid,
        valign: 'middle',
      });
    });
  });

  slide.addNotes('Each permit matches the exact Britannia paper format, Doc ID, and validity period.');
}

// ---------------------------------------------------------------------------
// SLIDE 5: BILINGUAL PPE, PRECAUTIONS & FOOD SAFETY
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Safety & Food Hygiene',
    'Bilingual PPE, Precautions & Food Safety Checks',
    'Designed for shop-floor clarity so technicians and contractors read every requirement effortlessly.',
    5,
  );

  // Column 1: Bilingual PPE
  addCard(slide, 0.65, 1.55, 3.85, 5.05, C.white, C.border, 0.1);
  slide.addShape(pptx.ShapeType.rect, { x: 0.65, y: 1.55, w: 3.85, h: 0.55, fill: { color: C.blue }, line: { type: 'none' } });
  slide.addText('1. Bilingual PPE Checklists', {
    x: 0.85,
    y: 1.63,
    w: 3.45,
    h: 0.38,
    fontFace: FONT,
    fontSize: 13,
    bold: true,
    color: C.white,
    valign: 'middle',
  });
  slide.addText('Every PPE item includes English + Hindi labels with interactive tick boxes and optional custom PPE entries.', {
    x: 0.85,
    y: 2.25,
    w: 3.45,
    h: 0.58,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.textMuted,
  });

  const ppeRows = [
    ['Eye / Face', 'Goggles, Face Shield'],
    ['Head / Ear', 'Safety Helmet, Ear Plug / Muff'],
    ['Hand / Arm', 'PVC, Heat-Resistant Gloves & Sleeves'],
    ['Breathing', 'Dust Mask, Respirator, SCBA, Hookah'],
    ['Fall Arrest', 'Full Body Harness, Lifeline'],
    ['Body / Foot', 'Apron, Safety Shoes / Gum Boots'],
  ];
  ppeRows.forEach(([cat, val], i) => {
    const py = 2.95 + i * 0.56;
    addCard(slide, 0.85, py, 3.45, 0.46, C.blueSoft, C.blueBorder, 0.05);
    slide.addText(`✓  ${cat}`, {
      x: 0.96,
      y: py + 0.08,
      w: 1.35,
      h: 0.3,
      fontFace: FONT,
      fontSize: 9.2,
      bold: true,
      color: C.blue,
      valign: 'middle',
    });
    slide.addText(val, {
      x: 2.25,
      y: py + 0.08,
      w: 1.98,
      h: 0.3,
      fontFace: FONT,
      fontSize: 8.8,
      color: C.textDark,
      valign: 'middle',
    });
  });

  // Column 2: Dynamic Hazard Precautions
  addCard(slide, 4.74, 1.55, 3.85, 5.05, C.white, C.border, 0.1);
  slide.addShape(pptx.ShapeType.rect, { x: 4.74, y: 1.55, w: 3.85, h: 0.55, fill: { color: C.amber }, line: { type: 'none' } });
  slide.addText('2. Task-Specific Precautions', {
    x: 4.94,
    y: 1.63,
    w: 3.45,
    h: 0.38,
    fontFace: FONT,
    fontSize: 13,
    bold: true,
    color: C.white,
    valign: 'middle',
  });
  slide.addText('Structured YES / NO / NA controls change automatically based on the selected permit type.', {
    x: 4.94,
    y: 2.25,
    w: 3.45,
    h: 0.58,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.textMuted,
  });

  const precRows = [
    ['Height Work', 'Barricading, green-tag scaffold, anchor points, tool lanyards & lone-work check.'],
    ['Hot Work', '11m flammable clearance, fire blanket, cylinder flashback arrestor & fire watch.'],
    ['Confined Space', 'Gas tests (% LEL, toxic, O2), 24V lamp, forced ventilation & rescue tripod.'],
    ['General / Cold', 'Line breaking purging, excavation trenching, material movement & housekeeping.'],
  ];
  precRows.forEach(([cat, val], i) => {
    const py = 2.95 + i * 0.85;
    addCard(slide, 4.94, py, 3.45, 0.72, C.amberSoft, C.amberBorder, 0.06);
    slide.addText(cat, {
      x: 5.08,
      y: py + 0.08,
      w: 3.15,
      h: 0.22,
      fontFace: FONT,
      fontSize: 9.8,
      bold: true,
      color: '92400E',
    });
    slide.addText(val, {
      x: 5.08,
      y: py + 0.3,
      w: 3.15,
      h: 0.38,
      fontFace: FONT,
      fontSize: 8.8,
      color: C.textMid,
    });
  });

  // Column 3: Food Safety (Unique to Britannia!)
  addCard(slide, 8.83, 1.55, 3.85, 5.05, C.white, C.border, 0.1);
  slide.addShape(pptx.ShapeType.rect, { x: 8.83, y: 1.55, w: 3.85, h: 0.55, fill: { color: C.emerald }, line: { type: 'none' } });
  slide.addText('3. Food Safety (Section E)', {
    x: 9.03,
    y: 1.63,
    w: 3.45,
    h: 0.38,
    fontFace: FONT,
    fontSize: 13,
    bold: true,
    color: C.white,
    valign: 'middle',
  });
  slide.addText('Built specifically for food manufacturing hygiene — protecting product lines during maintenance.', {
    x: 9.03,
    y: 2.25,
    w: 3.45,
    h: 0.58,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.textMuted,
  });

  const fsChecks = [
    ['1', 'Ingredients / Food Nearby?', 'Confirms whether food items or ingredients are stored near the work zone.'],
    ['2', 'Covered or Barricaded?', 'Ensures tarpaulin or covering cloth isolates the maintenance area.'],
    ['3', 'Covering Material Clean?', 'Verifies protective sheets are hygienic and free of debris.'],
    ['4', 'Cross-Contamination Risk?', 'Eliminates metal shavings, dust, oil, or spark contamination chances.'],
  ];
  fsChecks.forEach(([num, head, desc], i) => {
    const py = 2.95 + i * 0.85;
    addCard(slide, 9.03, py, 3.45, 0.72, C.emeraldSoft, C.emeraldBorder, 0.06);
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 9.15,
      y: py + 0.16,
      w: 0.34,
      h: 0.34,
      fill: { color: C.emerald },
      line: { type: 'none' },
    });
    slide.addText(num, {
      x: 9.15,
      y: py + 0.16,
      w: 0.34,
      h: 0.34,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });
    slide.addText(head, {
      x: 9.6,
      y: py + 0.08,
      w: 2.75,
      h: 0.22,
      fontFace: FONT,
      fontSize: 9.6,
      bold: true,
      color: '065F46',
    });
    slide.addText(desc, {
      x: 9.6,
      y: py + 0.3,
      w: 2.75,
      h: 0.38,
      fontFace: FONT,
      fontSize: 8.6,
      color: C.textMid,
    });
  });

  slide.addNotes('Food safety checks ensure maintenance never compromises Britannia product hygiene.');
}

// ---------------------------------------------------------------------------
// SLIDE 6: LOTO, PHOTO EVIDENCE & DIGITAL SIGNATURES
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Verification & Accountability',
    'Energy Isolation (LOTO), Photo Proof & Signatures',
    'Hard evidence attached directly to every permit record — zero guesswork during hand-over or audits.',
    6,
  );

  const pillars = [
    {
      tag: 'ZERO ENERGY',
      title: 'Energy Isolation & LOTO',
      color: C.navy,
      soft: 'F1F5F9',
      points: [
        'Electrical Isolation — Normal & Backup Supply, Lock Numbers, fuses pulled',
        'Process & Mechanical — Valves shut, belts removed, couplings disengaged, blinds counted',
        'Red Danger Tags & zero-energy verification confirmed by Engineering Team',
        'Transit LOTO hand-off tracking (applied by, lock no., removed by, date & time)',
        'Final LOTO restoration & critical checks recorded prior to machine restart',
      ],
    },
    {
      tag: 'VISUAL PROOF',
      title: 'Compressed Photo Evidence',
      color: C.blue,
      soft: C.blueSoft,
      points: [
        'Capture live camera photos or upload directly from mobile / desktop gallery',
        'Mandatory slots for LOTO Lock & Tag photo and Work Area preparation photo',
        'Smart client-side image compression keeps uploads fast on plant Wi-Fi / 4G',
        'Stored in separate dedicated evidence records for ultra-fast dashboard loading',
        'Photos appear neatly inside Permit Details and printable PDF reports',
      ],
    },
    {
      tag: 'SIGN-OFF',
      title: 'Multi-Party Digital Signatures',
      color: C.emerald,
      soft: C.emeraldSoft,
      points: [
        'Smooth touch & mouse signature pad designed for phones, tablets, and desktops',
        'Separate verified signatures for Permit Issuer, Receiver, and Isolator',
        'Clear / Re-draw option before submission ensures clean, legible signatures',
        'Saved securely alongside permit ID, date/time, and @britindia.com issuer ID',
        'Embedded directly on official PDF printouts for full legal & EHS traceability',
      ],
    },
  ];

  pillars.forEach((pl, i) => {
    const x = 0.65 + i * 4.12;
    const w = 3.8;
    addCard(slide, x, 1.6, w, 4.95, C.white, C.border, 0.12);
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y: 1.6,
      w,
      h: 0.92,
      fill: { color: pl.color },
      line: { type: 'none' },
    });
    slide.addText(pl.tag, {
      x: x + 0.25,
      y: 1.76,
      w: w - 0.5,
      h: 0.22,
      fontFace: FONT,
      fontSize: 8.5,
      bold: true,
      color: 'DBEAFE',
      charSpacing: 1.5,
    });
    slide.addText(pl.title, {
      x: x + 0.25,
      y: 2.0,
      w: w - 0.5,
      h: 0.36,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.white,
    });

    pl.points.forEach((pt, pi) => {
      const py = 2.75 + pi * 0.72;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.22,
        y: py,
        w: w - 0.44,
        h: 0.58,
        rectRadius: 0.05,
        fill: { color: pl.soft },
        line: { type: 'none' },
      });
      slide.addText(`•  ${pt}`, {
        x: x + 0.32,
        y: py + 0.05,
        w: w - 0.64,
        h: 0.48,
        fontFace: FONT,
        fontSize: 9.2,
        color: C.textDark,
        valign: 'middle',
      });
    });
  });

  slide.addNotes('Highlight LOTO rigor, photo evidence compression, and touch-friendly digital signatures.');
}

// ---------------------------------------------------------------------------
// SLIDE 7: LIVE DASHBOARD & SHIFT APPROVALS
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Operations Control',
    'Real-Time Live Dashboard & Shift Approvals',
    'Instant plant-floor situational awareness for EHS officers, engineering leads, and shift in-charges.',
    7,
  );

  // Mock dashboard window frame
  addCard(slide, 0.65, 1.52, 12.03, 5.15, C.white, C.border, 0.12);
  // Mock dark header bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 1.52,
    w: 12.03,
    h: 0.58,
    fill: { color: C.navy },
    line: { type: 'none' },
  });
  if (hasLogo) {
    slide.addImage({
      path: LOGO_PATH,
      x: 0.88,
      y: 1.62,
      w: 1.15,
      h: 0.38,
      sizing: { type: 'contain', w: 1.15, h: 0.38 },
    });
  }
  slide.addText('Live Dashboard     New Permit     History Archive', {
    x: 2.5,
    y: 1.64,
    w: 4.8,
    h: 0.34,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: 'E2E8F0',
    valign: 'middle',
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 9.5,
    y: 1.64,
    w: 1.6,
    h: 0.34,
    rectRadius: 0.05,
    fill: { color: C.navyLight },
    line: { color: '475569', width: 0.75 },
  });
  slide.addText('●  user@britindia', {
    x: 9.55,
    y: 1.64,
    w: 1.5,
    h: 0.34,
    fontFace: FONT,
    fontSize: 8.5,
    color: '6EE7B7',
    align: 'center',
    valign: 'middle',
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 11.22,
    y: 1.64,
    w: 1.25,
    h: 0.34,
    rectRadius: 0.05,
    fill: { color: C.blue },
    line: { type: 'none' },
  });
  slide.addText('+ New Permit', {
    x: 11.22,
    y: 1.64,
    w: 1.25,
    h: 0.34,
    fontFace: FONT,
    fontSize: 8.8,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  // 4 KPI cards
  const kpis = [
    { lbl: 'Active Permits', val: '12', sub: 'Running on floor', c: C.emerald, bg: C.emeraldSoft, bd: C.emeraldBorder },
    { lbl: 'Closed Today', val: '7', sub: 'Signed off safely', c: C.textMid, bg: 'F8FAFC', bd: C.border },
    { lbl: 'Hot Work Active', val: '3', sub: 'Fire watch active', c: C.red, bg: C.redSoft, bd: C.redBorder },
    { lbl: 'Height Work Active', val: '4', sub: 'Harness verified', c: C.amber, bg: C.amberSoft, bd: C.amberBorder },
  ];
  kpis.forEach((k, i) => {
    const kx = 0.92 + i * 2.91;
    addCard(slide, kx, 2.3, 2.72, 1.08, k.bg, k.bd, 0.08);
    slide.addText(k.lbl, { x: kx + 0.18, y: 2.44, w: 1.9, h: 0.24, fontFace: FONT, fontSize: 9.5, bold: true, color: k.c });
    slide.addText(k.val, { x: kx + 0.18, y: 2.66, w: 1.5, h: 0.42, fontFace: FONT, fontSize: 22, bold: true, color: C.textDark });
    slide.addText(k.sub, { x: kx + 0.18, y: 3.06, w: 2.3, h: 0.2, fontFace: FONT, fontSize: 8.2, color: C.textMuted });
  });

  // Sample table rows
  const tblRows = [
    [
      { text: 'Permit No.', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
      { text: 'Type', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
      { text: 'Area / Machine', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
      { text: 'Shift / Approver', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
      { text: 'Approval', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
      { text: 'Status', options: { bold: true, fill: { color: 'F1F5F9' }, color: C.textDark } },
    ],
    ['BRIT/LKO/HW/4628', 'Hot Work', 'Oven Line 2 · Zone B', 'Shift A · EHS Officer', 'Approved', 'ACTIVE'],
    ['BRIT/LKO/CW/24176', 'General / Cold', 'Packing Line 4 · Conveyor', 'Shift G · EHS Officer', 'Approved', 'ACTIVE'],
    ['BRIT/LKO/HT/1182', 'Work at Height', 'Silo Roof · 4.5m Platform', 'Shift B · Line Incharge', 'Pending', 'EXPIRING'],
    ['BRIT/CS/0054', 'Confined Space', 'Syrup Tank #3 · Utility', 'Shift C · Line Incharge', 'Approved', 'CLOSED'],
  ];
  slide.addTable(tblRows, {
    x: 0.92,
    y: 3.58,
    w: 11.49,
    colW: [2.25, 1.8, 2.75, 2.25, 1.24, 1.2],
    rowH: [0.4, 0.44, 0.44, 0.44, 0.44],
    fontFace: FONT,
    fontSize: 9.2,
    color: C.textMid,
    border: { type: 'solid', pt: 0.6, color: C.border },
    align: 'left',
    valign: 'middle',
  });

  // Feature strip below table
  const dashFeatures = [
    ['Real-Time Search', 'Filter instantly by Permit No., Machine, Area, Issuer, Contractor, or Work Scope.'],
    ['Smart Status Badges', 'Automatic color-coded Active, Expiring, Expired, and Closed tracking.'],
    ['Shift-Based Approver', 'Routes approvals to EHS (Day/General) or Line Incharge (Off-Shift).'],
  ];
  dashFeatures.forEach(([h, d], i) => {
    const dx = 0.92 + i * 3.92;
    addCard(slide, dx, 5.9, 3.65, 0.6, C.blueSoft, C.blueBorder, 0.06);
    slide.addText(h, { x: dx + 0.14, y: 5.95, w: 3.35, h: 0.2, fontFace: FONT, fontSize: 9, bold: true, color: C.blue });
    slide.addText(d, { x: dx + 0.14, y: 6.14, w: 3.35, h: 0.3, fontFace: FONT, fontSize: 7.8, color: C.textMid });
  });

  slide.addNotes('Illustrative dashboard data showing the real layout and shift approval logic.');
}

// ---------------------------------------------------------------------------
// SLIDE 8: SHARING, PDF & AUDIT ARCHIVE
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Communication & Reporting',
    'Instant Sharing, Print-Ready PDF & Audit Archive',
    'Close the loop with field teams, approvers, and EHS auditors in seconds.',
    8,
  );

  const items = [
    {
      badge: 'WHATSAPP & SMS',
      title: 'Instant Approval Deep-Links',
      color: C.emerald,
      soft: C.emeraldSoft,
      bd: C.emeraldBorder,
      desc: 'After issuing a permit, share a formatted summary straight to the Receiver or Approver via WhatsApp or SMS with a direct ?approve= link.',
      points: [
        'One-tap WhatsApp & SMS message templates',
        'Deep-link opens the exact permit for review',
        'Approve or Reject with remarks on the spot',
        'Contact numbers stored separately for privacy',
      ],
    },
    {
      badge: 'OFFICIAL FORMAT',
      title: 'Print-Ready PDF Reports',
      color: C.blue,
      soft: C.blueSoft,
      bd: C.blueBorder,
      desc: 'Export complete permits matching Britannia’s official Level 3 & Level 4 EHS layouts — ready for printing, display boards, or email submission.',
      points: [
        'Includes Doc ID, Rev No. & Permit Number',
        'Full LOTO matrix, gas readings & PPE ticks',
        'Embeds Issuer, Receiver & Isolator signatures',
        'Attaches LOTO & work area evidence photos',
      ],
    },
    {
      badge: '6-MONTH RETENTION',
      title: 'History Archive & CSV Export',
      color: C.indigo,
      soft: C.indigoSoft,
      bd: C.indigoBorder,
      desc: 'Every closed and active permit is preserved in a searchable digital archive, making EHS compliance audits effortless.',
      points: [
        'Filter by date range, shift, type, or status',
        'One-click CSV export for Excel / EHS analytics',
        'Tracks closed-by name, timestamp & remarks',
        'Eliminates physical binder storage costs',
      ],
    },
  ];

  items.forEach((it, i) => {
    const x = 0.65 + i * 4.12;
    const w = 3.8;
    addCard(slide, x, 1.6, w, 4.95, C.white, it.bd, 0.12);
    slide.addShape(pptx.ShapeType.roundRect, {
      x: x + 0.25,
      y: 1.88,
      w: 1.85,
      h: 0.32,
      rectRadius: 0.05,
      fill: { color: it.color },
      line: { type: 'none' },
    });
    slide.addText(it.badge, {
      x: x + 0.25,
      y: 1.88,
      w: 1.85,
      h: 0.32,
      fontFace: FONT,
      fontSize: 8.2,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });
    slide.addText(it.title, {
      x: x + 0.25,
      y: 2.34,
      w: w - 0.5,
      h: 0.42,
      fontFace: FONT,
      fontSize: 15.5,
      bold: true,
      color: C.textDark,
    });
    slide.addText(it.desc, {
      x: x + 0.25,
      y: 2.82,
      w: w - 0.5,
      h: 0.92,
      fontFace: FONT,
      fontSize: 10,
      color: C.textMuted,
      lineSpacingMultiple: 1.25,
    });

    it.points.forEach((pt, pi) => {
      const py = 3.88 + pi * 0.6;
      addCard(slide, x + 0.22, py, w - 0.44, 0.48, it.soft, it.bd, 0.05);
      slide.addText(`✓  ${pt}`, {
        x: x + 0.34,
        y: py + 0.04,
        w: w - 0.68,
        h: 0.4,
        fontFace: FONT,
        fontSize: 9.2,
        color: C.textDark,
        valign: 'middle',
      });
    });
  });

  slide.addNotes('Covers communication flows, official PDF generation, and audit archive CSV exports.');
}

// ---------------------------------------------------------------------------
// SLIDE 9: MOBILE PWA, OFFLINE & ACCESS CONTROL
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Field Readiness',
    'Mobile-First PWA, Offline Safety & Access Rules',
    'Built to perform reliably across plant floors, utility areas, and low-network zones.',
    9,
  );

  const cards = [
    {
      title: 'One-Time @britindia.com Entry',
      color: C.navy,
      soft: 'F1F5F9',
      desc: 'Users enter their official @britindia.com email ID once on app open. The ID stays saved on the device with a Switch ID button in the top bar for shared tablets.',
      meta: 'Mandatory domain check for Issue, Open, Edit & Close',
    },
    {
      title: 'Installable Progressive Web App',
      color: C.blue,
      soft: C.blueSoft,
      desc: 'Works seamlessly on Android phones, tablets, and desktop browsers with a custom Britannia PTW app icon and compact bottom navigation bar on mobile.',
      meta: 'Zero app-store dependency · Instant updates',
    },
    {
      title: 'Offline Awareness & Draft Saving',
      color: C.amber,
      soft: C.amberSoft,
      desc: 'An automatic offline banner alerts field staff whenever connectivity drops, while local Draft Auto-Save protects half-filled permits from data loss.',
      meta: 'Resume unfinished permits anytime from dashboard',
    },
    {
      title: 'Interactive Demo Video Guide',
      color: C.emerald,
      soft: C.emeraldSoft,
      desc: 'Built-in Demo Video overview helps onboard supervisors, technicians, and new plant teams quickly without lengthy training manuals.',
      meta: 'Accessible directly from the Live Dashboard',
    },
  ];

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.65 + col * 6.18;
    const y = 1.65 + row * 2.52;
    const w = 5.85;
    const h = 2.28;

    addCard(slide, x, y, w, h, C.white, C.border, 0.12);
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y,
      w,
      h: 0.1,
      fill: { color: c.color },
      line: { type: 'none' },
    });
    slide.addText(c.title, {
      x: x + 0.3,
      y: y + 0.28,
      w: w - 0.6,
      h: 0.38,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.textDark,
    });
    slide.addText(c.desc, {
      x: x + 0.3,
      y: y + 0.72,
      w: w - 0.6,
      h: 0.82,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.textMid,
      lineSpacingMultiple: 1.3,
    });
    addCard(slide, x + 0.3, y + 1.64, w - 0.6, 0.4, c.soft, C.border, 0.05);
    slide.addText(c.meta, {
      x: x + 0.45,
      y: y + 1.64,
      w: w - 0.9,
      h: 0.4,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: c.color,
      valign: 'middle',
    });
  });

  slide.addNotes('Highlight PWA installability, offline draft safety, and one-time @britindia.com governance.');
}

// ---------------------------------------------------------------------------
// SLIDE 10: TECHNICAL ARCHITECTURE & SECURITY
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    'Platform Architecture',
    'Modern Cloud Stack & Structured Data Model',
    'Engineered for fast real-time sync, clean separation of evidence photos, and zero maintenance overhead.',
    10,
  );

  // Layer 1: Client
  addCard(slide, 0.65, 1.65, 3.45, 3.7, C.white, C.blueBorder, 0.12);
  slide.addShape(pptx.ShapeType.rect, { x: 0.65, y: 1.65, w: 3.45, h: 0.62, fill: { color: C.blue }, line: { type: 'none' } });
  slide.addText('FRONTEND PWA LAYER', { x: 0.85, y: 1.78, w: 3.05, h: 0.35, fontFace: FONT, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle' });
  [
    'React 19 + TypeScript + Vite',
    'Tailwind CSS Responsive UI',
    'Workbox Service Worker (PWA)',
    'HTML5 Canvas Signature Pad',
    'Client-Side Image Compression',
    'jsPDF & CSV Export Engine',
  ].forEach((t, i) => {
    slide.addShape(pptx.ShapeType.roundRect, { x: 0.88, y: 2.48 + i * 0.45, w: 2.99, h: 0.35, rectRadius: 0.04, fill: { color: C.blueSoft }, line: { type: 'none' } });
    slide.addText(t, { x: 0.98, y: 2.48 + i * 0.45, w: 2.79, h: 0.35, fontFace: FONT, fontSize: 9.2, color: C.textDark, valign: 'middle' });
  });

  // Arrow 1 -> 2
  slide.addShape(pptx.ShapeType.leftRightArrow, { x: 4.22, y: 3.3, w: 0.52, h: 0.38, fill: { color: C.blueMid }, line: { type: 'none' } });

  // Layer 2: Real-Time Sync / Firestore
  addCard(slide, 4.86, 1.65, 3.6, 3.7, C.white, C.emeraldBorder, 0.12);
  slide.addShape(pptx.ShapeType.rect, { x: 4.86, y: 1.65, w: 3.6, h: 0.62, fill: { color: C.emerald }, line: { type: 'none' } });
  slide.addText('REAL-TIME CLOUD DATABASE', { x: 5.0, y: 1.78, w: 3.32, h: 0.35, fontFace: FONT, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle' });
  [
    'Firebase Cloud Firestore',
    'Live onSnapshot Subscriptions',
    'Collection: /permits (Core Data)',
    'Sub-collection: /evidence (Photos/Sigs)',
    'Sub-collection: /contacts (Mobiles)',
    'Deployed Security Rules Validation',
  ].forEach((t, i) => {
    slide.addShape(pptx.ShapeType.roundRect, { x: 5.08, y: 2.48 + i * 0.45, w: 3.16, h: 0.35, rectRadius: 0.04, fill: { color: C.emeraldSoft }, line: { type: 'none' } });
    slide.addText(t, { x: 5.18, y: 2.48 + i * 0.45, w: 2.96, h: 0.35, fontFace: FONT, fontSize: 9.2, color: C.textDark, valign: 'middle' });
  });

  // Arrow 2 -> 3
  slide.addShape(pptx.ShapeType.leftRightArrow, { x: 8.58, y: 3.3, w: 0.52, h: 0.38, fill: { color: C.indigo }, line: { type: 'none' } });

  // Layer 3: Outputs & Governance
  addCard(slide, 9.22, 1.65, 3.45, 3.7, C.white, C.indigoBorder, 0.12);
  slide.addShape(pptx.ShapeType.rect, { x: 9.22, y: 1.65, w: 3.45, h: 0.62, fill: { color: C.indigo }, line: { type: 'none' } });
  slide.addText('OUTPUTS & GOVERNANCE', { x: 9.42, y: 1.78, w: 3.05, h: 0.35, fontFace: FONT, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle' });
  [
    '@britindia.com Issuer Enforcement',
    'Official Print-Ready PDF Forms',
    'Audit-Ready CSV Spreadsheets',
    'WhatsApp / SMS Deep-Link Alerts',
    'Shift-Based Approval Audit Trail',
    'Local Draft Persistence Storage',
  ].forEach((t, i) => {
    slide.addShape(pptx.ShapeType.roundRect, { x: 9.45, y: 2.48 + i * 0.45, w: 2.99, h: 0.35, rectRadius: 0.04, fill: { color: C.indigoSoft }, line: { type: 'none' } });
    slide.addText(t, { x: 9.55, y: 2.48 + i * 0.45, w: 2.79, h: 0.35, fontFace: FONT, fontSize: 9.2, color: C.textDark, valign: 'middle' });
  });

  // Bottom bar
  addCard(slide, 0.65, 5.68, 12.03, 0.98, C.white, C.border, 0.1);
  const archStats = [
    ['Fast Board Loading', 'Photos & signatures are loaded on demand from /evidence — never slowing down the live permit list.'],
    ['Privacy by Design', 'Receiver & approver mobile numbers are separated inside /contacts sub-collections.'],
    ['Reliable Deployment', 'Zero-server SPA architecture backed by managed cloud Firestore for high availability.'],
  ];
  archStats.forEach(([h, d], i) => {
    const ax = 0.92 + i * 3.95;
    slide.addText(h, { x: ax, y: 5.84, w: 3.55, h: 0.24, fontFace: FONT, fontSize: 10.5, bold: true, color: C.blue });
    slide.addText(d, { x: ax, y: 6.1, w: 3.55, h: 0.44, fontFace: FONT, fontSize: 8.8, color: C.textMid });
  });

  slide.addNotes('Technical overview explaining the PWA frontend, Firestore collections, and performance design.');
}

// ---------------------------------------------------------------------------
// SLIDE 11: IMPACT & THANK YOU
// ---------------------------------------------------------------------------
{
  const slide = pptx.addSlide();
  slide.background = { color: C.navy };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.12,
    fill: { color: C.blue },
    line: { type: 'none' },
  });

  if (hasLogo) {
    slide.addImage({
      path: LOGO_PATH,
      x: 5.36,
      y: 0.72,
      w: 2.6,
      h: 0.96,
      sizing: { type: 'contain', w: 2.6, h: 0.96 },
    });
  }

  slide.addText('Key Impact & Operational Benefits', {
    x: 0.85,
    y: 1.9,
    w: 11.63,
    h: 0.65,
    fontFace: FONT,
    fontSize: 32,
    bold: true,
    color: C.white,
    align: 'center',
  });
  slide.addText(
    'Empowering Britannia plants with safer operations, faster maintenance turnaround, and effortless EHS compliance.',
    {
      x: 1.6,
      y: 2.55,
      w: 10.13,
      h: 0.45,
      fontFace: FONT,
      fontSize: 13,
      color: 'CBD5E1',
      align: 'center',
    },
  );

  const metrics = [
    { val: '100%', title: 'Paperless Workflow', desc: 'Eliminates manual permit books, clipping boards & lost sheets.', color: '10B981' },
    { val: '4', title: 'EHS Permit Formats', desc: 'General, Height, Hot Work & Confined Space fully digitized.', color: '3B82F6' },
    { val: '3-Way', title: 'Digital Sign-Offs', desc: 'Verified Issuer, Receiver & Isolator signatures on every job.', color: 'F59E0B' },
    { val: '24/7', title: 'Live Audit Readiness', desc: 'Instant PDF, CSV exports & 6-month searchable digital archive.', color: '818CF8' },
  ];

  metrics.forEach((m, i) => {
    const x = 0.78 + i * 2.98;
    addCard(slide, x, 3.3, 2.75, 2.05, C.navyLight, '334155', 0.12);
    slide.addShape(pptx.ShapeType.rect, { x, y: 3.3, w: 2.75, h: 0.08, fill: { color: m.color }, line: { type: 'none' } });
    slide.addText(m.val, {
      x: x + 0.2,
      y: 3.58,
      w: 2.35,
      h: 0.58,
      fontFace: FONT,
      fontSize: 30,
      bold: true,
      color: C.white,
      align: 'center',
    });
    slide.addText(m.title, {
      x: x + 0.2,
      y: 4.18,
      w: 2.35,
      h: 0.34,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: 'E2E8F0',
      align: 'center',
    });
    slide.addText(m.desc, {
      x: x + 0.22,
      y: 4.54,
      w: 2.31,
      h: 0.62,
      fontFace: FONT,
      fontSize: 9.2,
      color: '94A3B8',
      align: 'center',
    });
  });

  // Closing thank you bar
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 2.95,
    y: 5.85,
    w: 7.43,
    h: 0.92,
    rectRadius: 0.12,
    fill: { color: C.blue },
    line: { type: 'none' },
  });
  slide.addText('THANK YOU', {
    x: 2.95,
    y: 5.95,
    w: 7.43,
    h: 0.38,
    fontFace: FONT,
    fontSize: 18,
    bold: true,
    color: C.white,
    align: 'center',
    charSpacing: 3,
  });
  slide.addText('Britannia — Digital Permit to Work (PTW)  ·  Safety First, Zero Compromise', {
    x: 2.95,
    y: 6.36,
    w: 7.43,
    h: 0.3,
    fontFace: FONT,
    fontSize: 10.5,
    color: 'DBEAFE',
    align: 'center',
  });

  slide.addNotes('Closing summary highlighting measurable impact and operational safety benefits.');
}

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
await pptx.writeFile({ fileName: OUTPUT_PATH });
const stats = fs.statSync(OUTPUT_PATH);
console.log(`Generated ${OUTPUT_PATH} (${Math.round(stats.size / 1024)} KB, 11 slides)`);
