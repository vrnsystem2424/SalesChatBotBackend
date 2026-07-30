// Smart intent detection - Regex based (fast) + Gemini fallback

const INTENTS = {
  GREETING: 'greeting',
  LOCATION: 'location',
  DETAILS: 'details',        // brochure, photos, PDF
  PRICE: 'price',
  VISIT_REQUEST: 'visit_request',
  VISIT_DATE: 'visit_date',
  VISIT_TIME: 'visit_time',
  VISIT_CONFIRM: 'visit_confirm',
  AFFIRMATIVE: 'affirmative', // haan, yes, ok
  NEGATIVE: 'negative',       // nahi, no
  PROJECT_INQUIRY: 'project_inquiry',
  PROPERTY_TYPE: 'property_type',
  BUDGET: 'budget',
  RUDE: 'rude',
  OFF_TOPIC: 'off_topic',
  GENERAL: 'general'
};

// ═══════════════════════════════════════
// GREETING
// ═══════════════════════════════════════
function isGreeting(text) {
  const t = text.trim().toLowerCase();
  return /^(hi|hii+|hello+|hey+|namaste|namaskar|hola|start|shuru|salam|salaam|good\s*(morning|evening|afternoon))\.?!?$/i.test(t);
}

// ═══════════════════════════════════════
// LOCATION REQUEST
// ═══════════════════════════════════════
function isLocationRequest(text) {
  const t = text.toLowerCase();
  return /\b(location|kahan|kaha|address|map|office|kahan\s*hai|kaha\s*hai|kahan\s*par|kaha\s*par|pata|jagah)\b/i.test(t);
}

// ═══════════════════════════════════════
// DETAILS/BROCHURE REQUEST
// ═══════════════════════════════════════
function isDetailsRequest(text) {
  const t = text.toLowerCase();
  // Explicit details words
  return /\b(details|detail|brochure|photos?|pictures?|images?|video|walkthrough|documents?|pdf|floor\s*plan|floorplan|complete\s*info|full\s*info|dikhao|dikhaao|share\s*karo|send\s*karo)\b/i.test(t);
}

// ═══════════════════════════════════════
// PRICE QUERY
// ═══════════════════════════════════════
function isPriceQuery(text) {
  const t = text.toLowerCase();
  return /\b(price|budget|kitna|kimat|cost|rate|paisa|paise|mehenga|sasta|charges|kya\s*rate|kya\s*price|how\s*much)\b/i.test(t);
}

// ═══════════════════════════════════════
// VISIT INTENT
// ═══════════════════════════════════════
function isVisitRequest(text) {
  const t = text.toLowerCase();
  return /\b(site\s*visit|visit\s*karwa|visit\s*karna|visit\s*chahiye|dekhna\s*hai|dikha\s*do|milna\s*chahta|milna\s*hai|site\s*dekhna|visit\s*book|book\s*visit|schedule\s*visit|come\s*and\s*see|tour|inspect)\b/i.test(t);
}

// ═══════════════════════════════════════
// AFFIRMATIVE (YES)
// ═══════════════════════════════════════
function isAffirmative(text) {
  const t = text.toLowerCase().trim();
  return /^(ha|haan|haanji|ji\s*haan|yes|yeah|yep|yup|sure|ok|okay|okk|okie|thik|theek|sahi|bilkul|zaroor|zarur|kar\s*do|kardo|de\s*do|dedo|karwa\s*do|karwado|bhej\s*do|bhejdo|share\s*kar\s*do|share\s*kardo|acha|achha|hmm|hm|ji|fine|alright|please\s*do|go\s*ahead|do\s*it)\.?!?$/i.test(t) ||
         /^(haan|ha|yes|ok|sure)\s+(kar\s*do|dedo|bhejdo|karwado)/i.test(t);
}

// ═══════════════════════════════════════
// NEGATIVE (NO)
// ═══════════════════════════════════════
function isNegative(text) {
  const t = text.toLowerCase().trim();
  return /^(no|nahi|nahin|nope|nah|mat|na|abhi\s*nahi|baad\s*mein|later|not\s*now|not\s*interested)\.?!?$/i.test(t);
}

// ═══════════════════════════════════════
// PROJECT DETECTION
// ═══════════════════════════════════════
function detectProject(text, projectKeywords) {
  const t = text.toLowerCase();
  for (const [key, project] of Object.entries(projectKeywords)) {
    for (const keyword of project.keywords) {
      if (t.includes(keyword.toLowerCase())) {
        return project;
      }
    }
  }
  return null;
}

// ═══════════════════════════════════════
// PROPERTY TYPE
// ═══════════════════════════════════════
function detectPropertyType(text) {
  const t = text.toLowerCase();
  
  // ✅ IMPORTANT: If specific project name is mentioned, don't return generic type
  // (Project detection will handle it separately)
  const projectKeywords = [
    'ultimate heights', 'heights', 'bawadia',
    'signature heritage', 'heritage', 'mahawadia',
    'signature paradise', 'paradise', 'satgarhi',
    'ultimate english', 'english villas', 'borda',
    'my city', 'kalapani'
  ];
  
  for (const kw of projectKeywords) {
    if (t.includes(kw)) return null; // Let project detection handle it
  }
  
  if (/\b(plot|plots|zameen|land)\b/i.test(t)) return 'plot';
  if (/\b(duplex)\b/i.test(t)) return 'duplex';
  if (/\b(villa|villas|bungalow)\b/i.test(t)) return 'villa';
  if (/\b(flat|flats|apartment|apartments|bhk)\b/i.test(t)) return 'flat';
  return null;
}

// ═══════════════════════════════════════
// BHK DETECTION
// ═══════════════════════════════════════
function detectBHK(text) {
  const t = text.toLowerCase();
  if (/\b4\s*bhk|4bhk\b/i.test(t)) return '4 BHK';
  if (/\b3\s*bhk|3bhk\b/i.test(t)) return '3 BHK';
  if (/\b2\s*bhk|2bhk\b/i.test(t)) return '2 BHK';
  if (/\b1\s*bhk|1bhk\b/i.test(t)) return '1 BHK';
  return null;
}

// ═══════════════════════════════════════
// BUDGET
// ═══════════════════════════════════════
function extractBudget(text) {
  const t = text.toLowerCase();
  const croreMatch = t.match(/(\d+\.?\d*)\s*(crore|cr|karod)/i);
  if (croreMatch) return `₹${croreMatch[1]} Crore`;
  const lakhMatch = t.match(/(\d+\.?\d*)\s*(lakh|lac|lacs|lakhs|l)\b/i);
  if (lakhMatch) return `₹${lakhMatch[1]} Lakhs`;
  return null;
}

// ═══════════════════════════════════════
// DAY DETECTION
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

// ═══════════════════════════════════════
// TIME DETECTION
// ═══════════════════════════════════════
function extractTime(text) {
  const t = text.toLowerCase();
  const patterns = [
    /(\d{1,2}):(\d{2})\s*(am|pm)/i,
    /(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2})\s*(baje|bje)/i,
  ];
  for (const pattern of patterns) {
    const match = t.match(pattern);
    if (match) return match[0].toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
  }
  if (/\b(subah|morning)\b/i.test(t)) return 'Morning';
  if (/\b(shaam|sham|evening)\b/i.test(t)) return 'Evening';
  if (/\b(dopahar|afternoon)\b/i.test(t)) return 'Afternoon';
  return null;
}

// ═══════════════════════════════════════
// RUDE/ABUSIVE
// ═══════════════════════════════════════
function isRude(text) {
  const t = text.toLowerCase();
  return /\b(bkl|bakwas|bakwaas|chutiya|madarchod|behen|bhosdi|randi|gandu|bhosda|maderchod|mc|bc|idiot|stupid|useless|waste|third\s*class|shut\s*up|chup)\b/i.test(t);
}

// ═══════════════════════════════════════
// OFF-TOPIC
// ═══════════════════════════════════════
function isOffTopic(text) {
  const t = text.toLowerCase();
  return /\b(kitne\s*(log|employee|staff)|team\s*size|company\s*(revenue|profit|owner)|aap\s*kaun|who\s*are\s*you|kya\s*bot|are\s*you\s*(bot|human|ai)|weather|mausam|cricket|movie|politics|joke|chatgpt|gemini|openai)\b/i.test(t);
}

// ═══════════════════════════════════════
// LANGUAGE DETECTION
// ═══════════════════════════════════════
function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
  
  const hindiMarkers = /\b(hai|ho|hoon|hu|ka|ki|ke|mein|se|kya|kaise|kab|kaha|batao|chahiye|karo|karna|abhi|aaj|kal|nahi|haan|acha|thik|bilkul|paisa|dekhna|milna|raha|rhi|wala|hamara|apna|mujhe|kitna|kaunsa|konsa)\b/i;
  const englishMarkers = /\b(the|is|are|can|you|what|when|where|how|will|would|please|thanks|need|want|show|price|available|visit|book|schedule|today|tomorrow|morning|evening|interested|looking|property|budget|location|details|call|contact)\b/i;
  
  if (hindiMarkers.test(text)) return 'hinglish';
  if (englishMarkers.test(text) && text.split(/\s+/).length >= 3) return 'english';
  
  return null; // Unknown, use previous preference
}



// ═══════════════════════════════════════
// DIRECT BDM/TEAM/CALL REQUEST
// ═══════════════════════════════════════
function isDirectBDMRequest(text) {
  const t = text.toLowerCase();
  return /\b(bdm|sales\s*team|team\s*se\s*bat|senior\s*se\s*bat|team\s*se\s*baat|senior\s*se\s*baat|call\s*karwa|call\s*karo|call\s*me|call\s*chahiye|number\s*share|number\s*de|expert\s*se\s*bat|manager\s*se\s*bat|specialist\s*se\s*bat|kisi\s*se\s*bat\s*karwa|baat\s*karwa|baat\s*karo|contact\s*karwa|contact\s*karo|arrange\s*call|schedule\s*call)\b/i.test(t);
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
  detectProject,
  detectPropertyType,
  detectBHK,
  extractBudget,
  extractDay,
  extractTime,
  isRude,
  isOffTopic,
  detectLanguage
};