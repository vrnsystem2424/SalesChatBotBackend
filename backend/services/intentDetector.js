// Smart intent detection - Regex based (fast) + Gemini fallback
const { getDynamicProjects } = require('./inventoryService');

const INTENTS = {
  GREETING: 'greeting',
  LOCATION: 'location',
  DETAILS: 'details',
  PRICE: 'price',
  VISIT_REQUEST: 'visit_request',
  VISIT_DATE: 'visit_date',
  VISIT_TIME: 'visit_time',
  VISIT_CONFIRM: 'visit_confirm',
  AFFIRMATIVE: 'affirmative',
  NEGATIVE: 'negative',
  PROJECT_INQUIRY: 'project_inquiry',
  PROPERTY_TYPE: 'property_type',
  BUDGET: 'budget',
  RUDE: 'rude',
  OFF_TOPIC: 'off_topic',
  GENERAL: 'general'
};

// ═══════════════════════════════════════
// SIMPLE INTENT CHECKS
// ═══════════════════════════════════════
function isGreeting(text) {
  return /^(hi|hii+|hello+|hey+|namaste|namaskar|hola|start|shuru|salam|salaam|good\s*(morning|evening|afternoon))\.?!?$/i.test(text.trim());
}

function isLocationRequest(text) {
  return /\b(location|kahan|kaha|address|map|office|kahan\s*hai|kaha\s*hai|kahan\s*par|kaha\s*par|pata|jagah)\b/i.test(text.toLowerCase());
}

function isDetailsRequest(text) {
  return /\b(details|detail|brochure|photos?|pictures?|images?|video|walkthrough|documents?|pdf|floor\s*plan|floorplan|complete\s*info|full\s*info|dikhao|dikhaao|share\s*karo|send\s*karo)\b/i.test(text.toLowerCase());
}

function isPriceQuery(text) {
  return /\b(price|budget|kitna|kimat|cost|rate|paisa|paise|mehenga|sasta|charges|kya\s*rate|kya\s*price|how\s*much)\b/i.test(text.toLowerCase());
}

function isVisitRequest(text) {
  return /\b(site\s*visit|visit\s*karwa|visit\s*karna|visit\s*chahiye|dekhna\s*hai|dikha\s*do|milna\s*chahta|milna\s*hai|site\s*dekhna|visit\s*book|book\s*visit|schedule\s*visit|come\s*and\s*see|tour|inspect)\b/i.test(text.toLowerCase());
}

function isAffirmative(text) {
  const t = text.toLowerCase().trim();
  return /^(ha|haan|haanji|ji\s*haan|yes|yeah|yep|yup|sure|ok|okay|okk|okie|thik|theek|sahi|bilkul|zaroor|zarur|kar\s*do|kardo|de\s*do|dedo|karwa\s*do|karwado|bhej\s*do|bhejdo|share\s*kar\s*do|share\s*kardo|acha|achha|hmm|hm|ji|fine|alright|please\s*do|go\s*ahead|do\s*it)\.?!?$/i.test(t) ||
         /^(haan|ha|yes|ok|sure)\s+(kar\s*do|dedo|bhejdo|karwado)/i.test(t);
}

function isNegative(text) {
  return /^(no|nahi|nahin|nope|nah|mat|na|abhi\s*nahi|baad\s*mein|later|not\s*now|not\s*interested)\.?!?$/i.test(text.toLowerCase().trim());
}

function isDirectBDMRequest(text) {
  return /\b(bdm|sales\s*team|team\s*se\s*bat|senior\s*se\s*bat|team\s*se\s*baat|senior\s*se\s*baat|call\s*karwa|call\s*karo|call\s*me|call\s*chahiye|number\s*share|number\s*de|expert\s*se\s*bat|manager\s*se\s*bat|specialist\s*se\s*bat|kisi\s*se\s*bat\s*karwa|baat\s*karwa|baat\s*karo|contact\s*karwa|contact\s*karo|arrange\s*call|schedule\s*call)\b/i.test(text.toLowerCase());
}

function isRude(text) {
  return /\b(bkl|bakwas|bakwaas|chutiya|madarchod|behen|bhosdi|randi|gandu|bhosda|maderchod|mc|bc|idiot|stupid|useless|waste|third\s*class|shut\s*up|chup)\b/i.test(text.toLowerCase());
}

function isOffTopic(text) {
  return /\b(kitne\s*(log|employee|staff)|team\s*size|company\s*(revenue|profit|owner)|aap\s*kaun|who\s*are\s*you|kya\s*bot|are\s*you\s*(bot|human|ai)|weather|mausam|cricket|movie|politics|joke|chatgpt|gemini|openai)\b/i.test(text.toLowerCase());
}

// Customer budget batane se bach raha hai ("baad mein bataunga", "pehle property dekhunga")
function isBudgetDeferral(text) {
  const t = text.toLowerCase();
  return /\b(baad\s*mein|baad\s*me|baadme|later|abhi\s*nahi|abhi\s*nhi|pehle\s*(property|details|dekh|project)|dekh\s*ke|dekhke|nahi\s*bata|nhi\s*bata|bata\s*nahi|bataunga|btaunga|batauga|sochke|soch\s*ke|not\s*now|will\s*tell|tell\s*later)\b/i.test(t);
}

// ═══════════════════════════════════════
// LANGUAGE (pichhli language fallback ke saath)
// ═══════════════════════════════════════
function detectLanguage(text, prev) {
  if (/[\u0900-\u097F]/.test(text)) return 'hinglish';

  const hindi = /\b(hai|ho|hoon|hu|ka|ki|ke|mein|se|kya|kaise|kab|kaha|batao|chahiye|karo|karna|abhi|aaj|kal|nahi|nhi|haan|ha|ji|acha|thik|theek|bilkul|paisa|dekhna|milna|raha|rhi|wala|hamara|apna|mujhe|kitna|kaunsa|konsa|bataunga)\b/i;
  const english = /\b(the|is|are|can|you|what|when|where|how|will|would|please|thanks|need|want|show|price|available|visit|book|schedule|today|tomorrow|morning|evening|interested|looking|property|budget|location|details|call|contact)\b/i;

  if (hindi.test(text)) return 'hinglish';
  if (english.test(text) && text.trim().split(/\s+/).length >= 3) return 'english';
  return prev || 'hinglish'; // samajh na aaye to pehle wali language
}

// ═══════════════════════════════════════
// BHK / BUDGET
// ═══════════════════════════════════════
function detectBHK(text) {
  const m = text.match(/\b([1-4])\s*bhk/i);
  return m ? `${m[1]} BHK` : null;
}

function extractBudget(text) {
  const t = text.toLowerCase();
  const c = t.match(/(\d+\.?\d*)\s*(crore|cr|karod)\b/i);
  if (c) return `₹${c[1]} Cr`;
  const l = t.match(/(\d+\.?\d*)\s*(lakhs?|lacs?|l)\b/i);
  if (l) return `₹${l[1]} L`;
  return null;
}

// ═══════════════════════════════════════
// DAY / TIME (Hindi + English)
// ═══════════════════════════════════════
function extractDay(text) {
  const t = text.toLowerCase();
  const daysMap = {
    'sunday|ravivar|itwar': 'Sunday',
    'saturday|shanivar': 'Saturday',
    'monday|somvar': 'Monday',
    'tuesday|mangalvar': 'Tuesday',
    'wednesday|budhvar': 'Wednesday',
    'thursday|guruvar': 'Thursday',
    'friday|shukravar': 'Friday'
  };
  for (const [pattern, day] of Object.entries(daysMap)) {
    if (new RegExp(`\\b(${pattern})\\b`, 'i').test(t)) return day;
  }
  if (/\b(kal|tomorrow)\b/i.test(t)) return 'Tomorrow';
  if (/\b(aaj|today)\b/i.test(t)) return 'Today';
  if (/\b(parso|day\s*after\s*tomorrow)\b/i.test(t)) return 'Day After Tomorrow';
  if (/\bweekend\b/i.test(t)) return 'Weekend';
  if (/\bweekday\b/i.test(t)) return 'Weekday';
  return null;
}

function extractTime(text) {
  const t = text.toLowerCase();
  const patterns = [
    /(\d{1,2}):(\d{2})\s*(am|pm)/i,
    /(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2})\s*(baje|bje)/i,
  ];
  for (const p of patterns) {
    const m = t.match(p);
    if (m) return m[0].toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
  }
  if (/\b(subah|morning)\b/i.test(t)) return 'Morning';
  if (/\b(shaam|sham|evening)\b/i.test(t)) return 'Evening';
  if (/\b(dopahar|afternoon)\b/i.test(t)) return 'Afternoon';
  return null;
}

// ═══════════════════════════════════════
// STATIC PROJECT / PROPERTY TYPE (sync — purane code ke liye)
// ═══════════════════════════════════════
function detectProject(text, projectKeywords) {
  const t = text.toLowerCase();
  for (const [, project] of Object.entries(projectKeywords)) {
    for (const keyword of project.keywords) {
      if (t.includes(keyword.toLowerCase())) return project;
    }
  }
  return null;
}

function detectPropertyType(text) {
  const t = text.toLowerCase();
  const projectWords = [
    'ultimate heights', 'heights', 'bawadia',
    'signature heritage', 'heritage', 'mahawadia',
    'signature paradise', 'paradise', 'satgarhi',
    'ultimate english', 'english villas', 'borda',
    'my city', 'kalapani'
  ];
  for (const kw of projectWords) {
    if (t.includes(kw)) return null; // project detection sambhalega
  }
  if (/\b(plot|plots|zameen|land)\b/i.test(t)) return 'plot';
  if (/\b(duplex)\b/i.test(t)) return 'duplex';
  if (/\b(villa|villas|bungalow)\b/i.test(t)) return 'villa';
  if (/\b(flat|flats|apartment|apartments|bhk)\b/i.test(t)) return 'flat';
  return null;
}

// ═══════════════════════════════════════
// DYNAMIC PROJECT DETECTION (Google Sheet se)
// ═══════════════════════════════════════
async function detectProjectDynamic(text) {
  const t = text.toLowerCase();
  const projects = await getDynamicProjects();
  const entries = Object.entries(projects);

  // Pass 1: poora naam (sabse pehle sabhi projects par)
  for (const [key, project] of entries) {
    if (t.includes(key.toLowerCase())) return project;
  }

  // Pass 2: unique shabd (generic words skip, taaki "signature" se galat project na pakde)
  const generic = ['signature', 'ultimate', 'city', 'project'];
  for (const [key, project] of entries) {
    const words = key.toLowerCase().split(' ').filter(w => w.length > 3 && !generic.includes(w));
    for (const w of words) {
      if (new RegExp(`\\b${w}\\b`, 'i').test(t)) return project;
    }
  }
  return null;
}

async function detectPropertyTypeDynamic(text) {
  const t = text.toLowerCase();
  const project = await detectProjectDynamic(text);
  if (project) return null; // project detection sambhalega

  if (/\b(plot|plots|zameen|land)\b/i.test(t)) return 'plot';
  if (/\b(duplex)\b/i.test(t)) return 'duplex';
  if (/\b(villa|villas|bungalow)\b/i.test(t)) return 'villa';
  if (/\b(flat|flats|apartment|apartments|bhk)\b/i.test(t)) return 'flat';
  return null;
}

module.exports = {
  INTENTS,
  isGreeting,
  isLocationRequest,
  isDetailsRequest,
  isPriceQuery,
  isVisitRequest,
  isAffirmative,
  isNegative,
  isDirectBDMRequest,
  isBudgetDeferral,
  isRude,
  isOffTopic,
  detectLanguage,
  detectBHK,
  extractBudget,
  extractDay,
  extractTime,
  detectProject,
  detectPropertyType,
  detectProjectDynamic,
  detectPropertyTypeDynamic
};