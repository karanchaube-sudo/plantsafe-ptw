import { PermitType, ShiftCode, type ApproverRole, type PermitTypeConfig } from '@/src/types/ptw';

export const PERMIT_TYPES: Record<PermitType, PermitTypeConfig> = {
  [PermitType.HEIGHT_WORK]: {
    type: PermitType.HEIGHT_WORK,
    label: 'Work at Height Permit',
    shortLabel: 'Height Work',
    hazardSummary: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Elevated work at 1.8m or above (ladders, scaffolds, roofs).',
    defaultDurationHours: 8,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-300',
    ppeItems: [
      { id: 'safety_goggles', label: 'Goggles / Face Shield', detail: 'Head & Eye · गॉगल / फेसशील्ड' },
      { id: 'helmet', label: 'Safety Helmet', detail: 'Head & Eye · सुरक्षा हेलमेट' },
      { id: 'heat_resistant_gloves', label: 'Heat resistant Gloves', detail: 'Hand Protection · गर्मी प्रतिरोधी दस्ताने' },
      { id: 'heat_resistant_sleeves', label: 'Heat Resistant Sleeves', detail: 'Arm Protection · हीट रेजिस्टेन्ट स्लीव' },
      { id: 'full_body_harness', label: 'Full Body Harness', detail: 'Fall Protection · पुरे शरीर का कवच' },
      { id: 'lifeline', label: 'Life Line', detail: 'Fall Protection · लाइफ लाइन' },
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
    hazardSummary: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Welding, gas cutting, drilling, open flame, or spark work.',
    defaultDurationHours: 6,
    accentBg: 'bg-red-50',
    accentText: 'text-red-800',
    accentBorder: 'border-red-300',
    ppeItems: [
      { id: 'safety_goggles', label: 'Goggles', detail: 'Eye Protection · चश्मे' },
      { id: 'face_shield', label: 'Face Shield', detail: 'Eye Protection · चेहरा शील्ड' },
      { id: 'heat_resistant_gloves', label: 'Heat resistant Gloves', detail: 'Hand Protection · गर्मी प्रतिरोधी दस्ताने' },
      { id: 'heat_resistant_sleeves', label: 'Heat resistant Sleeves', detail: 'Hand Protection · गर्मी प्रतिरोधी आस्तीन' },
      { id: 'ear_plug', label: 'Ear Plug', detail: 'Ear Protection · कान के प्लग' },
      { id: 'ear_muff', label: 'Ear Muff', detail: 'Ear Protection · ईयर मफ' },
      { id: 'dust_mask', label: 'Dust Mask', detail: 'Breathing Protection · धूल मुखौटा' },
      { id: 'respirator', label: 'Respirator', detail: 'Breathing Protection · श्वास यंत्र' },
      { id: 'leather_apron', label: 'Apron', detail: 'Other Body Part · तहबंद' },
      { id: 'safety_shoes', label: 'Rubber Boots / Safety Shoes', detail: 'Other Body Part · रबड़ के जूते / सुरक्षा जूते' },
      { id: 'helmet', label: 'Safety Helmet', detail: 'Other Body Part · सुरक्षा हेलमेट' },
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
    label: 'Confined Space Entry Permit',
    shortLabel: 'Confined Space',
    hazardSummary: 'BRIT/EHS/LEVEL III / OCP-33 · Tanks, silos, sumps, boilers, pits, or vessels with limited entry/exit.',
    defaultDurationHours: 4,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-800',
    accentBorder: 'border-indigo-300',
    ppeItems: [
      { id: 'harness_retrieval_line', label: 'Safety Harness and Lifeline (Mandatory)', detail: 'Confined Space · सेफ्टी हार्नेस और लाइफलाइन' },
      { id: 'lifting_device', label: 'Lifting Device (where applicable)', detail: 'Confined Space · लिफ्टिंग डिवाइस' },
      { id: 'ventilation_natural', label: 'Confined Space Ventilation — Natural', detail: 'Confined Space · प्राकृतिक वेंटिलेशन' },
      { id: 'standby_person', label: 'Observer / Hole Watcher', detail: 'Confined Space · ऑब्जर्वर / होल वॉचर' },
      { id: 'cs_scaffolding', label: 'Scaffolding', detail: 'Confined Space · मचान (स्कैफोल्डिंग)' },
      { id: 'blower_ventilation', label: 'Forced Ventilation', detail: 'Confined Space · फोर्स्ड वेंटिलेशन' },
      { id: 'scba_respirator', label: 'SCBA (Breathing Apparatus)', detail: 'Breathing Protection · एससीबीए' },
      { id: 'hookah_airline', label: 'Hookah / Air-line Respirator', detail: 'Breathing Protection · हुक्का / एयर-लाइन' },
      { id: 'canister_mask', label: 'Canister', detail: 'Breathing Protection · कैनिस्टर मास्क' },
      { id: 'cartridge_mask', label: 'Cartridge', detail: 'Breathing Protection · कार्ट्रिज मास्क' },
      { id: 'dust_mask', label: 'Dust Mask', detail: 'Breathing Protection · धूल मास्क' },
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
    label: 'General / Cold Work Permit',
    shortLabel: 'General Work',
    hazardSummary: 'BRIT/LKO/EHS/LEVEL 4 F-43 · Routine maintenance, line breaking, excavation, or material movement.',
    defaultDurationHours: 8,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-800',
    accentBorder: 'border-sky-300',
    ppeItems: [
      { id: 'safety_shoes', label: 'Safety Footwear', detail: 'Mandatory · सुरक्षा जूते' },
      { id: 'hand_gloves', label: 'Hand Gloves', detail: 'Mandatory · हाथ के दस्ताने' },
      { id: 'safety_goggles', label: 'Goggles', detail: 'Eye Protection · चश्मे' },
      { id: 'face_shield', label: 'Face Shield', detail: 'Eye Protection · चेहरा शील्ड' },
      { id: 'pvc_gloves', label: 'PVC Gloves', detail: 'Hand Protection · पीवीसी दस्ताने' },
      { id: 'material_handling_gloves', label: 'Material Handling Gloves', detail: 'Hand Protection · सामग्री हैंडलिंग दस्ताने' },
      { id: 'helmet', label: 'Safety Helmet', detail: 'Head / Ear · सुरक्षा हेलमेट' },
      { id: 'ear_muff', label: 'Ear Muff', detail: 'Ear Protection · ईयर मफ' },
      { id: 'dust_mask', label: 'Dust Mask', detail: 'Breathing Protection · मास्क' },
      { id: 'respirator', label: 'Respirator', detail: 'Breathing Protection · श्वास यंत्र' },
      { id: 'safety_harness', label: 'Safety Harness', detail: 'Body - Other · सुरक्षा बेल्ट' },
      { id: 'rubber_gum_boots', label: 'Rubber Gum Boots', detail: 'Body - Other · रबड़ के जूते' },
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

export const BREAKDOWN_TYPES: string[] = [
  'Electrical',
  'Mechanical',
  'Hydraulic',
  'Pneumatic',
  'Instrumentation & Control',
  'Process / Thermal / Utility',
  'Civil / Structural',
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
