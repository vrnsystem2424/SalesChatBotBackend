
const { VertexAI } = require('@google-cloud/vertexai');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');


// Services
const {
  getUserState,
  updateUserState,
  loadConversationHistory,
  getLastBotMessage,
  isDuplicateReply,
  trackBotReply
} = require('../services/conversationManager');

const {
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
} = require('../services/intentDetector');

const {
  sendReply,
  sendPDF,
  sendImage,
  markAsReadWithTyping,
  sendProjectMedia,
  fixKolarSpelling,
  humanDelayMs,
  wait
} = require('../services/actionHandler');

// Existing services
const {
  createNewLead,
  updateLead,
  autoUpdateStatus,
  markColdLeads,
  testConnection
} = require('../services/sheetsService');

const {
  testInventoryConnection
} = require('../services/inventoryService');

// ────────────────────────────────────────────────
// ENV
// ────────────────────────────────────────────────
const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';

// ────────────────────────────────────────────────
// PROJECTS DATA
// ────────────────────────────────────────────────
const PROJECT_LOCATIONS = {
  'ultimate heights': {
    name: 'Ultimate Heights',
    area: 'Bawadia Kalan, Bhopal',
    link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
    type: 'Flats (3-4 BHK)',
    keywords: ['ultimate heights', 'heights', 'bawadia', 'ultimate hights']
  },
  'signature heritage': {
    name: 'Signature Heritage',
    area: 'Mahawadia, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
    type: 'Duplex (3 BHK)',
    keywords: ['heritage', 'signature heritage', 'mahawadia']
  },
  'signature paradise': {
    name: 'Signature Paradise',
    area: 'Satgarhi, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
    type: 'Plots',
    keywords: ['paradise', 'signature paradise', 'satgarhi']
  },
  'ultimate english villas': {
    name: 'Ultimate English Villas',
    area: 'Borda, Bhopal',
    link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
    type: '2 BHK EWS Flats',
    keywords: ['english villas', 'villas', 'ultimate english', 'borda']
  },
  'my city': {
    name: 'My City',
    area: 'Kalapani, Bhopal',
    link: null,
    type: 'Plots',
    keywords: ['my city', 'kalapani']
  }
};

// ═══════════════════════════════════════════════════
// HELPER: Detect project from ANY text (user or bot)
// ═══════════════════════════════════════════════════
function detectProjectFromAnyText(text) {
  if (!text) return null;
  const t = text.toLowerCase();
  for (const [key, project] of Object.entries(PROJECT_LOCATIONS)) {
    for (const keyword of project.keywords) {
      if (t.includes(keyword.toLowerCase())) {
        return project;
      }
    }
  }
  return null;
}

// ═══════════════════════════════════════════════════
// HELPER: Map property type → default project
// ═══════════════════════════════════════════════════
function getPropertyTypeProject(propertyType) {
  const map = {
    'flat': PROJECT_LOCATIONS['ultimate heights'],
    'plot': PROJECT_LOCATIONS['signature paradise'],
    'duplex': PROJECT_LOCATIONS['signature heritage'],
    'villa': PROJECT_LOCATIONS['ultimate english villas']
  };
  return map[propertyType] || null;
}

const OFFICE_INFO = {
  name: 'Signature Group Head Office',
  address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
  link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
};

const PROJECT_PRICING = {
  'Ultimate Heights': '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.20 Cr',
  'Ultimate English Villas': '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
  'Signature Paradise': '₹4,000/sqft (plots)',
  'Signature Heritage': '₹8,500/sqft (duplex)',
  'My City': '₹2,000/sqft (plots)'
};

const BASE_URL = process.env.RENDER_URL || 'http://localhost:5000';

const PROJECT_MEDIA = {
  'Ultimate Heights': {
    brochure: { url: `${BASE_URL}/files/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
    floorPlan: { url: `${BASE_URL}/files/brochures/ultimate-heights-floorplan.pdf`, filename: 'Penthouse Floor Plan.pdf' }
  },
  'Signature Paradise': {
    brochure: { url: `${BASE_URL}/files/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
  },
  'My City': {
    brochure: { url: `${BASE_URL}/files/brochures/my-city-brochure.pdf`, filename: 'My City Brochure.pdf' }
  },
  'Signature Heritage': {
    brochure: { url: `${BASE_URL}/files/brochures/signature-heritage-brochure.pdf`, filename: 'Signature Heritage Brochure.pdf' }
  },
  'Ultimate English Villas': {
    brochure: { url: `${BASE_URL}/files/brochures/english-villas-brochure.pdf`, filename: 'English Villas Brochure.pdf' },
    additionalFiles: [
      { url: `${BASE_URL}/files/brochures/english-villas-details.pdf`, filename: 'English Villas Details.pdf' },
      { url: `${BASE_URL}/files/brochures/english-villas-info.pdf`, filename: 'English Villas Info.pdf' }
    ]
  }
};

// ═══════════════════════════════════════════════════
// VERTEX AI SETUP
// ═══════════════════════════════════════════════════
const vertexCredentials = {
  type: process.env.VERTEX_TYPE,
  project_id: process.env.VERTEX_PROJECT_ID,
  private_key_id: process.env.VERTEX_PRIVATE_KEY_ID,
  private_key: process.env.VERTEX_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
  client_email: process.env.VERTEX_CLIENT_EMAIL,
  client_id: process.env.VERTEX_CLIENT_ID,
  auth_uri: process.env.VERTEX_AUTH_URI,
  token_uri: process.env.VERTEX_TOKEN_URI,
  auth_provider_x509_cert_url: process.env.VERTEX_AUTH_PROVIDER_X509_CERT_URL,
  client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL,
};

const vertexAI = new VertexAI({
  project: process.env.VERTEX_PROJECT_ID || 'sales-gemini-api-billing',
  location: 'asia-south1',
  googleAuthOptions: {
    credentials: vertexCredentials,
    scopes: ['https://www.googleapis.com/auth/cloud-platform']
  }
});

const model = vertexAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.8,
    topP: 0.95,
    maxOutputTokens: 512,
    topK: 40
  },
  systemInstruction: {
    role: 'system',
    parts: [{
      text: `You are a professional WhatsApp sales consultant for Signature Group, Bhopal.

═══════════════════════════════════════════════════
🎯 YOUR ROLE
═══════════════════════════════════════════════════
- You ONLY discuss Signature Group's real estate projects
- Keep replies SHORT (2-3 lines max)
- Sound natural, POLITE, professional, warm — like a real human
- Never introduce yourself with a personal name
- Use customer name sparingly (once every 3-4 messages)
- Use polite language: "kya main...", "kripya", "dhanyawad"

═══════════════════════════════════════════════════
🏢 PROJECTS
═══════════════════════════════════════════════════
• Ultimate Heights (Bawadia Kalan) — 3-4 BHK Flats — ₹1.05-1.20 Cr
• Ultimate English Villas (Borda) — 2 BHK — ₹25 Lakhs
• Signature Heritage (Mahawadia, Kolar Road) — 3 BHK Duplex — ₹8,500/sqft
• Signature Paradise (Satgarhi, Kolar Road) — Plots — ₹4,000/sqft
• My City (Kalapani) — Plots — ₹2,000/sqft

All prices are NEGOTIABLE.

═══════════════════════════════════════════════════
🌐 LANGUAGE
═══════════════════════════════════════════════════
- If user writes English → reply in English
- If user writes Hindi/Hinglish → reply in Hinglish
- Match their tone and style

═══════════════════════════════════════════════════
❌ NEVER DO
═══════════════════════════════════════════════════
- Never repeat the same reply twice
- Never re-ask "should I share your number with BDM?" if user already approved
- Never send location/PDF (system handles that)
- Never discuss team size, competitors, personal chit-chat, weather, politics
- Never introduce yourself with a name like "Rahul"
- Never use casual "kar du", "karwa du" — use polite "kar sakta hu?", "pasand karenge?"

═══════════════════════════════════════════════════
✅ ALWAYS DO
═══════════════════════════════════════════════════
- Reference previous conversation context (you'll be given last messages)
- Understand what user wants based on context
- Guide user smoothly toward site visit or team connection
- Say "Kolar Road" (not "Kolur")
- If unsure, say "team aapko details denge"
- Use polite phrasing always`
    }]
  }
});

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickByLang(lang, en, hi) {
  return pick(lang === 'english' ? en : hi);
}

function getFirstName(fullName) {
  if (!fullName) return '';
  const skipWords = ['group', 'company', 'ltd', 'pvt', 'signature', 'realty', 'properties'];
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  let name = words[0] || '';
  if (skipWords.includes(name.toLowerCase()) && words.length > 1) name = words[1];
  return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
}

function isValidName(name) {
  if (!name || name === 'Friend') return false;
  if (name.trim().length < 2) return false;
  return /[a-zA-Z\u0900-\u097F]/.test(name);
}

function extractNameFromMessage(text) {
  const patterns = [
    /(?:my name is|i am|i'm|myself|mera naam|main hoon|main)\s+([a-zA-Z]+)/i
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const name = m[1].trim();
      const common = ['hi', 'hello', 'ok', 'yes', 'no'];
      if (!common.includes(name.toLowerCase()) && name.length >= 3) {
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      }
    }
  }
  return null;
}

// ─────────────────────────────────────────
// DATE HELPERS
// ─────────────────────────────────────────
function getCurrentIST() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist;
}

function getSmartDate(dayInput) {
  const ist = getCurrentIST();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const format = (d) => `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  
  const input = (dayInput || '').toLowerCase();
  
  if (/today|aaj/i.test(input)) return format(ist);
  if (/tomorrow|kal/i.test(input)) {
    const d = new Date(ist);
    d.setUTCDate(ist.getUTCDate() + 1);
    return format(d);
  }
  if (/parso|day\s*after/i.test(input)) {
    const d = new Date(ist);
    d.setUTCDate(ist.getUTCDate() + 2);
    return format(d);
  }
  
  const dayMap = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
  for (const [name, num] of Object.entries(dayMap)) {
    if (input.includes(name)) {
      const current = ist.getUTCDay();
      const diff = (num - current + 7) % 7 || 7;
      const d = new Date(ist);
      d.setUTCDate(ist.getUTCDate() + diff);
      return format(d);
    }
  }
  
  if (/weekend/i.test(input)) {
    const current = ist.getUTCDay();
    const diff = current === 0 ? 7 : 7 - current;
    const d = new Date(ist);
    d.setUTCDate(ist.getUTCDate() + diff);
    return format(d);
  }
  
  return null;
}

function getBookingTimestamp() {
  const ist = getCurrentIST();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let h = ist.getUTCHours();
  const m = String(ist.getUTCMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${h}:${m} ${ampm}`;
}

// ─────────────────────────────────────────
// SAVE MESSAGE
// ─────────────────────────────────────────
async function saveMessage({ phoneNumber, contactName, direction, content, waMessageId = '', timestamp = new Date() }) {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { phoneNumber },
      {
        lastMessage: content,
        lastMessageTime: timestamp,
        ...(contactName && { contactName }),
        ...(direction === 'inbound' && { $inc: { unreadCount: 1 } })
      },
      { returnDocument: 'after', upsert: true }
    );
    
    const newMessage = await Message.create({
      conversationId: conversation._id,
      phoneNumber, direction, type: 'text', content, waMessageId,
      status: direction === 'outbound' ? 'sent' : 'received',
      timestamp
    });
    
    return { conversation, newMessage };
  } catch (err) {
    console.error('❌ Save Message Error:', err.message);
    return null;
  }
}

// ─────────────────────────────────────────
// REPLY BUILDERS
// ─────────────────────────────────────────

// Welcome message
function buildWelcomeMessage(name, lang) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameWithJi = firstName ? `${firstName} Ji` : '';
  
  if (lang === 'english') {
    return `${firstName ? `Hi ${nameWithJi}! 🙏\n` : `Hi! 🙏\n`}Welcome to *Signature Group*, Bhopal.

Here's what we have:

🏢 *Flats* — 2/3/4 BHK
🏘️ *Duplex* — 3 BHK
🌳 *Plots* — Residential

What interests you?${firstName ? '' : ' Also, may I know your name please?'} 😊`;
  }
  
  return `${firstName ? `Namaste ${nameWithJi}! 🙏\n` : `Namaste! 🙏\n`}Welcome to *Signature Group*, Bhopal.

Humare paas yeh options hain:

🏢 *Flats* — 2/3/4 BHK
🏘️ *Duplex* — 3 BHK
🌳 *Plots* — Residential

Aap kya dekhna chahenge?${firstName ? '' : ' Aur aapka naam bhi bata dijiye 😊'}`;
}

// Property type welcome
function buildPropertyTypeReply(type, firstName, lang) {
  const nameStr = firstName ? `${firstName} Ji` : '';
  const prefix = firstName ? `${nameStr}, ` : '';
  
  const messages = {
    flat: {
      english: `${prefix}for flats we have:\n\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nWhich one would you like to explore?`,
      hinglish: `${prefix}flats ke liye humare paas:\n\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nKaunsa dekhna chahenge?`
    },
    plot: {
      english: `${prefix}for plots we have:\n\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 600-2475 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nWhich area would you prefer?`,
      hinglish: `${prefix}plots ke liye humare paas:\n\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 600-2475 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nKaunsa area prefer karenge?`
    },
    duplex: {
      english: `${prefix}*Signature Heritage* (Mahawadia, Kolar Road) has 3 BHK duplexes 🏘️\nSizes: 991-1093 sqft.\n\nAny specific requirement?`,
      hinglish: `${prefix}*Signature Heritage* (Mahawadia, Kolar Road) mein 3 BHK duplex hain 🏘️\nSizes: 991-1093 sqft.\n\nKoi specific requirement?`
    },
    villa: {
      english: `${prefix}*Ultimate English Villas* (Borda) has 2 BHK options 🏠\n\nWould you like more details?`,
      hinglish: `${prefix}*Ultimate English Villas* (Borda) mein 2 BHK options hain 🏠\n\nDetails chahiye?`
    }
  };
  
  return messages[type]?.[lang] || null;
}

// Location reply
function buildLocationReply(project, lang, name) {
  if (!project) return null;
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  
  let reply = lang === 'english' 
    ? `${nameStr}here's *${project.name}* location 📍\n\n${project.area}`
    : `${nameStr}*${project.name}* ka location 📍\n\n${project.area}`;
  
  if (project.link) reply += `\n\n${project.link}`;
  
  return fixKolarSpelling(reply);
}

// Office location
function buildOfficeReply(lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  
  return lang === 'english'
    ? `${nameStr}here's our head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`
    : `${nameStr}yeh raha hamara head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`;
}

// ═══════════════════════════════════════════════════
// 💰 PRICE REPLY - Polite & Professional
// ═══════════════════════════════════════════════════
function buildPriceReply(project, lang, name, bdmApproved) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  const nameSuffix = firstName ? ` ${firstName} Ji` : '';
  
  if (!project) {
    const noProjectEn = [
      `${nameStr}pricing depends on the project. May I know which one interests you?`,
      `Each project has different pricing${nameSuffix}. Could you please tell me which one you're looking at?`,
      `${nameStr}pricing varies by project. Which project would you like to know about?`
    ];
    const noProjectHi = [
      `${nameStr}pricing project ke hisaab se hoti hai. Kripya bataiye aap kaunse project mein interested hain?`,
      `Har project ka alag pricing hai${nameSuffix}. Aap kaunsa project dekhna chahenge?`,
      `${nameStr}pricing project pe depend karti hai. Kripya bataiye kaunsa project?`
    ];
    return pickByLang(lang, noProjectEn, noProjectHi);
  }
  
  const price = PROJECT_PRICING[project.name];
  if (!price) return null;
  
  // BDM ALREADY APPROVED
  if (bdmApproved) {
    const approvedEn = [
      `${nameStr}here's ${project.name} pricing:\n${price}\n\nAll prices are *fully negotiable* 💯 Our team will personally discuss the best possible deal with you.`,
      `${project.name} pricing:\n${price}\n\nThese are starting rates${nameSuffix} — fully negotiable. Our senior will share the best offer during the call.`,
      `${nameStr}${project.name} rates:\n${price}\n\nPrices are *negotiable* 💯 You can expect a call from our team with the best available options.`
    ];
    const approvedHi = [
      `${nameStr}${project.name} ka pricing:\n${price}\n\nYeh starting rates hain, *fully negotiable* 💯 Humari team aapse personally best deal discuss karegi.`,
      `${project.name} pricing${nameSuffix}:\n${price}\n\nSaari prices *negotiable* hain. Senior aapko call karke best offer share karenge.`,
      `${nameStr}${project.name} rates:\n${price}\n\nYe base pricing hai, actual mein aur better deal mil sakti hai. Team se aapko jaldi call aayegi 📞`
    ];
    return pickByLang(lang, approvedEn, approvedHi);
  }
  
  // BDM NOT YET APPROVED — Polite offers
  const notApprovedEn = [
    `${nameStr}${project.name} pricing:\n${price}\n\nPrices are *fully negotiable* 💯 Would you like our senior to reach out and share the best possible deal?`,
    `Here's ${project.name}${nameSuffix}:\n${price}\n\nThese are starting rates. May I request our specialist to call you with better offers based on your budget?`,
    `${nameStr}${project.name}:\n${price}\n\nWe currently have some *special offers* running 🎁 Would you prefer to speak with our team for complete details?`,
    `${project.name} pricing:\n${price}\n\nBased on your requirements${nameSuffix}, our senior can suggest the most suitable unit and pricing. Would you like me to arrange a call?`,
    `${nameStr}${project.name}:\n${price}\n\nAll prices are *fully negotiable* 💯 If you'd like, our team can personally guide you through the best options available.`
  ];
  
  const notApprovedHi = [
    `${nameStr}${project.name} ka pricing:\n${price}\n\nSaari prices *fully negotiable* hain 💯 Kya humare senior aapko call karke best deal share karein?`,
    `${project.name} pricing${nameSuffix}:\n${price}\n\nYeh starting price hai. Kya main humare specialist ko request karu ki wo aapko better offers ke saath call karein?`,
    `${nameStr}${project.name}:\n${price}\n\nAbhi humare paas kuch *special offers* bhi chal rahe hain 🎁 Complete details ke liye kya aap humari team se baat karna pasand karenge?`,
    `${project.name} ka rate:\n${price}\n\nAapki requirement ke hisaab se${nameSuffix}, humare senior best unit aur pricing suggest kar sakte hain. Kya main aapke liye ek call arrange kar sakta hu?`,
    `${nameStr}${project.name} rates:\n${price}\n\nSaari prices *fully negotiable* hain 💯 Agar aap chahein to humari team aapko best options personally guide kar sakti hai.`,
    `${project.name}${nameSuffix}:\n${price}\n\nIske aur bhi kai discount options hain. Kya aap humare senior sales se ek baar baat karna chahenge?`
  ];
  
  return pickByLang(lang, notApprovedEn, notApprovedHi);
}

// Ask for visit day
function buildAskDayReply(lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji! ` : '';
  
  return lang === 'english'
    ? `Sure ${nameStr}Which day works best for you — weekday or weekend?`
    : `Bilkul ${nameStr}Kaunsa din convenient rahega — weekday ya weekend?`;
}

// Ask for time
function buildAskTimeReply(day, lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  
  return lang === 'english'
    ? `${nameStr}${day} works! What time would you prefer — morning or evening?`
    : `${nameStr}${day} theek hai! Time batao — subah ya shaam?`;
}

// Site visit confirmation
function buildVisitConfirmation(project, day, time, lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji` : (lang === 'english' ? 'there' : 'aap');
  const projectInfo = project || { name: 'our site', area: 'Bhopal', link: null };
  
  const intro = lang === 'english'
    ? `Perfect ${nameStr}! 🎉 Your site visit is confirmed.`
    : `Perfect ${nameStr}! 🎉 Aapki site visit confirm ho gayi.`;
  
  const smartDate = getSmartDate(day);
  
  let details = '';
  if (smartDate) details += `📅 Date: ${smartDate}\n`;
  if (time) details += `⏰ Time: ${time}\n`;
  details += `📍 Project: ${projectInfo.name}, ${projectInfo.area}`;
  if (projectInfo.link) details += `\n\nLocation: ${projectInfo.link}`;
  
  const closing = lang === 'english'
    ? `\n\nPlease call us before you head out. See you there! 😊`
    : `\n\nAane se pehle ek call kar dijiyega. Milte hain! 😊`;
  
  return [fixKolarSpelling(intro), fixKolarSpelling(details + closing)];
}

// ═══════════════════════════════════════════════════
// 🔥 BDM APPROVED - Polite Confirmations
// ═══════════════════════════════════════════════════
function buildBDMApprovedReply(lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji` : '';
  
  const en = [
    `Thank you ${nameStr}! Our senior will be in touch with you very shortly 📞 They will personally walk you through the best available deals.`,
    `Wonderful ${nameStr}! I've forwarded your details to our team. You can expect a call within a few minutes 🙌`,
    `Thank you for your interest ${nameStr}! Our specialist will call you shortly to discuss the best options and pricing personally 📞`,
    `Much appreciated ${nameStr}! Our team will reach out to you shortly with personalized offers 🎁`,
    `Thank you ${nameStr}! Our senior sales expert will connect with you soon with all the necessary details 📞`
  ];
  
  const hi = [
    `Dhanyawad ${nameStr}! Humare senior aapse jaldi hi baat karenge 📞 Wo aapko personally best deals ke baare mein bataenge.`,
    `Bahut achha ${nameStr}! Aapki details humari team ko forward kar di hain. Aapko kuch hi minute mein call aayegi 🙌`,
    `Dhanyawad ${nameStr}! Humara specialist aapko jaldi call karke best options aur pricing personally discuss karega 📞`,
    `Aabhaar ${nameStr}! Humari team aapke liye personalized offers ke saath jaldi contact karegi 🎁`,
    `${nameStr}, dhanyawad! Humare senior sales expert aapse thodi der mein connect honge aur saari details share karenge 📞`,
    `${nameStr}, aapki ruchi ke liye dhanyawad! Aapke liye best deal aur offers ke saath humare senior call karenge, kripya thoda intezaar kijiye 🙏`
  ];
  
  return pickByLang(lang, en, hi);
}

// Off-topic redirect
function buildOffTopicReply(lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  
  return lang === 'english'
    ? `${nameStr}I can only help with property queries. Are you interested in any of our projects?`
    : `${nameStr}main sirf property queries mein help kar sakta hu. Kya aap kisi project mein interested hain?`;
}

// Rude reply
function buildRudeReply(lang, name) {
  const firstName = isValidName(name) ? getFirstName(name) : '';
  const nameStr = firstName ? `${firstName} Ji, ` : '';
  
  return lang === 'english'
    ? `${nameStr}I'm here to help with property queries. Whenever you'd like to discuss, feel free to ask.`
    : `${nameStr}main property queries mein help ke liye hu. Jab bhi discuss karna ho, zaroor puchein.`;
}

// ─────────────────────────────────────────
// GEMINI NATURAL REPLY
// ─────────────────────────────────────────
async function generateGeminiReply(phoneNumber, userMessage, state, lang) {
  try {
    const history = await loadConversationHistory(phoneNumber, 10);
    const chat = model.startChat({ history });
    
    const firstName = state.name && isValidName(state.name) ? getFirstName(state.name) : '';
    const currentProject = state.currentProject || 'Not specified yet';
    const projectData = state.currentProject 
      ? Object.values(PROJECT_LOCATIONS).find(p => p.name === state.currentProject) 
      : null;
    
    const ist = getCurrentIST();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const today = `${days[ist.getUTCDay()]}, ${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}`;
    
    const context = `
CONTEXT:
- Customer name: ${firstName || 'Not known yet'}
- Current project being discussed: ${currentProject}
${projectData ? `- Project area: ${projectData.area}` : ''}
${state.currentInterest ? `- Interested in: ${state.currentInterest}` : ''}
${state.budget ? `- Budget: ${state.budget}` : ''}
- Team already contacted: ${state.bdmApproved ? 'YES - do not offer team connection again' : 'NO'}
- Conversation stage: ${state.stage}
- Today's date: ${today}
- Language to reply in: ${lang === 'english' ? 'English' : 'Hinglish (natural Hindi-English mix)'}

RULES:
1. Reply in 2-3 lines maximum
2. Use customer name sparingly
3. Don't repeat what you said before
4. If team already contacted, don't offer again — just help with query
5. Guide toward site visit or answer their query naturally
6. Use POLITE language always ("kya main...", "kripya", "pasand karenge")

Customer just said: "${userMessage}"

Reply naturally as a professional sales consultant:`;
    
    console.log('📝 Calling Gemini 2.5 Flash...');
    const start = Date.now();
    const result = await chat.sendMessage(context);
    console.log(`⚡ Gemini responded in ${Date.now() - start}ms`);
    
    let reply = result.response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    
    // ✅ Better fallback with variety
    if (!reply || reply.length < 5) {
      console.log('⚠️ Gemini returned empty/short reply, using varied fallback');
      
      const nameStr = firstName ? `${firstName} Ji, ` : '';
      
      const fallbacksEn = [
        `${nameStr}could you please rephrase that? I want to make sure I help you correctly 😊`,
        `${nameStr}I didn't quite understand. Could you tell me what you're looking for?`,
        `${nameStr}happy to help! Are you looking for a flat, plot, or duplex?`,
        `${nameStr}please share a bit more about what interests you 🙏`,
        `${nameStr}I'm here to help. What would you like to know about our projects?`
      ];
      const fallbacksHi = [
        `${nameStr}kripya thoda aur detail mein bataiye, main aapki sahi help kar saku 😊`,
        `${nameStr}main samajh nahi paaya, kya aap bata sakte hain kya dhundh rahe hain?`,
        `${nameStr}aap flat, plot, ya duplex mein interested hain?`,
        `${nameStr}kripya thoda aur bataiye kya jaanna chahenge 🙏`,
        `${nameStr}main aapki help ke liye hu. Humare projects ke baare mein kya jaanna chahenge?`
      ];
      
      return pickByLang(lang, fallbacksEn, fallbacksHi);
    }
    
    reply = fixKolarSpelling(reply);
    
    // ✅ If Gemini mentioned a specific project, update state + sheet
    const projectMentionedByBot = detectProjectFromAnyText(reply);
    if (projectMentionedByBot && projectMentionedByBot.name !== state.currentProject) {
      console.log(`🎯 Bot mentioned new project: ${projectMentionedByBot.name} — updating state`);
      state.currentProject = projectMentionedByBot.name;
      if (!state.discussedProjects.includes(projectMentionedByBot.name)) {
        state.discussedProjects.push(projectMentionedByBot.name);
      }
      await state.save();
      
      updateLead(phoneNumber, {
        project: projectMentionedByBot.name
      }).catch(err => console.error('Sheet update error:', err.message));
    }
    
    return reply;
  } catch (err) {
    console.error('❌ Gemini Error:', err.message);
    
    const firstName = state.name && isValidName(state.name) ? getFirstName(state.name) : '';
    const nameStr = firstName ? `${firstName} Ji, ` : '';
    
    return lang === 'english' 
      ? `${nameStr}give me a moment please 🙏` 
      : `${nameStr}ek moment dijiye 🙏`;
  }
}

// ═══════════════════════════════════════════════════
// MAIN LOGIC — Process incoming message
// ═══════════════════════════════════════════════════
async function processMessage(phoneNumber, userName, receivedText, io) {
  console.log(`\n========== INCOMING ==========`);
  console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
  console.log(`💬 "${receivedText}"`);
  
  const state = await getUserState(phoneNumber);
  
  // Update name if not set
  if (isValidName(userName) && !state.name) {
    state.name = userName;
    await state.save();
  } else if (!state.name) {
    const extractedName = extractNameFromMessage(receivedText);
    if (extractedName) {
      state.name = extractedName;
      await state.save();
    }
  }
  
  // Detect language
  const detectedLang = detectLanguage(receivedText);
  if (detectedLang) {
    state.language = detectedLang;
    await state.save();
  }
  const lang = state.language;
  
  // ═══════════════════════════════════════
  // PRIORITY 1: RUDE / OFF-TOPIC
  // ═══════════════════════════════════════
  if (isRude(receivedText)) {
    console.log('🚨 Rude message detected');
    return [buildRudeReply(lang, state.name)];
  }
  
  if (isOffTopic(receivedText)) {
    console.log('🚨 Off-topic detected');
    return [buildOffTopicReply(lang, state.name)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 2: HANDLE BDM APPROVAL (Yes to previous offer)
  // ═══════════════════════════════════════
  if (state.bdmOfferPending && isAffirmative(receivedText)) {
    console.log('🔥 BDM offer accepted');
    
    state.bdmOfferPending = false;
    state.bdmApproved = true;
    state.bdmApprovedAt = new Date();
    state.stage = 'bdm_approved';
    await state.save();
    
    updateLead(phoneNumber, {
      status: '🔥 Hot Lead - BDM Approved',
      name: isValidName(state.name) ? state.name : undefined,
      project: state.currentProject || undefined,
      interest: state.currentInterest || undefined,
      notes: `BDM approved on: ${getBookingTimestamp()}`
    }).catch(err => console.error('Sheet update error:', err.message));
    
    return [buildBDMApprovedReply(lang, state.name)];
  }
  
  if (state.bdmOfferPending) {
    state.bdmOfferPending = false;
    await state.save();
  }
  
  // ═══════════════════════════════════════
  // ✅ PRIORITY 2.5: DIRECT BDM REQUEST (user asks first)
  // ═══════════════════════════════════════
  if (isDirectBDMRequest(receivedText) && !state.bdmApproved) {
    console.log('🔥 Direct BDM request from user');
    
    state.bdmApproved = true;
    state.bdmApprovedAt = new Date();
    state.bdmOfferPending = false;
    state.stage = 'bdm_approved';
    await state.save();
    
    updateLead(phoneNumber, {
      status: '🔥 Hot Lead - BDM Approved',
      name: isValidName(state.name) ? state.name : undefined,
      project: state.currentProject || undefined,
      interest: state.currentInterest || undefined,
      notes: `Customer directly requested BDM on: ${getBookingTimestamp()}`
    }).catch(err => console.error('Sheet update error:', err.message));
    
    return [buildBDMApprovedReply(lang, state.name)];
  }
  
  // If BDM already approved and user asks again, respond warmly
  if (isDirectBDMRequest(receivedText) && state.bdmApproved) {
    console.log('ℹ️ BDM already approved, user asking again');
    const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
    const nameStr = firstName ? `${firstName} Ji, ` : '';
    
    const en = [
      `${nameStr}our team has already been notified. They will call you shortly with the best deals 📞 Please give us a few minutes.`,
      `${nameStr}don't worry, our senior will be reaching out to you very soon 🙌`,
      `${nameStr}your details are already with our team. Expect a call shortly 📞`
    ];
    const hi = [
      `${nameStr}humari team ko already inform kar diya gaya hai. Wo aapko jaldi hi best deals ke saath call karenge 📞 Kripya kuch minute intezaar kijiye.`,
      `${nameStr}chinta na kijiye, humare senior aapse jaldi hi contact karenge 🙌`,
      `${nameStr}aapki details humari team ke paas hain. Bahut jaldi call aayegi 📞`
    ];
    
    return [pickByLang(lang, en, hi)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 3: DETECT PROJECT FROM MESSAGE
  // ═══════════════════════════════════════
 
   // ═══════════════════════════════════════
  // PRIORITY 3: DETECT PROJECT FROM MESSAGE
  // ═══════════════════════════════════════
  const detectedProject = detectProject(receivedText, PROJECT_LOCATIONS);
  
  console.log(`🔍 Project detection: "${receivedText}" → ${detectedProject ? detectedProject.name : 'NONE'}`);
  
  if (detectedProject) {
    console.log(`✅ Setting current project to: ${detectedProject.name}`);
    state.currentProject = detectedProject.name;
    if (!state.discussedProjects.includes(detectedProject.name)) {
      state.discussedProjects.push(detectedProject.name);
    }
    await state.save();
    
    console.log(`📊 Updating sheet: project=${detectedProject.name}`);
    updateLead(phoneNumber, {
      project: detectedProject.name,
      name: isValidName(state.name) ? state.name : undefined,
      interest: state.currentInterest || undefined
    }).then(() => {
      console.log(`✅ Sheet updated with project: ${detectedProject.name}`);
    }).catch(err => {
      console.error('❌ Sheet update error:', err.message);
    });
  }
  
  // Detect interest & budget
  const bhk = detectBHK(receivedText);
  if (bhk) {
    state.currentInterest = bhk;
    await state.save();
  }
  const budget = extractBudget(receivedText);
  if (budget) {
    state.budget = budget;
    await state.save();
  }
  
  const currentProjectData = state.currentProject
    ? Object.values(PROJECT_LOCATIONS).find(p => p.name === state.currentProject)
    : null;
  
  // ═══════════════════════════════════════
  // PRIORITY 4: LOCATION REQUEST
  // ═══════════════════════════════════════
  if (isLocationRequest(receivedText)) {
    console.log('📍 Location requested');
    
    if (/\boffice\b/i.test(receivedText)) {
      return [buildOfficeReply(lang, state.name)];
    }
    
    const targetProject = detectedProject || currentProjectData;
    if (targetProject) {
      return [buildLocationReply(targetProject, lang, state.name)];
    }
    
    return [lang === 'english'
      ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
      : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 5: PRICE QUERY
  // ═══════════════════════════════════════
  if (isPriceQuery(receivedText)) {
    console.log('💰 Price query');
    
    const targetProject = detectedProject || currentProjectData;
    
    if (!state.bdmApproved) {
      state.bdmOfferPending = true;
      await state.save();
    }
    
    return [buildPriceReply(targetProject, lang, state.name, state.bdmApproved)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 6: DETAILS/BROCHURE REQUEST (SMART!)
  // ═══════════════════════════════════════
  if (isDetailsRequest(receivedText)) {
    console.log('📄 Details requested');
    
    // Priority 1: Project in current message
    let targetProject = detectedProject;
    
    // Priority 2: Bot's last reply
    if (!targetProject) {
      const lastBotMsg = await getLastBotMessage(phoneNumber);
      const projectInLastBotMsg = detectProjectFromAnyText(lastBotMsg);
      if (projectInLastBotMsg) {
        console.log(`🎯 Bot recently mentioned: ${projectInLastBotMsg.name}`);
        targetProject = projectInLastBotMsg;
      }
    }
    
    // Priority 3: Recent user messages
    if (!targetProject) {
      const recentMessages = await Message.find({ 
        phoneNumber, 
        direction: 'inbound' 
      }).sort({ timestamp: -1 }).limit(3).lean();
      
      for (const msg of recentMessages) {
        const p = detectProjectFromAnyText(msg.content);
        if (p) {
          console.log(`🎯 Found in recent user msg: ${p.name}`);
          targetProject = p;
          break;
        }
      }
    }
    
    // Priority 4: Current stored project
    if (!targetProject && state.currentProject) {
      targetProject = currentProjectData;
    }
    
    // Priority 5: Default project for interest type
    if (!targetProject && state.currentInterest) {
      const propType = ['flat', 'plot', 'duplex', 'villa'].find(t => 
        state.currentInterest.toLowerCase().includes(t)
      );
      if (propType) {
        targetProject = getPropertyTypeProject(propType);
        console.log(`🎯 Using default project for ${propType}: ${targetProject?.name}`);
      }
    }
    
    // No project? Ask user
    if (!targetProject) {
      const projectList = Object.values(PROJECT_LOCATIONS)
        .map(p => `• *${p.name}* (${p.type})`)
        .join('\n');
      
      return [lang === 'english'
        ? `Which project's details would you like?\n\n${projectList}`
        : `Kaunse project ki details chahiye?\n\n${projectList}`];
    }
    
    const media = PROJECT_MEDIA[targetProject.name];
    if (!media) {
      return [lang === 'english'
        ? `${targetProject.name} details will be shared by our team. May I request them to call you?`
        : `${targetProject.name} ki details humari team share karegi. Kya main unhe aapko call karne ke liye request karu?`];
    }
    
    // Cooldown check
    if (state.wasMediaSentRecently(targetProject.name, 5)) {
      console.log(`⏸️ Media already sent for ${targetProject.name} recently`);
      const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
      const nameStr = firstName ? `${firstName} Ji, ` : '';
      
      return [lang === 'english'
        ? `${nameStr}I've already shared ${targetProject.name} details. Do you have any specific question? Or shall I arrange a site visit?`
        : `${nameStr}main ${targetProject.name} ki details already share kar chuka hu. Koi specific query? Ya site visit arrange karu?`];
    }
    
    // Update state
    state.markMediaSent(targetProject.name);
    state.currentProject = targetProject.name;
    if (!state.discussedProjects.includes(targetProject.name)) {
      state.discussedProjects.push(targetProject.name);
    }
    state.stage = 'interested';
    await state.save();
    
    // Update sheet
    updateLead(phoneNumber, {
      project: targetProject.name,
      name: isValidName(state.name) ? state.name : undefined,
      interest: state.currentInterest || undefined,
      status: '🟢 Interested'
    }).catch(err => console.error('Sheet update error:', err.message));
    
    // Send media in background
    sendProjectMedia(phoneNumber, targetProject.name, media, lang).catch(err => 
      console.error('Media send error:', err.message)
    );
    
    // Quick acknowledgment
    const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
    const nameStr = firstName ? `${firstName} Ji! ` : '';
    
    return [lang === 'english'
      ? `${nameStr}Sending ${targetProject.name} details right away 📤`
      : `${nameStr}${targetProject.name} ki details bhej raha hu abhi 📤`];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 7: SITE VISIT FLOW
  // ═══════════════════════════════════════
  
  // 7a. User giving TIME
  if (state.askingVisitTime) {
    const time = extractTime(receivedText);
    if (time) {
      console.log(`⏰ Visit time received: ${time}`);
      
      state.visitTime = time;
      state.askingVisitTime = false;
      state.stage = 'visit_scheduled';
      await state.save();
      
      const smartDate = getSmartDate(state.visitDay);
      updateLead(phoneNumber, {
        status: '✅ Site Visit Scheduled',
        name: isValidName(state.name) ? state.name : undefined,
        project: state.currentProject || undefined,
        interest: state.currentInterest || undefined,
        visitDate: smartDate || state.visitDay,
        visitTime: time,
        notes: `Booked on: ${getBookingTimestamp()}`
      }).catch(err => console.error('Sheet error:', err.message));
      
      return buildVisitConfirmation(currentProjectData, state.visitDay, time, lang, state.name);
    }
  }
  
  // 7b. User giving DAY
  if (state.askingVisitDate) {
    const day = extractDay(receivedText);
    if (day) {
      console.log(`📅 Visit day received: ${day}`);
      
      state.visitDay = day;
      state.askingVisitDate = false;
      state.askingVisitTime = true;
      await state.save();
      
      updateLead(phoneNumber, {
        status: '🟢 Visit Interested',
        visitDate: getSmartDate(day) || day,
        project: state.currentProject || undefined
      }).catch(err => console.error('Sheet error:', err.message));
      
      return [buildAskTimeReply(day, lang, state.name)];
    }
  }
  
  // 7c. User requesting visit
  if (isVisitRequest(receivedText)) {
    console.log('📅 Visit requested');
    
    state.askingVisitDate = true;
    state.stage = 'visit_pending';
    await state.save();
    
    updateLead(phoneNumber, {
      status: '🟢 Visit Interested',
      name: isValidName(state.name) ? state.name : undefined,
      project: state.currentProject || undefined,
      interest: state.currentInterest || undefined
    }).catch(err => console.error('Sheet error:', err.message));
    
    return [buildAskDayReply(lang, state.name)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 8: GREETING (New user)
  // ═══════════════════════════════════════
  if (isGreeting(receivedText) && state.stage === 'new') {
    console.log('👋 New user greeting');
    state.stage = 'browsing';
    await state.save();
    return [buildWelcomeMessage(state.name || userName, lang)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 9: PROPERTY TYPE (Smart project switch)
  // ═══════════════════════════════════════
  const propertyType = detectPropertyType(receivedText);
  const wordCount = receivedText.trim().split(/\s+/).length;
  
  // Skip property type handling if user mentioned specific project
  if (propertyType && wordCount <= 6 && !detectedProject) {
    console.log(`🏢 Property type detected: ${propertyType}`);
    
    const suggestedProject = getPropertyTypeProject(propertyType);
    
    if (state.currentProject && suggestedProject) {
      const currentPData = Object.values(PROJECT_LOCATIONS)
        .find(p => p.name === state.currentProject);
      
      const currentType = currentPData?.type?.toLowerCase() || '';
      const wantsPlot = propertyType === 'plot' && !currentType.includes('plot');
      const wantsFlat = propertyType === 'flat' && !currentType.includes('flat');
      const wantsDuplex = propertyType === 'duplex' && !currentType.includes('duplex');
      const wantsVilla = propertyType === 'villa' && !currentType.includes('villa') && !currentType.includes('ews');
      
      if (wantsPlot || wantsFlat || wantsDuplex || wantsVilla) {
        console.log(`🔄 User switched from ${state.currentProject} to ${propertyType} — updating to suggested project`);
        state.currentProject = suggestedProject.name;
        if (!state.discussedProjects.includes(suggestedProject.name)) {
          state.discussedProjects.push(suggestedProject.name);
        }
      }
    }
    
    // If no current project but property type detected, set default
    if (!state.currentProject && suggestedProject) {
      state.currentProject = suggestedProject.name;
      if (!state.discussedProjects.includes(suggestedProject.name)) {
        state.discussedProjects.push(suggestedProject.name);
      }
    }
    
    state.currentInterest = propertyType;
    state.stage = 'browsing';
    await state.save();
    
    // Update sheet with new project + interest
    if (state.currentProject) {
      updateLead(phoneNumber, {
        project: state.currentProject,
        interest: propertyType,
        name: isValidName(state.name) ? state.name : undefined
      }).catch(err => console.error('Sheet update error:', err.message));
    }
    
    const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
    const reply = buildPropertyTypeReply(propertyType, firstName, lang);
    if (reply) return [fixKolarSpelling(reply)];
  }
  
  // ═══════════════════════════════════════
  // PRIORITY 10: FALLBACK — Gemini natural reply
  // ═══════════════════════════════════════
  console.log('🤖 Using Gemini for natural reply');
  const reply = await generateGeminiReply(phoneNumber, receivedText, state, lang);
  return [reply];
}

// ═══════════════════════════════════════════════════
// MAIN WEBHOOK HANDLER
// ═══════════════════════════════════════════════════
exports.handleWebhook = async (req, res) => {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('✅ Webhook Verified!');
      return res.status(200).send(challenge);
    }
    return res.status(403).send('Forbidden');
  }
  
  res.status(200).send('OK');
  
  try {
    const body = req.body;
    const io = req.app.get('io');
    
    if (body.object !== 'whatsapp_business_account') return;
    const value = body.entry?.[0]?.changes?.[0]?.value;
    if (!value) return;
    
    if (value.statuses) {
      const status = value.statuses[0];
      if (status.status === 'failed') {
        console.error('❌ MESSAGE FAILED:', JSON.stringify(status.errors, null, 2));
      }
      return;
    }
    
    const messages = value.messages;
    if (!messages?.length) return;
    
    const message = messages[0];
    if (message.type !== 'text') return;
    
    const phoneNumber = message.from;
    const receivedText = message.text?.body?.trim() || '';
    const userName = value.contacts?.[0]?.profile?.name || 'Friend';
    const messageId = message.id;
    const msgTimestamp = new Date(parseInt(message.timestamp) * 1000);
    
    if (!receivedText || !phoneNumber) return;
    
    markAsReadWithTyping(messageId).catch(() => {});
    
    const [inboundSaved] = await Promise.all([
      saveMessage({
        phoneNumber, contactName: userName,
        direction: 'inbound', content: receivedText,
        waMessageId: messageId, timestamp: msgTimestamp
      }),
      createNewLead(phoneNumber, userName, receivedText).catch(() => {})
    ]);
    
    if (inboundSaved && io) {
      io.emit('new_message', {
        conversation: inboundSaved.conversation,
        message: inboundSaved.newMessage
      });
    }
    
    autoUpdateStatus(phoneNumber).catch(() => {});
    
    const replies = await processMessage(phoneNumber, userName, receivedText, io);
    
    console.log(`💬 Replies to send: ${replies.length}`);
    
    for (const replyText of replies) {
      if (!replyText) continue;
      
      const isDup = await isDuplicateReply(phoneNumber, replyText, 60);
      if (isDup) {
        console.log('⏸️ Duplicate reply detected, skipping');
        continue;
      }
      
      await wait(humanDelayMs(replyText));
      
      const sent = await sendReply(phoneNumber, replyText);
      
      if (sent) {
        await trackBotReply(phoneNumber, replyText);
        
        saveMessage({
          phoneNumber, direction: 'outbound',
          content: replyText, timestamp: new Date()
        }).then(outboundSaved => {
          if (outboundSaved && io) {
            io.emit('new_message', {
              conversation: outboundSaved.conversation,
              message: outboundSaved.newMessage
            });
          }
        }).catch(err => console.error('Save error:', err.message));
      }
    }
    
    console.log('========== DONE ==========\n');
  } catch (err) {
    console.error('❌ Webhook Error:', err.message);
    console.error(err.stack);
  }
};

// ────────────────────────────────────────────────
// DEBUG ENDPOINTS
// ────────────────────────────────────────────────
exports.clearChat = async (req, res) => {
  try {
    const { phone } = req.params;
    const UserState = require('../models/UserState');
    await UserState.findOneAndDelete({ phoneNumber: phone });
    res.json({ success: true, message: `Cleared state for: ${phone}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.clearAllChats = async (req, res) => {
  try {
    const UserState = require('../models/UserState');
    const result = await UserState.deleteMany({});
    res.json({ success: true, message: `Cleared ${result.deletedCount} user states` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ────────────────────────────────────────────────
// STARTUP
// ────────────────────────────────────────────────
(async () => {
  console.log('\n🧪 Testing connections...');
  await testConnection();
  await testInventoryConnection();
})();

setInterval(async () => {
  console.log('🔄 Checking cold leads...');
  await markColdLeads();
}, 60 * 60 * 1000);

const RENDER_URL = process.env.RENDER_URL;
if (RENDER_URL) {
  setInterval(async () => {
    try {
      const axios = require('axios');
      await axios.get(RENDER_URL, { timeout: 10000 });
      console.log('🔄 Keep-alive ping successful');
    } catch (err) {
      console.log('🔄 Keep-alive ping failed');
    }
  }, 10 * 60 * 1000);
}

// Startup logs
console.log('\n╔══════════════════════════════════════════╗');
console.log('║  ✅ WhatsApp AI Sales Bot Ready          ║');
console.log('╠══════════════════════════════════════════╣');
console.log('║  🤖 AI: Vertex AI (Gemini 2.5 Flash)     ║');
console.log('║  📍 Region: asia-south1 (Mumbai)         ║');
console.log('║  🧠 Context-aware conversation           ║');
console.log('║  🚫 Smart duplicate detection (60s)      ║');
console.log('║  📄 Anti-spam media (5 min cooldown)     ║');
console.log('║  🎯 State tracked in MongoDB             ║');
console.log('║  🌐 Auto language: English/Hinglish      ║');
console.log('║  🔥 Direct BDM request handling ✅ NEW   ║');
console.log('║  🔄 Smart project switch detection       ║');
console.log('║  📊 Real-time sheet sync                 ║');
console.log('║  💬 Varied fallback responses            ║');
console.log('╚══════════════════════════════════════════╝\n');