import type { HeightPermitFormData } from '@/src/types/ptw';

export const HEIGHT_PERMIT_DOC_META = {
  systemTitle: 'EHS MANAGEMENT SYSTEM',
  title: 'WORK AT HEIGHT PERMIT FORMAT',
  docId: 'BRIT/LKO/EHS/LEVEL 4 F-43',
  rev: '00',
  date: '01-04-2023',
  permitPrefix: 'BRIT/LKO/CW/',
  emergencyNote: 'EMERGENCY TRIGGER WILL MAKE THE PERMIT NULL AND VOID',
  elevationNote: 'Mandatory for any job planned at an elevation of 1.8 meters or more.',
};

export interface HeightCheckItem {
  key: string;
  label: string;
  hindi: string;
}

export interface HeightHazardColumn {
  title: string;
  items: HeightCheckItem[];
}

export const HEIGHT_HAZARD_COLUMNS: HeightHazardColumn[] = [
  {
    title: 'Column 1',
    items: [
      { key: 'hz_falling_objects', label: 'Falling Objects', hindi: 'गिरती वस्तुएं' },
      { key: 'hz_overhead_lines', label: 'Overhead Electrical Lines', hindi: 'ओवरहेड विद्युत लाइनें' },
      { key: 'hz_lack_of_space', label: 'Lack of Spaces', hindi: 'जगह की कमी' },
    ],
  },
  {
    title: 'Column 2',
    items: [
      { key: 'hz_falling_persons', label: 'Falling Persons', hindi: 'व्यक्तियों का गिरना' },
      { key: 'hz_unguarded_edges', label: 'Unguarded Edges', hindi: 'बिना पहरेदार किनारे' },
      { key: 'hz_uneven_floor', label: 'Uneven floor surfaces', hindi: 'असमान फर्श की सतह' },
    ],
  },
  {
    title: 'Column 3',
    items: [
      { key: 'hz_manual_handling', label: 'Manual handling of loads', hindi: 'भार की मैनुअल हैंडलिंग' },
      { key: 'hz_unsecured_ladders', label: 'Unsecured Ladders', hindi: 'असुरक्षित सीढ़ियां' },
      { key: 'hz_fragile_roof', label: 'Fragile Roof', hindi: 'भंगुर छत' },
    ],
  },
];

export const HEIGHT_ALL_HAZARDS: HeightCheckItem[] = HEIGHT_HAZARD_COLUMNS.flatMap(
  (col) => col.items,
);

export interface HeightPpeColumn {
  title: string;
  hindi: string;
  othersField: 'ppeOthersCol1' | 'ppeOthersCol2' | 'ppeOthersCol3';
  items: { id: string; label: string; hindi: string }[];
}

export const HEIGHT_PPE_COLUMNS: HeightPpeColumn[] = [
  {
    title: 'Head & Eye Protection',
    hindi: 'सिर और आंख की सुरक्षा',
    othersField: 'ppeOthersCol1',
    items: [
      { id: 'safety_goggles', label: 'Goggles / Face Shield', hindi: 'गॉगल / फेसशील्ड' },
      { id: 'helmet', label: 'Safety Helmet', hindi: 'सुरक्षा हेलमेट' },
    ],
  },
  {
    title: 'Hand & Arm Protection',
    hindi: 'हाथ और बांह की सुरक्षा',
    othersField: 'ppeOthersCol2',
    items: [
      { id: 'heat_resistant_gloves', label: 'Heat resistant Gloves', hindi: 'गर्मी प्रतिरोधी दस्ताने' },
      { id: 'heat_resistant_sleeves', label: 'Heat Resistant Sleeves', hindi: 'हीट रेजिस्टेन्ट स्लीव' },
    ],
  },
  {
    title: 'Fall Protection',
    hindi: 'गिरने से सुरक्षा',
    othersField: 'ppeOthersCol3',
    items: [
      { id: 'full_body_harness', label: 'Full Body Harness', hindi: 'पुरे शरीर का कवच' },
      { id: 'lifeline', label: 'Life Line', hindi: 'लाइफ लाइन' },
    ],
  },
];

export const HEIGHT_LADDER_CHECKS: HeightCheckItem[] = [
  { key: 'ld_good_condition', label: 'Ladder in good condition?', hindi: 'सीढ़ी अच्छी स्थिति में है?' },
  { key: 'ld_base_footing', label: 'Base is mounted and good footing?', hindi: 'आधार स्थिर और अच्छी है?' },
  { key: 'ld_barrier_signs', label: 'Barrier at base of ladder & warning signs displayed?', hindi: 'सीढ़ी के आधार बैरियर और चेतावनी के संकेत प्रदर्शित किये गये हैं?' },
  { key: 'ld_secured_length', label: 'Secured and long enough?', hindi: 'सुरक्षित और लंबाई में सही' },
  { key: 'ld_two_rungs_overlap', label: 'If extended then 2 rungs overlap?', hindi: 'अगर बढ़ाया जाता है तो 2 पायदान ओवरलैप' },
  { key: 'ld_not_platform', label: 'Ladder is not being used as working platform?', hindi: 'सीढ़ी को काम करने वाले प्लेटफॉर्म के रूप में इस्तेमाल नहीं किया जा रहा है?' },
];

export const HEIGHT_SCAFFOLD_CHECKS: HeightCheckItem[] = [
  { key: 'sc_certified_tagged', label: 'Scaffold is certified and tagged?', hindi: 'मचान प्रमाणित और टैग किया गया है?' },
  { key: 'sc_guardrails', label: 'Hand rails and kick boards are in place?', hindi: 'हैंड रेलिंग और टो बोर्ड जगह पर हैं?' },
  { key: 'sc_barrier_signs', label: 'Barrier and warning signs are in place?', hindi: 'बाधाएं और चेतावनी संकेत मौजूद हैं?' },
  { key: 'sc_electrical_routed', label: 'All electrical fittings are safely routed?', hindi: 'सभी विद्युत फिटिंग सुरक्षित रूप से रूट की गई हैं?' },
];

export const HEIGHT_MANDATORY_INSTRUCTIONS: string[] = [
  'Only trained personnel can issue and receive this permit.',
  'This permit once completely closed should be retained for 1 year (12 months).',
  'Mandatory for any job planned at an elevation of 1.8 meters or more.',
  'Risk Assessment and Method Statement must be prepared before starting work at height.',
  'No person is allowed to work below the surface; necessary barricading must be done.',
  'Tools must be kept in a box/kit and tied to the body.',
  'Keep away from overhead lifting machineries (lift, hoists, cranes) and electrical connections.',
  'Use only tested and certified lifting machineries; use crawling boards on fragile roofs.',
  'If work involves hot work or confined space, obtain the specific PTW and controls.',
  'Entry should be made in PTW register; update LOTO details if applicable.',
  'Sufficient illumination level must be maintained for night height jobs.',
  'If work is incomplete/suspended, close this permit and issue a new permit for further work.',
];

export function createEmptyHeightPermitForm(): HeightPermitFormData {
  return {
    docId: HEIGHT_PERMIT_DOC_META.docId,
    infoToConcernedDept: 'YES',
    jobExecutionIncharge: '',
    workingPersons: ['', '', '', '', '', ''],
    energyIsolation: {
      normalSupply: 'NA',
      backupSupply: 'NA',
      electricalLockNo: '',
      processIsolated: 'NA',
      processLockNo: '',
      redDangerTags: 'NA',
      areaCleaned: 'YES',
      adjoiningHazardous: 'NO',
      sparkToolsAllowed: 'NO',
      others: '',
      isolatorName: '',
      ensuredIsolated: 'YES',
      hasIsolatorSig: false,
    },
    hazards: {
      hz_falling_objects: 'NA',
      hz_overhead_lines: 'NA',
      hz_lack_of_space: 'NA',
      hz_falling_persons: 'NA',
      hz_unguarded_edges: 'NA',
      hz_uneven_floor: 'NA',
      hz_manual_handling: 'NA',
      hz_unsecured_ladders: 'NA',
      hz_fragile_roof: 'NA',
    },
    otherHazards: '',
    ppeOthersCol1: '',
    ppeOthersCol2: '',
    ppeOthersCol3: '',
    jsa: {
      conducted: 'YES',
      trainingGiven: 'YES',
    },
    accessEquipment: {
      ladder: 'NO',
      scaffolding: 'NO',
      liftingEquipments: 'NO',
      others: '',
    },
    ladderChecks: {},
    scaffoldErectedBy: '',
    scaffoldChecks: {},
    liftingNotes: '',
    loneWorkingEnsured: 'YES',
    foodSafety: {
      ingredientsNearby: 'NO',
      areaCovered: 'NA',
      tarpaulinClean: 'NA',
      crossContamination: 'NO',
    },
    postIsolation: {
      pressedStartButton: 'NA',
      electricallyMechanicallyIsolated: 'NA',
      fieldInspectionDone: 'YES',
      understoodWorkAndRisk: 'YES',
      transitLotoRequired: 'NO',
      transitLotoLockNo: '',
      transitLotoAppliedBy: '',
      transitLotoDateTime: '',
      equipmentLotoLockNo: '',
      equipmentLotoRemovedBy: '',
      equipmentLotoDateTime: '',
      lotoRestored: 'NA',
      criticalChecksDone: undefined,
      handedOverBy: '',
      closedBy: '',
    },
    termsAcceptedIndices: [],
  };
}
