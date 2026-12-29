import type { HotPermitFormData } from '@/src/types/ptw';

export const HOT_PERMIT_DOC_META = {
  systemTitle: 'EHS MANAGEMENT SYSTEM',
  title: 'HOT WORK PERMIT',
  docId: 'BRIT/LKO/EHS/LEVEL 4 F-43',
  rev: '00',
  date: '01-04-2023',
  permitPrefix: 'BRIT/LKO/HW/',
  noFlameWarning: 'If job can be done WITHOUT a flame (YES), DO NOT PROCEED with Hot Work permit.',
  emergencyNote: 'Permit valid only after all safety checks & fire watch are confirmed.',
};

export interface HotCheckItem {
  key: string;
  label: string;
  hindi: string;
}

export const HOT_FLAME_TYPES: HotCheckItem[] = [
  { key: 'welding', label: 'Welding', hindi: 'वेल्डिंग' },
  { key: 'gas_cutting', label: 'Gas Cutting', hindi: 'गैस कटिंग' },
  { key: 'drilling', label: 'Drilling', hindi: 'ड्रिलिंग' },
  { key: 'open_flame', label: 'Open Flame', hindi: 'खुली लौ' },
  { key: 'other_flame', label: 'Any other flame-generating work', hindi: 'किसी प्रकार की लौ उत्पन्न करने वाला अन्य कार्य' },
];

export const HOT_WHILE_FLAME_PRECAUTIONS: HotCheckItem[] = [
  { key: 'wf_water_hose', label: 'A) Water hose connected and ready', hindi: 'पानी की नली जुड़ी और तैयार है' },
  { key: 'wf_extinguisher', label: 'B) CO2 or DCP extinguisher on hand', hindi: 'CO2 या DCP अग्निशामक हाथ में' },
  { key: 'wf_drains_protected', label: 'C) Drains protected', hindi: 'नालियों को संरक्षित किया' },
  { key: 'wf_cabling_protected', label: 'D) Electrical / instrument cabling & adjacent equipment protected', hindi: 'इलेक्ट्रिकल / इन्स्ट्रूमेन्ट केबलिंग और आसन्न उपकरण संरक्षित' },
  { key: 'wf_structure_protected', label: 'E) Surrounding structure or piping & drains protected', hindi: 'आसपास की संरचना या पाइपिंग और नालियों को संरक्षित किया गया' },
  { key: 'wf_isolation_required', label: 'F) Is isolation required? (If YES, fill Section C)', hindi: 'क्या अलगाव आवश्यक है? (यदि हाँ, अनुभाग C भरें)' },
];

export interface HotPpeColumn {
  title: string;
  hindi: string;
  othersField: 'ppeOthersCol1' | 'ppeOthersCol2' | 'ppeOthersCol3' | 'ppeOthersCol4' | 'ppeOthersCol5';
  items: { id: string; label: string; hindi: string }[];
}

export const HOT_PPE_COLUMNS: HotPpeColumn[] = [
  {
    title: 'Eye Protection',
    hindi: 'नेत्र सुरक्षा',
    othersField: 'ppeOthersCol1',
    items: [
      { id: 'safety_goggles', label: 'Goggles', hindi: 'चश्मे' },
      { id: 'face_shield', label: 'Face Shield', hindi: 'चेहरा शील्ड' },
    ],
  },
  {
    title: 'Hand Protection',
    hindi: 'हाथों का संरक्षण',
    othersField: 'ppeOthersCol2',
    items: [
      { id: 'heat_resistant_gloves', label: 'Heat resistant Gloves', hindi: 'गर्मी प्रतिरोधी दस्ताने' },
      { id: 'heat_resistant_sleeves', label: 'Heat resistant Sleeves', hindi: 'गर्मी प्रतिरोधी आस्तीन' },
    ],
  },
  {
    title: 'Ear Protection',
    hindi: 'कान सुरक्षा',
    othersField: 'ppeOthersCol3',
    items: [
      { id: 'ear_plug', label: 'Ear Plug', hindi: 'कान के प्लग' },
      { id: 'ear_muff', label: 'Ear Muff', hindi: 'ईयर मफ' },
    ],
  },
  {
    title: 'Breathing Protection',
    hindi: 'श्वास संरक्षण',
    othersField: 'ppeOthersCol4',
    items: [
      { id: 'dust_mask', label: 'Dust Mask', hindi: 'धूल मुखौटा' },
      { id: 'respirator', label: 'Respirator', hindi: 'श्वास यंत्र' },
    ],
  },
  {
    title: 'Other Body Part Protection',
    hindi: 'अन्य शरीर के अंग संरक्षण',
    othersField: 'ppeOthersCol5',
    items: [
      { id: 'leather_apron', label: 'Apron', hindi: 'तहबंद' },
      { id: 'safety_shoes', label: 'Rubber Boots / Safety Shoes', hindi: 'रबड़ के जूते / सुरक्षा जूते' },
      { id: 'helmet', label: 'Safety Helmet', hindi: 'सुरक्षा हेलमेट' },
    ],
  },
];

export const HOT_MANDATORY_INSTRUCTIONS: string[] = [
  'This permit once completely closed should be retained for 1 year (12 months).',
  'Permit should be renewed within the same day only; obtain specific PTW for confined space or height work.',
  'Entry should be made in the PTW register; fill LOTO details if applicable.',
  'Valid only for the day/date mentioned; fresh permit required for another date.',
  'Any deviation from permit controls attracts consequence management / disciplinary action.',
  'Supervisor must be present at all times during work; display permit at the work location.',
];

export function createEmptyHotPermitForm(): HotPermitFormData {
  return {
    docId: HOT_PERMIT_DOC_META.docId,
    infoToConcernedDept: 'YES',
    workingPersons: ['', '', '', ''],
    jobWithoutFlame: 'NO',
    flameTypes: [],
    otherFlameDetail: '',
    preFlame: {
      containsFlammable: 'NO',
      flammableMaterial: '',
      lineIsolatedBlind: 'NA',
      cleanOpenDrains: 'YES',
      cleanExhaustVents: 'YES',
      cleanSurroundingArea: 'YES',
      provisionsMade: '',
      windDirectionConsidered: 'YES',
      lelValue: '',
      uelValue: '',
      wf_water_hose: 'NA',
      wf_extinguisher: 'YES',
      wf_drains_protected: 'NA',
      wf_cabling_protected: 'NA',
      wf_structure_protected: 'NA',
      wf_isolation_required: 'NO',
    },
    energyIsolation: {
      normalSupply: 'NA',
      backupSupply: 'NA',
      lockNo: '',
      processIsolated: 'NA',
      redDangerTags: 'NA',
      adjoiningHazardous: 'NO',
      others: '',
      isolatorName: '',
      ensuredIsolated: 'YES',
      hasIsolatorSig: false,
      itemFreeOfFlammable: 'YES',
      surroundingProtected: 'YES',
      fireWatcherName: '',
    },
    ppeOthersCol1: '',
    ppeOthersCol2: '',
    ppeOthersCol3: '',
    ppeOthersCol4: '',
    ppeOthersCol5: '',
    foodSafety: {
      ingredientsNearby: 'NO',
      areaCovered: 'NA',
      tarpaulinClean: 'NA',
      crossContamination: 'NO',
    },
    postIsolation: {
      transitLotoRequired: 'NO',
      transitLotoLockNo: '',
      transitLotoAppliedBy: '',
      transitLotoDateTime: '',
      equipmentLotoLockNo: '',
      equipmentLotoRemovedBy: '',
      equipmentLotoDateTime: '',
      lotoRestored: 'NA',
      criticalChecksDone: undefined,
      handedBackBy: '',
      closedBy: '',
    },
  };
}
