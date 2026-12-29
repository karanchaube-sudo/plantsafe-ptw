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

export interface HeightInstructionItem {
  en: string;
  hi: string;
}

export const HEIGHT_MANDATORY_INSTRUCTIONS: HeightInstructionItem[] = [
  {
    en: 'Only trained personnel can issue and receive this permit.',
    hi: 'केवल प्रशिक्षित कर्मी ही परमिट जारी कर सकते हैं और परमिट प्राप्त कर सकते हैं।',
  },
  {
    en: 'This permit once completely closed should be retained for 1 year (12 months).',
    hi: 'यह परमिट पूरी तरह बंद होने के बाद 1 साल (12 महीने) तक सुरक्षित रखा जाना चाहिए।',
  },
  {
    en: 'For any job planned to be carried out at an elevation of 1.8 meters or more, obtaining this permit is mandatory.',
    hi: '1.8 मीटर या उससे अधिक की ऊंचाई पर किए जाने वाले किसी भी कार्य के लिए, यह परमिट प्राप्त करना अनिवार्य है।',
  },
  {
    en: 'Risk assessment and Method Statement is required to be prepared before starting any work at height.',
    hi: 'किसी भी काम को ऊंचाई पर शुरू करने से पहले रिस्क असेसमेंट या मेथड स्टेटमेंट तैयार करना जरूरी है।',
  },
  {
    en: 'No person to be allowed to work below the surface where work at height is being carried out and necessary barricading has to be done.',
    hi: 'किसी भी व्यक्ति को सतह के नीचे काम करने की अनुमति नहीं दी जानी चाहिए जहां ऊंचाई पर काम किया जा रहा हो और आवश्यक बैरिकेडिंग की जानी हो।',
  },
  {
    en: 'Tools to be kept in a box or kit and tied to the body.',
    hi: 'एक बॉक्स या किट में रखे जाने वाले उपकरण और शरीर से बंधे होते हैं।',
  },
  {
    en: 'Keep away from overhead lifting machineries (Lift, Hoists, Cranes, etc.) and electrical connections while working.',
    hi: 'काम करते समय ओवरहेड लिफ्टिंग मशीनरी (लिफ्ट, होइस्ट, क्रेन, आदि) और बिजली के कनेक्शन से दूर रहें।',
  },
  {
    en: 'Special precautions to be taken as per the risk assessment, while working on overhead pipelines, pressure vessels etc.',
    hi: 'ओवरहेड पाइपलाइनों, दबाव वाहिकाओं आदि पर काम करते समय जोखिम मूल्यांकन के अनुसार विशेष सावधानी बरतनी चाहिए।',
  },
  {
    en: 'Use only tested and certified lifting machineries.',
    hi: 'केवल परीक्षित और प्रमाणित उठाने वाली मशीनरी का उपयोग करें।',
  },
  {
    en: 'Use crawling boards while working on fragile roof.',
    hi: 'भंगुर छत पर काम करते समय रेंगने वाले बोर्ड का उपयोग करें।',
  },
  {
    en: 'If the job involves hot work or needed to be carried out in confined spaces then Specific PTW should be obtained and controls should be put in place accordingly.',
    hi: 'यदि कार्य में तप्त कर्म शामिल है या इसे सीमित स्थानों में करने की आवश्यकता है तो विशिष्ट पीटीडब्ल्यू प्राप्त किया जाना चाहिए और तदनुसार नियंत्रण स्थापित किया जाना चाहिए।',
  },
  {
    en: 'If LOTO is applied, LOTO detail should be updated in PTW.',
    hi: 'अगर LOTO लागू किया जाता है, तो LOTO विवरण को PTW में अपडेट किया जाना चाहिए।',
  },
  {
    en: 'Entry of PTW should be made in the PTW register.',
    hi: 'पीटीडब्ल्यू की प्रविष्टि पीटीडब्ल्यू रजिस्टर में की जानी चाहिए।',
  },
  {
    en: 'If any height job has to be carried out at night sufficient illumination level as per the factories rules should be maintained.',
    hi: 'यदि कोई ऊंचाई का काम रात में किया जाना है तो कारखानों के नियमों के अनुसार पर्याप्त रोशनी का स्तर बनाए रखा जाना चाहिए।',
  },
  {
    en: 'Work mentioned under this permit has not been completed and is suspended for further works; a new permit has to be issued.',
    hi: 'इस परमिट के तहत उल्लिखित कार्य पूरा नहीं हुआ है और आगे के कार्यों के लिए निलंबित है; नया परमिट जारी करना होगा।',
  },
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
      fieldInspectionDone: 'NA',
      understoodWorkAndRisk: undefined,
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
