import type { ConfinedPermitFormData } from '@/src/types/ptw';

export const CONFINED_PERMIT_DOC_META = {
  systemTitle: 'CORPORATE EHS MANAGEMENT SYSTEM',
  title: 'CONFINED SPACE ENTRY PERMIT FORMAT',
  level: 'Level III (Operational Control Procedure)',
  docId: 'BRIT/EHS/LEVEL III / OCP-33',
  rev: '01',
  date: '01.10.2018',
  notice:
    'PERMIT MUST NOT BE RECEIVED BY CONTRACT EMPLOYEES. IF THE EMERGENCY ALARM SOUNDS, IMMEDIATELY LEAVE VESSEL / CONFINED SPACE.',
  ppeNotice:
    'Minimum PPE required: Hard hat, safety glasses, safety footwear, adequate safety clothing. Confined Space Rescue Plan must be prepared & attached.',
};

export interface ConfinedCheckItem {
  key: string;
  label: string;
  hindi?: string;
}

export const CONFINED_ELECTRICAL_ITEMS: ConfinedCheckItem[] = [
  { key: 'elecNormalSupply', label: 'Normal Supply' },
  { key: 'elecBackupSupply', label: 'Backup Supply' },
  { key: 'elecFusesPulled', label: 'Fuses Pulled' },
];

export const CONFINED_MECHANICAL_ITEMS: ConfinedCheckItem[] = [
  { key: 'mechBeltsRemoved', label: 'Belts Removed' },
  { key: 'mechCouplingDisengaged', label: 'Coupling disengaged / lock for movement' },
  { key: 'mechOther', label: 'Other mechanical isolation' },
];

export const CONFINED_IMMOBILIZED_ITEMS: ConfinedCheckItem[] = [
  { key: 'immobRotatingPart', label: 'Rotating part' },
  { key: 'immobPotentialRoll', label: 'Potential to roll / falling object' },
  { key: 'immobOther', label: 'Other immobilization' },
];

export const CONFINED_PROCESS_ITEMS: ConfinedCheckItem[] = [
  { key: 'procLineBlind', label: 'Line Blind' },
  { key: 'procBrokenSpread', label: 'Broken / Spread' },
  { key: 'procDoubleBlockBleed', label: 'Double Block / Bleed' },
  { key: 'procOrificeStipulated', label: 'Orifice Stipulated' },
  { key: 'procLotoLocksTags', label: 'LOTO Locks and Tags in place and use' },
];

export interface ConfinedPpeColumn {
  title: string;
  hindi: string;
  items: { id: string; label: string; hindi: string }[];
}

export const CONFINED_PPE_COLUMNS: ConfinedPpeColumn[] = [
  {
    title: 'Confined Space Safety Gear',
    hindi: 'सीमित स्थान सुरक्षा उपकरण',
    items: [
      {
        id: 'harness_retrieval_line',
        label: 'Safety Harness and Lifeline (Mandatory)',
        hindi: 'सेफ्टी हार्नेस और लाइफलाइन (अनिवार्य)',
      },
      {
        id: 'lifting_device',
        label: 'Lifting Device (where applicable)',
        hindi: 'लिफ्टिंग डिवाइस (जहाँ लागू हो)',
      },
      {
        id: 'ventilation_natural',
        label: 'Confined Space Ventilation — Natural',
        hindi: 'प्राकृतिक वेंटिलेशन',
      },
      {
        id: 'standby_person',
        label: 'Observer / Hole Watcher',
        hindi: 'ऑब्जर्वर / होल वॉचर',
      },
      {
        id: 'cs_scaffolding',
        label: 'Scaffolding',
        hindi: 'मचान (स्कैफोल्डिंग)',
      },
      {
        id: 'blower_ventilation',
        label: 'Forced Ventilation',
        hindi: 'जबरन / फोर्स्ड वेंटिलेशन',
      },
    ],
  },
  {
    title: 'Breathing Protection',
    hindi: 'श्वास संरक्षण',
    items: [
      {
        id: 'scba_respirator',
        label: 'SCBA (Breathing Apparatus)',
        hindi: 'एससीबीए (श्वास यंत्र)',
      },
      {
        id: 'hookah_airline',
        label: 'Hookah / Air-line Respirator',
        hindi: 'हुक्का / एयर-लाइन श्वास यंत्र',
      },
      {
        id: 'canister_mask',
        label: 'Canister',
        hindi: 'कैनिस्टर मास्क',
      },
      {
        id: 'cartridge_mask',
        label: 'Cartridge',
        hindi: 'कार्ट्रिज मास्क',
      },
      {
        id: 'dust_mask',
        label: 'Dust Mask',
        hindi: 'धूल मास्क',
      },
    ],
  },
];

export const CONFINED_GENERAL_INSTRUCTIONS: string[] = [
  'This permit once completely closed should be retained for 1 year (12 months).',
  'Permit should be renewed within the same day only.',
  'For any job planned in a confined space, obtaining this permit is mandatory.',
  'Work location should be part of the site confined space list (black letters with yellow background).',
  'Confined space rescue plan must be prepared before work and trained to all team members including the manhole watch.',
  'If work involves height or hot work, obtain the specific PTW and apply required controls.',
  'Fill separate checklist before using welding machine, gas cutting set, or grinding machine.',
  'Maintain sufficient illumination level if work is carried out at night.',
  'If LOTO is applicable, attach LOTO Checklist; LOTO register entry is mandatory.',
  'Valid only for the day mentioned; obtain a new PTW after that.',
  'Any deviation from permit controls attracts consequence management / disciplinary action.',
  'Supervisor must be present at all times during confined space work.',
  'Permit must be displayed / made available at the place of work.',
  'Follow authorization matrix for Permit Issue / Authorization / Receipt / Closure / Renewal.',
];

export function createEmptyConfinedPermitForm(): ConfinedPermitFormData {
  return {
    docId: CONFINED_PERMIT_DOC_META.docId,
    plantOperating: 'NO',
    confinedSpaceDesc: '',
    isolation: {
      elecNormalSupply: 'NA',
      elecBackupSupply: 'NA',
      elecFusesPulled: 'NA',
      elecLockTagNo: '',
      mechBeltsRemoved: 'NA',
      mechCouplingDisengaged: 'NA',
      mechOther: 'NA',
      mechOtherDetail: '',
      mechLockTagNo: '',
      immobRotatingPart: 'NA',
      immobPotentialRoll: 'NA',
      immobOther: 'NA',
      procLineBlind: 'NA',
      procBlindsCount: '',
      procBrokenSpread: 'NA',
      procDoubleBlockBleed: 'NA',
      procOrificeStipulated: 'NA',
      procLotoLocksTags: 'NA',
      procLotoDetails: '',
      isolatorName: '',
      hasIsolatorSig: false,
    },
    checks: {
      washedPurgedFreeOfToxic: 'YES',
      residualMaterialsRemoved: 'YES',
      lowVoltageLighting24V: 'NA',
      manholeWatchAssigned: 'YES',
      manholeWatchName: '',
      surroundingConditionsSafe: 'YES',
    },
    gasTest: {
      combustiblesLel: '',
      combustiblesSafe: 'NA',
      toxicLevel: '',
      toxicSafe: 'NA',
      oxygenPct: '',
      oxygenSafe: 'NA',
    },
    rescuePlanAttached: 'YES',
    rescuePlanUnderstood: 'YES',
    availableFrom: '',
    availableUpTo: '',
    workingPersons: ['', '', '', ''],
    holeWatcherName: '',
    entryExitLog: [],
    handBack: {
      handedOverBy: '',
      cancelledBy: '',
    },
  };
}
