export type Lang = 'en' | 'hi';

export const UI_TEXT = {
  en: {
    brandTitle: 'Moms for Math',
    anInitiativeBy: 'An initiative by',
    aavishkaar: 'Aavishkaar',
    navLibrary: 'Library',
    navNumeracy: 'Numeracy',
    navShapes: 'Shapes',
    navAdmin: 'Admin',
    addGame: 'Add Game',
    heroTitle: 'Khel Pitara',
    heroSubtitle:
      'Explore hands-on mathematics games using everyday materials at home or in the classroom. Search by activity name, grade level, math topic, or learning outcome.',
    searchPlaceholder: 'Search games, topics (Numeracy, Shapes), or learning outcomes...',
    clearSearch: 'Clear search',
    filters: 'Filters',
    browseByTopic: 'Browse by Mathematics Topic',
    allTopics: 'All Topics',
    browseByGrade: 'Browse by Grade',
    allGrades: 'All Grades',
    gradeUnassigned: 'Grade unassigned',
    browseByOutcome: 'Browse by Learning Outcome',
    allOutcomes: 'All Learning Outcomes',
    showingOf: (shown: number, total: number) => `Showing ${shown} of ${total} games`,
    clearAllFilters: 'Clear all filters',
    recentlyAdded: 'Recently Added Games',
    recentlyAddedSub: 'Latest activities added or updated in the Moms for Math library',
    matchingGames: 'Matching Games',
    exploreAllGames: 'Explore All Games',
    activitiesAvailable: (count: number) =>
      `${count} ${count === 1 ? 'activity' : 'activities'} available`,
    noGamesMatch: 'No games match your current search or filters',
    noGamesMatchSub:
      'Try clearing one of your selected filters or searching with a broader keyword like numbers, shapes, or addition.',
    resetFilters: 'Reset Search & Filters',
    viewDetails: 'View game details',
    backToLibrary: 'Back to Library',
    editGame: 'Edit Game',
    watchOnYouTube: 'Watch on YouTube',
    watchOnInstagram: 'Watch on Instagram',
    youtubeVideo: 'YouTube',
    instagramVideo: 'Instagram',
    videoPending: 'Video pending',
    noVideoMessage:
      'No Instagram or YouTube video link has been added for this curriculum concept yet.',
    learningOutcome: 'Learning Outcome',
    gameInstructions: 'Game Instructions',
    instructionsPending:
      'Written instructions have not been added yet. Watch the activity video above to see how it is played.',
    materialsRequired: 'Materials Required',
    materialsPending:
      'Materials list not specified yet. Most Moms for Math games use everyday household objects.',
    additionalNotes: 'Additional Notes',
    openMaterialsLink: 'Open materials resource',
    openHowToPlayLink: 'Open how-to-play resource',
    linkNumber: (label: string, n: number) => `${label} ${n}`,
    compendiumPage: (p: number) => `Compendium Page ${p}`,
    footerNote: 'Moms for Math by Aavishkaar · Educational Mathematics Games Compendium',
    developedBy: 'Developed by Aavishkaar',
    adminTitle: 'Admin Dashboard',
    adminSubtitle:
      'Add or update math games, review imported spreadsheet data, and upload official logos.',
    addNewGame: 'Add New Game',
    gamesLibraryTab: (count: number) => `Khel Pitara (${count})`,
    importAuditTab: 'Import Audit',
    brandLogosTab: 'Brand Logos',
    filterAdminPlaceholder: 'Filter games by name, learning outcome, topic, or grade...',
    filterAll: 'All',
    filterNeedsName: 'Needs Name',
    filterNeedsGrade: 'Needs Grade',
    filterNoVideo: 'No Video Link',
    edit: 'Edit',
    deleteGameTitle: 'Delete this game?',
    deleteGameConfirm: 'This will permanently remove this activity from the Moms for Math Khel Pitara.',
    cancel: 'Cancel',
    deleteAction: 'Delete Game',
    deleting: 'Deleting...',
  },
  hi: {
    brandTitle: 'मॉम्स फॉर मैथ',
    anInitiativeBy: 'पहल:',
    aavishkaar: 'आविष्कार',
    navLibrary: 'लाइब्रेरी',
    navNumeracy: 'संख्या ज्ञान',
    navShapes: 'आकृतियाँ',
    navAdmin: 'एडमिन',
    addGame: 'खेल जोड़ें',
    heroTitle: 'खेल पिटारा',
    heroSubtitle:
      'घर या कक्षा में रोज़मर्रा की सामग्री के साथ गणित के सरल और रोचक खेल खोजें। खेल के नाम, कक्षा, गणित विषय या सीखने के प्रतिफल के अनुसार खोजें।',
    searchPlaceholder: 'खेल, विषय (संख्या ज्ञान, आकृतियाँ) या सीखने के प्रतिफल खोजें...',
    clearSearch: 'खोज साफ़ करें',
    filters: 'फ़िल्टर',
    browseByTopic: 'गणित विषय के अनुसार देखें',
    allTopics: 'सभी विषय',
    browseByGrade: 'कक्षा के अनुसार देखें',
    allGrades: 'सभी कक्षाएँ',
    gradeUnassigned: 'कक्षा तय नहीं',
    browseByOutcome: 'सीखने के प्रतिफल के अनुसार देखें',
    allOutcomes: 'सभी सीखने के प्रतिफल',
    showingOf: (shown: number, total: number) => `${total} में से ${shown} खेल दिखाए जा रहे हैं`,
    clearAllFilters: 'सभी फ़िल्टर हटाएँ',
    recentlyAdded: 'हाल ही में जोड़े गए खेल',
    recentlyAddedSub: 'मॉम्स फॉर मैथ लाइब्रेरी में हाल ही में जोड़ी या अपडेट की गई गतिविधियाँ',
    matchingGames: 'मिलते-जुलते खेल',
    exploreAllGames: 'सभी खेल देखें',
    activitiesAvailable: (count: number) => `${count} गतिविधियाँ उपलब्ध`,
    noGamesMatch: 'आपकी खोज या फ़िल्टर से कोई खेल नहीं मिला',
    noGamesMatchSub:
      'कृपया कोई फ़िल्टर हटाएँ या संख्या, आकृति, जोड़ जैसे सामान्य शब्द से खोजें।',
    resetFilters: 'खोज और फ़िल्टर रीसेट करें',
    viewDetails: 'खेल का विवरण देखें',
    backToLibrary: 'लाइब्रेरी पर वापस जाएँ',
    editGame: 'खेल संपादित करें',
    watchOnYouTube: 'YouTube पर देखें',
    watchOnInstagram: 'Instagram पर देखें',
    youtubeVideo: 'YouTube',
    instagramVideo: 'Instagram',
    videoPending: 'वीडियो लिंक लंबित',
    noVideoMessage: 'इस अवधारणा के लिए अभी Instagram या YouTube वीडियो लिंक नहीं जोड़ा गया है।',
    learningOutcome: 'सीखने का प्रतिफल (Learning Outcome)',
    gameInstructions: 'खेल के निर्देश',
    instructionsPending:
      'लिखित निर्देश अभी नहीं जोड़े गए हैं। खेलने का तरीका देखने के लिए ऊपर दिया गया वीडियो देखें।',
    materialsRequired: 'आवश्यक सामग्री',
    materialsPending:
      'सामग्री सूची अभी दर्ज नहीं है। अधिकांश खेल घर में उपलब्ध रोज़मर्रा की वस्तुओं से खेले जाते हैं।',
    additionalNotes: 'अतिरिक्त नोट्स',
    openMaterialsLink: 'सामग्री संसाधन खोलें',
    openHowToPlayLink: 'खेलने का तरीका (संसाधन) खोलें',
    linkNumber: (label: string, n: number) => `${label} ${n}`,
    compendiumPage: (p: number) => `कंपेंडियम पृष्ठ ${p}`,
    footerNote: 'आविष्कार द्वारा मॉम्स फॉर मैथ · गणितीय खेल संग्रह',
    developedBy: 'आविष्कार द्वारा विकसित',
    adminTitle: 'एडमिन डैशबोर्ड',
    adminSubtitle:
      'गणित के खेल जोड़ें या संपादित करें, आयातित डेटा की जाँच करें और आधिकारिक लोगो अपलोड करें।',
    addNewGame: 'नया खेल जोड़ें',
    gamesLibraryTab: (count: number) => `खेल पिटारा (${count})`,
    importAuditTab: 'इम्पोर्ट ऑडिट',
    brandLogosTab: 'ब्रांड लोगो',
    filterAdminPlaceholder: 'नाम, सीखने के प्रतिफल, विषय या कक्षा से खोजें...',
    filterAll: 'सभी',
    filterNeedsName: 'नाम लंबित',
    filterNeedsGrade: 'कक्षा लंबित',
    filterNoVideo: 'वीडियो लिंक नहीं',
    edit: 'संपादित करें',
    deleteGameTitle: 'क्या आप यह खेल हटाना चाहते हैं?',
    deleteGameConfirm: 'यह गतिविधि मॉम्स फॉर मैथ खेल पिटारा से स्थायी रूप से हट जाएगी।',
    cancel: 'रद्द करें',
    deleteAction: 'खेल हटाएँ',
    deleting: 'हटाया जा रहा है...',
  },
} as const;

export function translateTopic(topic: string, lang: Lang): string {
  if (lang === 'en') return topic;
  const map: Record<string, string> = {
    Numeracy: 'संख्या ज्ञान',
    Shapes: 'आकृतियाँ',
    Measurement: 'मापन',
    'Data Handling': 'आँकड़ों का प्रबंधन',
  };
  return map[topic] || topic;
}

export function translateGrade(grade: string, lang: Lang): string {
  if (!grade) return lang === 'hi' ? UI_TEXT.hi.gradeUnassigned : UI_TEXT.en.gradeUnassigned;
  if (lang === 'en') return grade;
  if (grade === 'Pre-Primary') return 'पूर्व-प्राथमिक';
  const match = /^Grade\s+(\d+)$/i.exec(grade);
  if (match) return `कक्षा ${match[1]}`;
  return grade;
}

/**
 * Short label for a game's grades, for badges:
 *   ['Grade 3']                        → "Grade 3"        / "कक्षा 3"
 *   ['Grade 1', …, 'Grade 5']          → "Grades 1–5"     / "कक्षा 1–5"
 *   ['Grade 1', 'Grade 3', 'Grade 4']  → "Grades 1, 3–4"  / "कक्षा 1, 3–4"
 *   ['Pre-Primary', 'Grade 1']         → "Pre-Primary, Grade 1"
 *   []                                 → "Grade unassigned"
 */
export function formatGrades(grades: string[], lang: Lang): string {
  if (grades.length === 0) return translateGrade('', lang);
  if (grades.length === 1) return translateGrade(grades[0], lang);

  const numbers: number[] = [];
  const others: string[] = [];
  for (const grade of grades) {
    const match = /^Grade\s+(\d+)$/i.exec(grade);
    if (match) numbers.push(Number(match[1]));
    else others.push(translateGrade(grade, lang));
  }
  numbers.sort((a, b) => a - b);

  // Collapse consecutive grades into ranges: 1,2,3,5 → "1–3, 5".
  const runs: string[] = [];
  for (let i = 0; i < numbers.length; i++) {
    const start = numbers[i];
    while (i + 1 < numbers.length && numbers[i + 1] === numbers[i] + 1) i++;
    runs.push(start === numbers[i] ? `${start}` : `${start}–${numbers[i]}`);
  }

  const parts = [...others];
  if (runs.length > 0) {
    const isSingle = numbers.length === 1;
    const prefix = lang === 'hi' ? 'कक्षा' : isSingle ? 'Grade' : 'Grades';
    parts.push(`${prefix} ${runs.join(', ')}`);
  }
  return parts.join(', ');
}

/**
 * Grade value for analytics. A single grade stays as before ("Grade 3") so
 * existing GA4 reports keep matching; several become "Grades 1-5". Blank if unassigned.
 */
export function gradesForAnalytics(grades: string[]): string {
  return grades.length > 0 ? formatGrades(grades, 'en').replace(/–/g, '-') : '';
}

const HI_GAME_TRANSLATIONS: Record<string, { name: string; outcome: string }> = {
  'yt-lOS1HQmVOt4': {
    name: '1–20 संख्याएँ और गिनती (1)',
    outcome: '1 से 20 तक की संख्याओं के साथ काम करना और 1 से 9 तक वस्तुओं की गिनती करना',
  },
  'yt-vcVU_U3gUv0': {
    name: '1–20 संख्याएँ और गिनती (2)',
    outcome: '1 से 20 तक की संख्याओं के साथ काम करना और 1 से 9 तक वस्तुओं की गिनती करना',
  },
  'yt-VzQH5c-fMyY': {
    name: '1–20 संख्याएँ और गिनती (3)',
    outcome: '1 से 20 तक की संख्याओं के साथ काम करना और 1 से 9 तक वस्तुओं की गिनती करना',
  },
  'yt-sG-n55HmOvY': {
    name: '1–20 संख्याएँ और गिनती (4)',
    outcome: '1 से 20 तक की संख्याओं के साथ काम करना और 1 से 9 तक वस्तुओं की गिनती करना',
  },
  'ig-DWl38zJBl5h': {
    name: 'संख्याओं का क्रम (1–9)',
    outcome: '1 से 9 के बीच संख्याओं को प्रतीकात्मक रूप से पहचानना और क्रम में लगाना',
  },
  'ig-DU3NuliiT7-': {
    name: '9 तक वस्तुओं की गिनती',
    outcome: 'ठोस और चित्रात्मक रूप में 9 तक वस्तुओं की गिनती करना',
  },
  'ig-DWrCEHpCSxc': {
    name: 'संख्याओं का क्रम (1–20)',
    outcome: '1 से 20 के बीच संख्याओं को प्रतीकात्मक रूप से पहचानना और क्रम में लगाना',
  },
  'ig-DW1UKXVBD5s': {
    name: 'गिनती को अंकों से मिलाना',
    outcome: 'वस्तुओं की गिनती को संख्याओं के प्रतीकात्मक रूप से मिलाना',
  },
  'yt-OdtVD0ZkMns': {
    name: '20 तक संख्याओं की तुलना',
    outcome: '20 तक की संख्याओं की तुलना करना',
  },
  'ig-DULZrXmCbN0': {
    name: 'ठोस वस्तुओं से तुलना (20 तक)',
    outcome: 'ठोस वस्तुओं के माध्यम से 20 तक की संख्याओं की तुलना करना',
  },
  'yt-Yc9HYDIuqSo': {
    name: 'दैनिक जीवन में जोड़ (1–20) (1)',
    outcome: 'दैनिक जीवन में 1 से 20 तक की संख्याओं के जोड़ का उपयोग करना',
  },
  'yt-Mv1vzBSEZ5c': {
    name: 'दैनिक जीवन में जोड़ (1–20) (2)',
    outcome: 'दैनिक जीवन में 1 से 20 तक की संख्याओं के जोड़ का उपयोग करना',
  },
  'yt-uUhDhGIPw5Q': {
    name: 'दैनिक जीवन में जोड़ (1–20) (3)',
    outcome: 'दैनिक जीवन में 1 से 20 तक की संख्याओं के जोड़ का उपयोग करना',
  },
  'yt-xnX7_MWcnrg': {
    name: 'दैनिक जीवन में जोड़ (1–20) (4)',
    outcome: 'दैनिक जीवन में 1 से 20 तक की संख्याओं के जोड़ का उपयोग करना',
  },
  'yt-6pgmzCsyHEQ': {
    name: 'दैनिक जीवन में घटाव (1–20)',
    outcome: 'दैनिक जीवन में 1 से 20 तक की संख्याओं के घटाव का उपयोग करना',
  },
  'yt-29wIlyc4EaI': {
    name: '9 तक जोड़ तथ्य (1)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के जोड़ तथ्य बनाना',
  },
  'yt-dVbE-FZB-Sk': {
    name: '9 तक जोड़ तथ्य (2)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के जोड़ तथ्य बनाना',
  },
  'yt-FWpyDU7KHC8': {
    name: '9 तक जोड़ तथ्य (3)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के जोड़ तथ्य बनाना',
  },
  'yt-PzvblPMuqhA': {
    name: '9 तक जोड़ तथ्य (4)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के जोड़ तथ्य बनाना',
  },
  'ig-DV1B3q0iaXc': {
    name: '9 तक जोड़ तथ्य (5)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के जोड़ तथ्य बनाना',
  },
  'ig-DXRVJv0iT3m': {
    name: '9 तक जोड़ और घटाव',
    outcome: '9 तक की संख्याओं के जोड़ और घटाव से संबंधित दैनिक जीवन की समस्याएँ हल करना',
  },
  'ig-DWRRDNLhkDU': {
    name: 'घटाव तथ्य (1–9)',
    outcome: 'ठोस वस्तुओं के उपयोग से 9 तक के घटाव तथ्य बनाना',
  },
  'yt-IirE9y1FZyo': {
    name: '99 तक संख्याएँ और लेखन',
    outcome: '99 तक की संख्याओं को पहचानना और अंक लिखना',
  },
  'ig-DWwKiV4BCzz': {
    name: '99 तक संख्याओं का क्रम',
    outcome: '99 तक की संख्याओं का क्रम और पहचान समझना',
  },
  'ig-DXHDqT3CS4B': {
    name: '99 तक वस्तुओं की गिनती',
    outcome: 'ठोस वस्तुओं से 99 तक की गिनती करना और संख्या पहचानना',
  },
  'ig-DVbO-cHCeMZ': {
    name: '9 तक संख्याओं की तुलना',
    outcome: 'ठोस वस्तुओं के माध्यम से 9 तक की संख्याओं की तुलना करना',
  },
  'ig-DYZ4jkLpyJe': {
    name: 'वस्तुओं का वर्गीकरण',
    outcome: 'रंग, लंबे-गोल और फिसलने-लुढ़कने के गुणों के आधार पर वस्तुओं को छाँटना व वर्गीकृत करना',
  },
  'ig-DYhkj-BJ-2j': {
    name: 'गुणों के आधार पर आकृतियाँ',
    outcome: 'रंग और अन्य दिखने वाले गुणों के आधार पर आकृतियों का वर्गीकरण करना',
  },
  'ig-DYPRxAKpQAM': {
    name: 'समान 3D आकृतियाँ मिलाना',
    outcome: 'एक जैसी दिखने वाली वस्तुओं और 3D आकृतियों का मिलान करना',
  },
  'ig-DYzLPiupSYi': {
    name: 'स्थानिक शब्दावली (ऊपर, नीचे, पास)',
    outcome: 'ऊपर, नीचे, पास, अंदर आदि शब्दों का उपयोग करके स्थान का वर्णन करना',
  },
  'ig-DXl-JX8BWp-': {
    name: '99 तक अंक पढ़ना और लिखना',
    outcome: '99 तक की संख्याओं के लिए अंक पढ़ना और लिखना',
  },
  'yt-bAvX5Jy9UJg': {
    name: 'स्थानीय मान (2-अंकीय संख्याएँ)',
    outcome: 'दो-अंकीय संख्याओं को लिखने और तुलना करने में स्थानीय मान का उपयोग करना',
  },
  'ig-DXbq0_Shx2h': {
    name: '2-अंकीय संख्याओं की तुलना',
    outcome: 'स्थानीय मान की समझ से दो-अंकीय संख्याओं की तुलना करना',
  },
  'ig-DXrLJmQh5Jz': {
    name: 'स्थानीय मान से 99 तक संख्याएँ',
    outcome: '99 तक संख्याओं को पढ़ने और लिखने के लिए स्थानीय मान की समझ का उपयोग करना',
  },
  'yt-xjDTUCvjoMc': {
    name: 'सबसे बड़ी और छोटी 2-अंकीय संख्या',
    outcome: 'दिए गए अंकों से (पुनरावृत्ति के साथ और बिना) सबसे बड़ी व सबसे छोटी दो-अंकीय संख्या बनाना',
  },
  'yt-s0HpHfac8bc': {
    name: '2-अंकीय जोड़ (बेस 10 व चार्ट) (1)',
    outcome: 'दो-अंकीय संख्याओं के जोड़ पर आधारित दैनिक जीवन की सरल समस्याएँ हल करना',
  },
  'yt-XXW5ctW9qvY': {
    name: '2-अंकीय जोड़ (बेस 10 व चार्ट) (2)',
    outcome: 'दो-अंकीय संख्याओं के जोड़ पर आधारित दैनिक जीवन की सरल समस्याएँ हल करना',
  },
  'yt-V7-u9BKpDws': {
    name: '2-अंकीय घटाव (बेस 10) (1)',
    outcome: 'दो-अंकीय संख्याओं के घटाव पर आधारित दैनिक जीवन की स्थितियाँ हल करना',
  },
  'yt-Ka0AaasoW7o': {
    name: '2-अंकीय घटाव (बेस 10) (2)',
    outcome: 'दो-अंकीय संख्याओं के घटाव पर आधारित दैनिक जीवन की स्थितियाँ हल करना',
  },
  'yt-NtRrgUZAnmQ': {
    name: '₹100 तक नकली नोट व सिक्के',
    outcome: '3–4 नोटों और सिक्कों का उपयोग करके ₹100 तक की राशि दर्शाना',
  },
  'yt-s9Vb7Enu55o': {
    name: 'बुनियादी 2D और 3D आकृतियाँ',
    outcome: 'घनाभ, बेलन, शंकु और गोले जैसी 3D और 2D आकृतियों को उनके गुणों से पहचानना',
  },
  'ig-DZC8LUWp_H2': {
    name: '3D आकृतियाँ: किनारे, शीर्ष और फलक',
    outcome: '3D आकृतियों के नाम बताना और उनके किनारों, शीर्षों व फलकों की संख्या सूचीबद्ध करना',
  },
  'ig-DYri6a1Br3j': {
    name: '2D आकृतियाँ: भुजाएँ और कोने',
    outcome: '2D आकृतियों के नाम बताना और उनकी भुजाओं व कोनों की संख्या सूचीबद्ध करना',
  },
  'ig-DZ0loW2TCkm': {
    name: '3D फलकों को 2D आकृतियों से मिलाना',
    outcome: 'समान 2D आकृति वाले फलकों की 3D आकृतियों का मिलान करना',
  },
  'ig-DZsaw-SJ1mA': {
    name: '999 तक स्थानीय मान और तुलना',
    outcome: 'स्थानीय मान की समझ से 999 तक संख्याएँ पढ़ना, लिखना और तुलना करना',
  },
  'ig-DaNlRXxJYwo': {
    name: '3-अंकीय जोड़ और घटाव समस्याएँ',
    outcome: 'हासिल सहित और बिना हासिल 999 तक तीन-अंकीय संख्याओं के जोड़-घटाव की समस्याएँ हल करना',
  },
  'ig-DZ79ENtp1gJ': {
    name: 'सही संक्रिया चुनना (+, −, ×)',
    outcome: 'परिस्थिति के अनुसार उपयुक्त गणितीय संक्रिया (जोड़, घटाव, गुणा) की पहचान करना',
  },
  'ig-DZQFPugJKma': {
    name: 'भाग की समझ',
    outcome: 'दैनिक संदर्भों में भाग की समझ का उपयोग करना',
  },
  'ig-Da8T8mOp8mt': {
    name: '3D आकृतियाँ बनाना',
    outcome: 'विभिन्न भागों को जोड़कर नई 3D आकृतियाँ बनाना',
  },
  'ig-DaGDvubprSc': {
    name: 'समकोण की पहचान',
    outcome: 'अपने आस-पास की वस्तुओं में समकोण (Right Angles) पहचानना',
  },
  'ig-DbisinRp5ro': {
    name: '2D आकृतियों को विभाजित करना',
    outcome: '2D आकृतियों को छोटे भागों में बाँटना (Decompose)',
  },
  'ig-DbXaIYyMFPI': {
    name: '2–3 अंकों का गुणा और भाग',
    outcome: '2 और 3 अंकों की संख्याओं का गुणा करना तथा गुणा-भाग के संबंध को समझना',
  },
  'ig-DdQZbTmJ75J': {
    name: 'वृत्त: केंद्र, त्रिज्या और व्यास',
    outcome: 'वृत्त के केंद्र, त्रिज्या (Radius) और व्यास (Diameter) को परिभाषित करना',
  },
  'ig-Dc592V7h9Ga': {
    name: 'व्यास और त्रिज्या का संबंध',
    outcome: 'व्यास और त्रिज्या के बीच के संबंध को समझना',
  },
  'ig-DcvnQ7fB1zc': {
    name: '3D आकृतियों के नेट मिलाना',
    outcome: '3D आकृतियों का उनके नेट (खोले गए रूप) से मिलान करना',
  },
  'ig-DdBsIuDBbpZ': {
    name: 'दर्पण प्रतिबिंब और सममिति',
    outcome: 'मूल चित्र के दर्पण प्रतिबिंब बनाना और सममित चित्र पूरे करना',
  },
  'ig-DcLdBEzphrL': {
    name: 'सममिति की रेखा (Line of Symmetry)',
    outcome: 'विभिन्न आकृतियों की सममिति की रेखा खींचना',
  },
  'ig-Dcdg0tZp4LP': {
    name: 'स्थान में वस्तुओं की स्थिति',
    outcome: 'दिए गए स्थान में वस्तुओं की स्थिति बताना और निर्देशानुसार वस्तुएँ रखना',
  },
  'ig-Dahbud1p-WI': {
    name: '1000 से बड़ी संख्याएँ',
    outcome: 'आस-पास उपयोग होने वाली 1000 से बड़ी संख्याएँ पढ़ना और लिखना',
  },
  'yt-jaBcs4bQx6Q': {
    name: 'समकोण, न्यूनकोण और अधिककोण',
    outcome: 'कोणों और आकृतियों की समझ बढ़ाना तथा समकोण, न्यूनकोण व अधिककोण का वर्गीकरण करना',
  },
  'unlinked-p1-pattern-20-99': {
    name: 'गिनती के पैटर्न (20–99)',
    outcome: '20 से 99 तक गिनती करते समय पैटर्न पहचानना',
  },
  'unlinked-p1-count-20': {
    name: '20 तक वस्तुओं की गिनती',
    outcome: 'ठोस और चित्रात्मक रूप में 20 तक वस्तुओं की गिनती करना',
  },
  'unlinked-p2-lines-curves': {
    name: 'तिरछी, आड़ी व खड़ी रेखाएँ',
    outcome: 'आस-पास की वस्तुओं में तिरछी, आड़ी, खड़ी रेखाएँ और वक्र पहचानना',
  },
  'unlinked-p3-mult-facts': {
    name: 'दैनिक जीवन में पहाड़े और गुणा',
    outcome: 'गुणा के तथ्य बनाना और दैनिक जीवन में उनका उपयोग करना',
  },
  'unlinked-p3-2d-properties': {
    name: '2D आकृतियों के गुण',
    outcome: 'वर्ग, आयत, त्रिभुज और वृत्त के गुणों का वर्णन करना',
  },
  'unlinked-p5-large-ops': {
    name: 'बड़ी संख्याओं की संक्रियाएँ',
    outcome: 'स्थानीय मान की समझ से बड़ी संख्याओं का जोड़, घटाव, गुणा और भाग हल करना',
  },
  'unlinked-p5-estimation': {
    name: 'गणितीय संक्रियाओं का अनुमान',
    outcome: 'जोड़, घटाव, गुणा और भाग के कथनों के लिए अनुमान (Estimation) लगाना',
  },
};

export function getLocalizedGameText(
  gameId: string,
  englishName: string,
  englishOutcome: string,
  lang: Lang,
  hindi?: { name?: string; outcome?: string }
): { title: string; outcome: string } {
  // Hindi from the sheet wins; the hard-coded table below is a fallback for
  // games imported before the Hindi columns existed.
  if (lang === 'hi' && (hindi?.name || hindi?.outcome)) {
    const fallbackTitle = englishName?.trim() || englishOutcome.split('·')[0].trim() || 'Activity';
    return {
      title: hindi.name || fallbackTitle,
      outcome: hindi.outcome || englishOutcome,
    };
  }
  if (lang === 'hi' && HI_GAME_TRANSLATIONS[gameId]) {
    const hi = HI_GAME_TRANSLATIONS[gameId];
    return { title: hi.name, outcome: hi.outcome };
  }
  const fallbackTitle = englishName?.trim() || englishOutcome.split('·')[0].trim() || 'Activity';
  return {
    title: fallbackTitle,
    outcome: englishOutcome,
  };
}
