import { PermitType, ShiftCode, type ApproverRole, type PermitTypeConfig } from '@/src/types/ptw';

export const PERMIT_TYPES: Record<PermitType, PermitTypeConfig> = {
  [PermitType.HEIGHT_WORK]: {
    type: PermitType.HEIGHT_WORK,
    label: 'Height Work Permit',
    shortLabel: 'Height Work',
    hazardSummary: 'Elevated platforms, ladders, scaffolding, or overhead work above 1.8m.',
    defaultDurationHours: 8,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-300',
    ppeItems: [
      { id: 'full_body_harness', label: 'Full-body safety harness', detail: 'Double lanyard inspected with valid tag' },
      { id: 'helmet_chin_strap', label: 'Safety helmet with chin strap', detail: 'Secured tightly under chin' },
      { id: 'safety_shoes', label: 'Safety shoes', detail: 'Steel-toe, anti-slip industrial sole' },
      { id: 'fall_arrestor', label: 'Fall arrestor', detail: 'Anchored above shoulder height' },
      { id: 'lifeline', label: 'Lifeline', detail: 'Load-rated vertical or horizontal line verified' },
    ],
    precautions: [
      { id: 'hw_barricade', label: 'Barricade area below', detail: 'Caution tape & warning signs placed around drop zone' },
      { id: 'hw_ladder_scaffold', label: 'Inspect ladder / scaffold', detail: 'Stable footing, green tag, and guardrails intact' },
      { id: 'hw_anchor_point', label: 'Check anchor point', detail: 'Overhead tie-off rated for fall arrest load' },
      { id: 'hw_weather_check', label: 'Safe surface & wind check', detail: 'No wet, oily, or high-wind conditions' },
      { id: 'hw_tool_lanyard', label: 'Secure hand tools', detail: 'Use tool lanyards or toe-boards to prevent falling objects' },
    ],
  },
  [PermitType.HOT_WORK]: {
    type: PermitType.HOT_WORK,
    label: 'Hot Work Permit',
    shortLabel: 'Hot Work',
    hazardSummary: 'Welding, grinding, cutting, brazing, or spark-producing maintenance.',
    defaultDurationHours: 6,
    accentBg: 'bg-red-50',
    accentText: 'text-red-800',
    accentBorder: 'border-red-300',
    ppeItems: [
      { id: 'welding_shield', label: 'Welding shield / goggles', detail: 'Shade-rated visor or arc protection' },
      { id: 'heat_resistant_gloves', label: 'Heat-resistant gloves', detail: 'Heavy leather gauntlet gloves' },
      { id: 'leather_apron', label: 'Leather apron', detail: 'Flame-retardant torso coverage' },
      { id: 'fire_extinguisher', label: 'Fire extinguisher on-site', detail: 'Pressurized ABC/CO2 unit within 3m' },
      { id: 'safety_shoes', label: 'Safety shoes', detail: 'Heat- and puncture-resistant sole' },
      { id: 'helmet', label: 'Safety helmet', detail: 'Impact-rated industrial hard hat' },
    ],
    precautions: [
      { id: 'ht_combustibles', label: 'Clear flammable materials', detail: 'Remove combustibles, oil & packaging within 11m' },
      { id: 'ht_fire_blanket', label: 'Use fire blanket / curtain', detail: 'Contain sparks and shield nearby machinery' },
      { id: 'ht_fire_watch', label: 'Assign fire watch', detail: 'Dedicated watch during work & 30 min post-work' },
      { id: 'ht_gas_check', label: 'Check hoses & cylinders', detail: 'No leaks; flashback arrestors fitted on regulators' },
      { id: 'ht_smoke_vent', label: 'Ventilation & drain cover', detail: 'Ensure smoke exhaust and cover floor openings' },
    ],
  },
  [PermitType.CONFINED_SPACE]: {
    type: PermitType.CONFINED_SPACE,
    label: 'Confined Space Permit',
    shortLabel: 'Confined Space',
    hazardSummary: 'Tanks, silos, sumps, boilers, pits, or vessels with limited entry/exit.',
    defaultDurationHours: 4,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-800',
    accentBorder: 'border-indigo-300',
    ppeItems: [
      { id: 'gas_detector', label: 'Gas detector (O2 / LEL check)', detail: 'O2 19.5–23.5%, LEL < 10%, H2S/CO safe' },
      { id: 'scba_respirator', label: 'SCBA / respirator', detail: 'Fit-checked and air cylinder verified' },
      { id: 'harness_retrieval_line', label: 'Safety harness with retrieval line', detail: 'Connected to tripod or hoist point' },
      { id: 'standby_person', label: 'Standby person assigned', detail: 'Dedicated attendant stationed at entry' },
      { id: 'blower_ventilation', label: 'Blower / ventilation', detail: 'Forced fresh air exchange running' },
      { id: 'helmet', label: 'Safety helmet', detail: 'Bump and overhead impact protection' },
    ],
    precautions: [
      { id: 'cs_isolation', label: 'Isolate & blank pipelines', detail: 'Positive isolation and LOTO on all inlet/outlet lines' },
      { id: 'cs_atmos_test', label: 'Continuous gas monitoring', detail: 'Re-check O2, LEL & toxic gas levels periodically' },
      { id: 'cs_rescue_plan', label: 'Emergency rescue readiness', detail: 'Rescue tripod, stretcher & emergency contact ready' },
      { id: 'cs_comm_system', label: 'Standby communication check', detail: 'Two-way radio or visual signal verified with attendant' },
      { id: 'cs_lighting', label: '24V flameproof lighting', detail: 'Use only low-voltage / spark-free illumination inside' },
    ],
  },
  [PermitType.GENERAL_WORK]: {
    type: PermitType.GENERAL_WORK,
    label: 'General Work Permit',
    shortLabel: 'General Work',
    hazardSummary: 'Routine mechanical, electrical inspection, cleaning, or non-sparking repair.',
    defaultDurationHours: 8,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-800',
    accentBorder: 'border-sky-300',
    ppeItems: [
      { id: 'helmet', label: 'Safety helmet', detail: 'Standard industrial head protection' },
      { id: 'safety_shoes', label: 'Safety shoes', detail: 'Steel-toe, oil-resistant sole' },
      { id: 'safety_goggles', label: 'Safety goggles', detail: 'Clear side-shield eye protection' },
      { id: 'reflective_jacket', label: 'Reflective jacket', detail: 'High-visibility vest worn fastened' },
      { id: 'hand_gloves', label: 'Hand gloves', detail: 'Cut- or grip-rated work gloves' },
    ],
    precautions: [
      { id: 'gw_loto_energy', label: 'Energy isolation (LOTO)', detail: 'Lock out power / pneumatic supply before touching equipment' },
      { id: 'gw_housekeeping', label: 'Clean & safe work area', detail: 'Clear debris, cables, and wet floor slip hazards' },
      { id: 'gw_warning_tags', label: 'Place warning signs / cones', detail: 'Alert nearby operators that maintenance is in progress' },
      { id: 'gw_spill_control', label: 'Check leaks & hot surfaces', detail: 'Verify no oil, steam, palm oil, or chemical hazards' },
      { id: 'gw_guards_check', label: 'Machine guards protocol', detail: 'Remove guards only after full stop; refit before restart' },
    ],
  },
};

export const PERMIT_TYPE_LIST: PermitTypeConfig[] = [
  PERMIT_TYPES[PermitType.HEIGHT_WORK],
  PERMIT_TYPES[PermitType.HOT_WORK],
  PERMIT_TYPES[PermitType.CONFINED_SPACE],
  PERMIT_TYPES[PermitType.GENERAL_WORK],
];

export const SHIFT_OPTIONS: { code: ShiftCode; label: string; hours: string }[] = [
  { code: ShiftCode.A, label: 'Shift A', hours: '06:00 – 14:00' },
  { code: ShiftCode.B, label: 'Shift B', hours: '14:00 – 22:00' },
  { code: ShiftCode.C, label: 'Shift C', hours: '22:00 – 06:00' },
  { code: ShiftCode.GENERAL, label: 'General', hours: '09:00 – 17:00' },
];

export function formatShiftLabel(shift: ShiftCode): string {
  if (shift === ShiftCode.GENERAL) return 'General Shift';
  return `Shift ${shift}`;
}

export function getApproverRoleForShift(shift: ShiftCode): ApproverRole {
  return shift === ShiftCode.C ? 'Line Incharge' : 'EHS';
}

export interface PlantZone {
  department: string;
  subAreas: string[];
}

export const PLANT_ZONES: PlantZone[] = [
  {
    department: 'Biscuit Lines',
    subAreas: ['Line 1', 'Line 2', 'Line 3', 'Line 4'],
  },
  {
    department: 'Mixing Area',
    subAreas: ['Mixing Zone / Dough Mixers'],
  },
  {
    department: 'Premixing Area',
    subAreas: ['Premix Unit / Sugar & Ingredients Prep'],
  },
  {
    department: 'Oven Area',
    subAreas: ['Baking Ovens (Line 1–4)'],
  },
  {
    department: 'Utility Area',
    subAreas: ['Air Compressors', 'DG Set (Diesel Generator)', 'General Utility'],
  },
  {
    department: 'Palm Oil Area',
    subAreas: ['Palm Oil Tank Farm / Pumping Station'],
  },
  {
    department: 'Silo Area',
    subAreas: ['Flour/Grain Silos'],
  },
];

export const PLANT_AREAS: string[] = PLANT_ZONES.map((zone) => zone.department);

export function formatPlantLocation(department: string, subArea: string): string {
  const dept = department.trim();
  const sub = subArea.trim();
  if (!sub) return dept;
  return `${dept} — ${sub}`;
}

export function parsePlantLocation(locationArea: string): { department: string; subArea: string } {
  const parts = locationArea.split('—').map((s) => s.trim());
  if (parts.length >= 2) {
    return { department: parts[0], subArea: parts.slice(1).join(' — ') };
  }
  return { department: locationArea.trim(), subArea: '' };
}

export const CONTRACTORS: string[] = [
  'Kananiya Corporation',
  'Vaishali Canteen',
  'Globe India',
  'BNC',
];

export const ISSUING_DEPARTMENTS: string[] = [
  'Quality',
  'Maintenance',
  'Production',
  'EHS',
  'HR',
  'Finance',
];

export const DEPARTMENT_ISSUERS: Record<string, string[]> = {
  Maintenance: [
    'Parveen Kumar',
    'Karan Chaube',
    'Rohan Singh',
    'Sabyasachi Banerjee',
    'Joydeb Guha',
    'Vivek Kumar',
    'Arun Singh',
    'Ankush Thakur',
    'Abhishek Pandey',
    'Md Nabi Jaan',
  ],
  Production: [
    'Pawan Kumar',
    'Narayan Jha',
    'Arvind Kumar Sharma',
    'Nitin Sharma',
    'Ravi Singh',
    'Naveen Kalyan',
    'Rakesh Halder',
    'Krishna Sharma',
    'Navneet Kumar',
    'Om Prakash Swami',
    'Ashish Ranjan',
    'Atkiya Beg',
    'Pooja Sharma',
  ],
  Finance: [
    'Vinay Kumar',
    'Vinay Tripathi',
    'Padam Chandra Jain',
    'Nikhilesh Prakash',
    'Manish Pal',
    'Sachin Rawat',
    'Sudhakar Singh',
    'Subhash Singh',
    'Prabhakar Singh',
    'Aman Kumar',
    'Vishakha Gupta',
  ],
  Quality: [
    'Lakshmi Singh',
    'Shalu Priya',
    'Radhika Thapliyal',
    'Aayushi Awasthi',
    'Sejal Kapoor',
    'Zainab Sultan',
    'Alok Kumar Gupta',
    'Suruchi Kumari',
  ],
  HR: [
    'Nidhi Srivastava',
    'Sanjay Rawat',
    'Ajay Deewakar',
    'Arnav Singh',
    'Shikha Garg',
    'Kumkum Agarwal',
    'Shaista Khatoon',
  ],
  EHS: [
    'Anil',
    'Mohit',
  ],
};

export const COMMON_ISSUERS: string[] = Array.from(
  new Set(Object.values(DEPARTMENT_ISSUERS).flat()),
);

// Blueprint validation constants (mirrors firebase-blueprint.json & firestore.rules)
export const FIELD_LIMITS = {
  permitNumberMax: 32,
  locationAreaMin: 2,
  locationAreaMax: 120,
  machineNumberMin: 1,
  machineNumberMax: 80,
  workDescriptionMin: 5,
  workDescriptionMax: 600,
  personNameMin: 2,
  personNameMax: 100,
  closingRemarksMax: 500,
  evidenceMaxBytes: 350000,
};

export const SAMPLE_IMAGES = {
  loto: '/src/assets/images/loto_valve_lockout_1798378506846.jpg',
  weldingArea: '/src/assets/images/factory_welding_area_1798378506091.jpg',
  boilerHeight: '/src/assets/images/boiler_platform_height_1798378507238.jpg',
};

export const ALL_PPE_LOOKUP: Record<string, { label: string; detail: string }> = PERMIT_TYPE_LIST.reduce(
  (acc, cfg) => {
    for (const item of cfg.ppeItems) {
      if (!acc[item.id]) {
        acc[item.id] = { label: item.label, detail: item.detail };
      }
    }
    return acc;
  },
  {} as Record<string, { label: string; detail: string }>,
);

export const ALL_PRECAUTION_LOOKUP: Record<string, { label: string; detail: string }> = PERMIT_TYPE_LIST.reduce(
  (acc, cfg) => {
    for (const item of cfg.precautions) {
      if (!acc[item.id]) {
        acc[item.id] = { label: item.label, detail: item.detail };
      }
    }
    return acc;
  },
  {} as Record<string, { label: string; detail: string }>,
);

export function getCurrentShift(date: Date = new Date()): ShiftCode {
  const hour = date.getHours();
  if (hour >= 6 && hour < 14) return ShiftCode.A;
  if (hour >= 14 && hour < 22) return ShiftCode.B;
  return ShiftCode.C;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatPermitNumber(year: number, seq: number): string {
  return `PTW-${year}-${String(seq).padStart(3, '0')}`;
}
