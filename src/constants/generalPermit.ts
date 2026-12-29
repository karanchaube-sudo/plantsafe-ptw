import type { GeneralPermitFormData } from '@/src/types/ptw';

export const GENERAL_PERMIT_DOC_META = {
  title: 'GENERAL / COLD WORK PERMIT FORMAT',
  systemTitle: 'EHS MANAGEMENT SYSTEM',
  docId: 'BRIT/LKO/EHS/LEVEL 4 F-43',
  rev: '00',
  date: '01-04-2023',
  permitPrefix: 'BRIT/LKO/CW/',
  emergencyNote: 'EMERGENCY TRIGGER WILL MAKE THE PERMIT NULL AND VOID',
  methodStatementNote:
    'A Method Statement is mandatory if any of the above operations take place and should be attached to this permit.',
};

export interface GeneralCheckItem {
  key: string;
  label: string;
  hindi?: string;
}

export const GENERAL_LINE_BREAKING_ITEMS: GeneralCheckItem[] = [
  { key: 'lb_purging', label: 'Ensure purging / draining is done', hindi: 'लाइन की पजिंग / ड्रेनिंग सुनिश्चित करें।' },
  { key: 'lb_shower', label: 'Verify operability of closest safety shower and eye wash station', hindi: 'निकटतम सुरक्षा शावर और आई वॉश स्टेशन के संचालन की जांच करें।' },
  { key: 'lb_pipeline_iso', label: 'Pipeline isolated for gas / acid / pneumatic lines (water: valve lock & tag)', hindi: 'पाइप लाइन गैस / एसिड / वायवीय लाइनों के लिए अलग है।' },
  { key: 'lb_control_valves', label: 'Ensure control valves are closed', hindi: 'सुनिश्चित करें कि नियंत्रण वाल्व बंद हैं।' },
  { key: 'lb_drainage', label: 'Ensure proper drainage provided for disposal of contents', hindi: 'सामग्री के निपटान के लिए उचित निकासी सुनिश्चित करें।' },
  { key: 'lb_depressurized', label: 'Ensure the line is depressurized', hindi: 'सुनिश्चित करें कि लाइन में प्रेशर नहीं है।' },
  { key: 'lb_barricading', label: 'Ensure proper barricading is provided around work area', hindi: 'कार्य क्षेत्र के चारों ओर उचित बैरिकेडिंग सुनिश्चित करें।' },
];

export const GENERAL_EXCAVATION_ITEMS: GeneralCheckItem[] = [
  { key: 'ex_oxygen', label: 'For deep excavation of tunnel type, oxygen check is done', hindi: 'टनल टाइप की गहरी खुदाई के लिए ऑक्सीजन जांच की जाती है।' },
  { key: 'ex_access', label: 'Ensure proper access / egress provided', hindi: 'उचित पहुंच / निकास सुनिश्चित करें।' },
  { key: 'ex_utilities', label: 'Underground utilities (cables, fire water) / overhead lines located & protected', hindi: 'भूमिगत एवं ओवरहेड लाइनों को चिन्हित और संरक्षित किया गया है।' },
  { key: 'ex_barricading', label: 'Ensure proper barricading around the area is provided', hindi: 'कार्यक्षेत्र के चारों ओर उचित बैरिकेडिंग सुनिश्चित करें।' },
  { key: 'ex_confined', label: 'Trench deeper than 1.2 mtr considered under confined space', hindi: '1.2 मीटर से अधिक गहरी खाई सीमित स्थान के अंतर्गत मानी जाती है।' },
  { key: 'ex_soil_test', label: 'Ensure soil quality is tested and records maintained', hindi: 'मिट्टी की गुणवत्ता का परीक्षण किया गया है और रिकॉर्ड रखा गया है।' },
  { key: 'ex_shoring', label: 'Ensure provisions for shielding, shoring, sloping', hindi: 'शील्डिंग, शोरिंग, स्लोपिंग के प्रावधान सुनिश्चित करें।' },
];

export const GENERAL_MATERIAL_MOVEMENT_ITEMS: GeneralCheckItem[] = [
  { key: 'mm_stack_height', label: 'Ensure stack height is fixed at 1.2 meter', hindi: 'स्टैक की ऊंचाई 1.2 मीटर पर तय की गई है।' },
  { key: 'mm_path_clear', label: 'Ensure path of movement is free of obstacles', hindi: 'पहुंच का मार्ग बाधाओं से मुक्त है।' },
  { key: 'mm_weight_limit', label: 'Weight: wheat/sugar/chemicals < 1 ton; packing material < 2 tons', hindi: 'गेहूं/चीनी/रसायन < 1 टन, पैकिंग सामग्री < 2 टन।' },
  { key: 'mm_mech_aids', label: 'Forklifts or mechanical aids used for transport of materials', hindi: 'सामग्री के परिवहन के लिए फोर्कलिफ्ट या यांत्रिक उपकरण।' },
  { key: 'mm_walking_speed', label: 'Ensure material movement takes place at walking speed', hindi: 'सामान स्थानांतरण चलने की गति से हो रहा है।' },
  { key: 'mm_floor_dry', label: 'Ensure the floor is not slippery', hindi: 'फर्श फिसलन भरा न हो।' },
  { key: 'mm_lighting', label: 'Ensure adequate lighting is provided', hindi: 'पर्याप्त प्रकाश व्यवस्था प्रदान की गई है।' },
  { key: 'mm_no_overload', label: 'No overloading while cranes / hydra / cherry pickers used', hindi: 'क्रेन/हाइड्रा/चेरी पिकर में ओवरलोडिंग न हो।' },
];

export const GENERAL_PPE_MANDATORY_IDS = ['safety_shoes', 'hand_gloves'] as const;

export interface GeneralPpeCategory {
  title: string;
  hindi: string;
  items: { id: string; label: string; hindi: string }[];
}

export const GENERAL_PPE_CATEGORIES: GeneralPpeCategory[] = [
  {
    title: 'Eye Protection',
    hindi: 'आंख की सुरक्षा',
    items: [
      { id: 'safety_goggles', label: 'Goggles', hindi: 'चश्मे' },
      { id: 'face_shield', label: 'Face Shield', hindi: 'चेहरा शील्ड' },
    ],
  },
  {
    title: 'Hand Protection',
    hindi: 'हाथ की सुरक्षा',
    items: [
      { id: 'pvc_gloves', label: 'PVC Gloves', hindi: 'पीवीसी दस्ताने' },
      { id: 'material_handling_gloves', label: 'Material Handling Gloves', hindi: 'सामग्री हैंडलिंग दस्ताने' },
    ],
  },
  {
    title: 'Head / Ear Protection',
    hindi: 'सिर / कान की सुरक्षा',
    items: [
      { id: 'helmet', label: 'Safety Helmet', hindi: 'सुरक्षा हेलमेट' },
      { id: 'ear_muff', label: 'Ear Muff', hindi: 'ईयर मफ' },
    ],
  },
  {
    title: 'Breathing Protection',
    hindi: 'श्वास की सुरक्षा',
    items: [
      { id: 'dust_mask', label: 'Dust Mask', hindi: 'मास्क' },
      { id: 'respirator', label: 'Respirator', hindi: 'श्वास यंत्र' },
    ],
  },
  {
    title: 'Body — Other',
    hindi: 'शरीर — अन्य',
    items: [
      { id: 'safety_harness', label: 'Safety Harness', hindi: 'सुरक्षा बेल्ट' },
      { id: 'rubber_gum_boots', label: 'Rubber Gum Boots', hindi: 'रबड़ के जूते' },
    ],
  },
];

export const GENERAL_RETENTION_RULES: string[] = [
  'This permit once completely closed should be retained for 1 year (12 months).',
  'Permit should be renewed and closed within the same day only.',
  'If work involves confined space or height, obtain the specific PTW.',
  'Entry should be made in PTW register; fill LOTO details if applicable.',
  'Valid only for the day/date mentioned; fresh permit needed for next day.',
  'Supervisor must be present at all times when General work is carried out.',
];

export function createEmptyGeneralPermitForm(): GeneralPermitFormData {
  return {
    docId: GENERAL_PERMIT_DOC_META.docId,
    infoToConcernedDept: 'YES',
    workingPersons: ['', '', '', ''],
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
    lineBreaking: {},
    excavation: {},
    materialMovement: {},
    foodSafety: {
      ingredientsNearby: 'NO',
      areaCovered: 'NA',
      tarpaulinClean: 'NA',
      crossContamination: 'NO',
    },
    postIsolation: {
      pressedStartButton: 'NA',
      fieldInspectionDone: 'NA',
      readPermitFirstAid: undefined,
      transitLotoRequired: 'NO',
      transitLotoLockNo: '',
      transitLotoAppliedBy: '',
      equipmentLotoLockNo: '',
      lotoRestored: undefined,
      criticalChecksDone: undefined,
    },
  };
}
