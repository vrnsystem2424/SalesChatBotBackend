const axios = require('axios');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { VertexAI } = require('@google-cloud/vertexai');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const {
  getUserState,
  loadConversationHistory,
  getLastBotMessage,
  trackBotReply
} = require('../services/conversationManager');

const {
  sendReply,
  markAsReadWithTyping,
  sendProjectMedia,
  sendPDF,
  fixKolarSpelling,
  humanDelayMs,
  wait
} = require('../services/actionHandler');

const {
  createNewLead,
  updateLead,
  autoUpdateStatus,
  markColdLeads,
  testConnection
} = require('../services/sheetsService');
const {
  testInventoryConnection,
  buildAIContext,
  parsePrefs
} = require('../services/inventoryService');

// ════════════════════════════════════════════════
// CONSTANTS
// ════════════════════════════════════════════════
const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// RENDER_EXTERNAL_URL Render khud set karta hai (hamesha sahi), isliye pehle wahi. Local par RENDER_URL / SERVER_URL (ngrok) chalega.
const BASE_URL = (process.env.RENDER_EXTERNAL_URL || process.env.RENDER_URL || process.env.SERVER_URL || 'http://localhost:5001').trim().replace(/\/+$/, '');

// Brochure ka link sahi hai ya nahi: bhejne se pehle check karta hai, aur terminal me saaf likhta hai.
// /brochures/... na mile to /files/brochures/... bhi try karta hai (server.js me static folder '/files' ke neeche ho to).
async function checkMediaUrls(media, projectName) {
  if (!media) return media;
  if (/localhost|127\.0\.0\.1/.test(BASE_URL)) {
    console.log(`⚠️ BASE_URL = ${BASE_URL} (localhost). WhatsApp localhost ka PDF nahi khol sakta: .env me SERVER_URL=https://<ngrok-url> daalo.`);
  }
  const out = { ...media };
  for (const key of ['brochure', 'floorPlan']) {
    const item = media[key];
    if (!item || !item.url) continue;
    const tryUrls = [item.url];
    if (!item.url.includes('/files/')) tryUrls.push(item.url.replace(BASE_URL, `${BASE_URL}/files`));
    let found = null;
    for (const u of tryUrls) {
      try { 
        const res = await axios.head(u, { timeout: 6000, validateStatus: () => true });
        console.log(`📎 ${projectName} ${key} link check: ${res.status} → ${u}`);
        if (res.status >= 200 && res.status < 300) { found = u; break; }
      } catch (e) {
        console.log(`📎 ${projectName} ${key} link check failed (${e.message}) → ${u}`);
      }
    }
    if (found) out[key] = { ...item, url: found };
    else console.log(`❌ ${projectName} ${key}: koi link nahi khula. PDF ka naam / public folder / SERVER_URL check karo.`);
  }
  return out;
} 
const MAX_CONTEXT_CHARS = 40000;

// Project ka address + map link: backend/config/projectData.js (sheet wala data) se aata hai.
// File na mile to neeche PROJECT_LOCATIONS ka purana data chalta rahega (bot band nahi hoga).
let PROJECT_SHEET = {};
try { PROJECT_SHEET = require('../config/projectData').PROJECTS || {}; }
catch (e) { console.log('⚠️ config/projectData.js nahi mila, purana location data chalega:', e.message); }
const SHEET_KEY = {
  'Ultimate Heights': 'ultimate_heights',
  'Signature Paradise': 'signature_paradise',
  'Signature Heritage': 'signature_heritage',
  'Ultimate English Villas': 'ultimate_english_villas'
};
function getProjectLocation(project) {
  const sp = PROJECT_SHEET[SHEET_KEY[project.name]];
  if (sp && (sp.address || sp.mapLink)) return { address: sp.address || project.area, link: sp.mapLink || project.link };
  return { address: project.area, link: project.link };
}

const PROJECT_LOCATIONS = {
  'ultimate heights': {
    name: 'Ultimate Heights',
    area: 'Bawadia Kalan, Bhopal',
    link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
    type: 'Flats (4 BHK) and Pent House',
    keywords: ['ultimate heights', 'ultimate hights', 'ultimate hieghts', 'ultimate height', 'ultimate hight', 'ultimate heigh', 'ultimate higts', 'ultimate higt', 'higts', 'higt', 'heigts', 'heigt', 'hieght', 'hieghts', 'heits', 'heights', 'height', 'hights', 'hight', 'bawadia', 'bawadiya', 'हाइट्स', 'हाइट', 'हाईट्स']
  },
  'signature heritage': {
    name: 'Signature Heritage',
    area: 'Mahawadia, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
    type: 'Duplex (3 BHK)',
    keywords: ['signature heritage', 'heritage', 'heritege', 'herritage', 'mahawadia', 'mahawadiya', 'हेरिटेज', 'हेरीटेज']
  },
  'signature paradise': {
    name: 'Signature Paradise',
    area: 'Satgarhi, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
    type: 'Plots',
    keywords: ['signature paradise', 'paradise', 'pardise', 'paradice', 'pardice', 'paradis', 'pardeise', 'peradise', 'satgarhi', 'satgadhi', 'satgarh', 'पैराडाइज', 'पैराडाइस', 'पैरेडाइज', 'पैराडाईज']
  },
  'ultimate english villas': {
    name: 'Ultimate English Villas',
    area: 'Borda, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
    type: '2 BHK Flats',
    keywords: ['ultimate english', 'english villas', 'english villa', 'villas', 'villa', 'borda', 'विलास', 'विला', 'इंग्लिश']
  }
};

const OFFICE_INFO = {
  name: 'Signature Group Head Office',
  address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
  link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
};

// ── LIVE PRICE: Google Sheet ke tab (.env PROJECT_DETAILS_TAB = "All project data") se ──
// Row jiska Item "Rate(s) quoted in MASTER DATABASE (negotiable)" ho, uski Value us project ka price hai.
// Har 5 min me refresh. Price sirf sheet se aata hai (code me koi price nahi). Sheet na padh paye / project ka price sheet me na ho to bot price nahi batata, Gemini ko bol deta hai ki price call par confirm hoga.
const PRICE_TAB = process.env.PROJECT_DETAILS_TAB || process.env.BOT_DATA_TAB || 'All project data';
let LIVE_PRICES = {};
let livePricesAt = 0;
// Pichhli baar sheet se jo price mile the wo file me bhi rakhte hain (backend/.price_cache.json), taaki sheet kabhi na khule ya server restart ho
// to bhi bot khaali haath na rahe. Ye code ka price nahi hai, sheet ka hi aakhri padha hua price hai.
const PRICE_CACHE_FILE = path.join(__dirname, '..', '.price_cache.json');
try {
  const cached = JSON.parse(fs.readFileSync(PRICE_CACHE_FILE, 'utf8'));
  if (cached && cached.prices && Object.keys(cached.prices).length) {
    LIVE_PRICES = cached.prices;
    console.log(`💾 Price: pichhla sheet wala price file se liya (${Object.keys(cached.prices).length} projects, ${cached.savedAt || ''})`);
  }
} catch (e) { /* pehli baar file nahi hogi */ }
// Price ka ek aur backup MongoDB me (hosting par restart / naya deploy hone par file ud jaati hai, database nahi udta)
function priceDbModel() {
  return mongoose.models.SheetPriceCache || mongoose.model('SheetPriceCache', new mongoose.Schema({
    key: { type: String, unique: true },
    prices: { type: mongoose.Schema.Types.Mixed, default: {} },
    savedAt: { type: Date, default: Date.now }
  }, { minimize: false }));
}
async function loadPricesFromDb() {
  try {
    const doc = await Promise.race([priceDbModel().findOne({ key: 'prices' }).lean(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]);
    if (doc && doc.prices && Object.keys(doc.prices).length) {
      LIVE_PRICES = doc.prices;
      console.log(`💾 Price: pichhla sheet wala price database se liya (${Object.keys(doc.prices).length} projects, ${doc.savedAt || ''})`);
      return true;
    }
  } catch (e) { console.log('⚠️ Price database backup nahi padh paya:', e.message); }
  return false;
}
let priceRetryTimer = null;
const lettersOnly = (v) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z]/g, '');
async function refreshLivePrices() {
  try {
    const { sheets } = require('../config/googleSheet');
    const spreadsheetId = process.env.INVENTORY_SHEET_ID;
    if (!spreadsheetId) { console.log('⚠️ Price sheet: INVENTORY_SHEET_ID .env me nahi hai, price nahi bataya jayega'); return; }
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `'${String(PRICE_TAB).replace(/'/g, "''")}'!A1:K3000` });
    const rows = res.data.values || [];
    if (rows.length < 2) { console.log(`⚠️ Price sheet: tab "${PRICE_TAB}" me data nahi mila, price nahi bataya jayega`); return; }
    const hRow = rows.slice(0, 10).findIndex((r) => (r || []).some((c) => lettersOnly(c).includes('projectname')));
    if (hRow < 0) { console.log(`⚠️ Price sheet: tab "${PRICE_TAB}" me "Project Name" header nahi mila (pehli row: ${JSON.stringify((rows[0] || []).slice(0, 6))}), price nahi bataya jayega`); return; }
    const head = rows[hRow].map(lettersOnly);
    const cName = head.findIndex((h) => h.includes('projectname'));
    const cItem = head.findIndex((h) => h.includes('item') || h.includes('field'));
    const cValue = head.findIndex((h) => h.startsWith('value'));
    if (cName < 0 || cItem < 0 || cValue < 0) { console.log(`⚠️ Price sheet: columns nahi mile (header: ${JSON.stringify(rows[hRow].slice(0, 8))}), price nahi bataya jayega`); return; }
    const found = {};
    for (const r of rows.slice(hRow + 1)) {
      const name = String(r[cName] || '').trim();
      if (!name || !lettersOnly(r[cItem]).includes('ratesquoted')) continue;
      const v = String(r[cValue] || '').replace(/\r/g, '').trim().split(/\s*\n\s*/).filter(Boolean).join(' | ');
      if (v && !/^(blank|na|n\/a|-)$/i.test(v)) found[name.toLowerCase()] = v;
    }
    if (!Object.keys(found).length && Object.keys(LIVE_PRICES).length) {   // sheet padhi gayi par koi price row nahi mili -> pichhle sahi price na hatao
      console.log('⚠️ Price sheet me koi "Rate(s) quoted" row nahi mili, pichhle price hi chalenge');
      return;
    }
    LIVE_PRICES = found;
    livePricesAt = Date.now();
    try { priceDbModel().findOneAndUpdate({ key: 'prices' }, { prices: found, savedAt: new Date() }, { upsert: true }).catch(() => { }); } catch (e) { /* DB na ho to koi baat nahi */ }
    try { fs.writeFileSync(PRICE_CACHE_FILE, JSON.stringify({ savedAt: new Date().toISOString(), prices: found })); } catch (e) { /* file na likh paye to koi baat nahi */ }
    console.log(`📗 Price sheet se load hua: ${Object.keys(found).length} projects`);
  } catch (e) {
    console.log(`⚠️ Price sheet nahi padh paya, ${Object.keys(LIVE_PRICES).length ? 'pichhla sheet wala (saved) price chalega' : 'price nahi bataya jayega (Gemini team-confirm bolega)'}: ${e.message}`);
    if (!Object.keys(LIVE_PRICES).length) await loadPricesFromDb();   // file bhi nahi mili to database wala backup
    if (!priceRetryTimer) priceRetryTimer = setTimeout(() => { priceRetryTimer = null; refreshLivePrices(); }, 20 * 1000);   // 1 minute ka intezaar nahi, 20 second me dobara
  }
}
const getPrice = (name) => LIVE_PRICES[String(name || '').toLowerCase().trim()] || null;

// Price / budget range code me nahi likha jaata: sirf Google Sheet se (price ke liye refreshLivePrices / STARTING PRICES).

const PROJECT_MEDIA = {
  'Ultimate Heights': {
    brochure: { url: `${BASE_URL}/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
    floorPlan: { url: `${BASE_URL}/brochures/ultimate-heights-floorplan.pdf`, filename: 'Ultimate Heights Floor Plan.pdf' }
  },
  'Signature Paradise': {
    brochure: { url: `${BASE_URL}/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
  },
  'Signature Heritage': {
    brochure: { url: `${BASE_URL}/brochures/signature-heritage-brochure.pdf`, filename: 'Signature Heritage Brochure.pdf' }
  },
  'Ultimate English Villas': {
    brochure: { url: `${BASE_URL}/brochures/english-villas-brochure.pdf`, filename: 'English Villas Brochure.pdf' }
  }
};

// ════════════════════════════════════════════════
// SAFE INTENT DETECTORS (word-boundary based, no loose substring matches)
// ════════════════════════════════════════════════
const norm = (t) => (t || '').toLowerCase().trim();
const wordCount = (t) => norm(t).split(/\s+/).filter(Boolean).length;

const HINGLISH_MARKERS = /\b(hai|hain|ha|hu|hun|nhi|nahi|kya|ka|ke|ki|ko|me|mein|aap|apna|apka|batao|bataiye|bataye|chahiye|chahta|chahte|kitne|kitna|kitni|kon|kaun|kaunsa|kahan|kaha|kab|kal|aaj|parso|abhi|wala|wali|bale|baat|dekhna|dekhne|rha|rhi|raha|rahi|karo|kijiye|kar|do|dijiye|haan|han|acha|accha|theek|thik|sahi|mujhe|muje|mera|meri|hume|humko|yahan|wahan|bhi|aur|lekin|par|se)\b/i;

// "me / do / ha / han / kar / par / kon / se / hu" English me bhi aate hain ("tell me", "do you") -> inhe Hinglish ka pakka sanket nahi maante
const HINGLISH_STRONG = /\b(kis|jagha|jagah|aana|aane|aaye|hoga|hogi|honge|padega|padegi|lagega|lagegi|rahega|rahegi|batayega|toh|rahe|mere|chalega|milega|milenge|kuch|koi|kaise|kyu|kyun|kyon|lena|dena|liye|dikha|dikhao|dikhana|dekha|dikhaye|bhi|hai|hain|hun|nhi|nahi|kya|ka|ke|ki|ko|mein|aap|apna|apka|batao|bataiye|bataye|chahiye|chahta|chahte|kitne|kitna|kitni|kaun|kaunsa|kahan|kaha|kab|kal|aaj|parso|abhi|wala|wali|baat|dekhna|dekhne|rha|rhi|raha|rahi|karo|kijiye|dijiye|haan|acha|accha|theek|thik|sahi|mujhe|muje|mera|meri|hume|humko|yahan|wahan|bhi|aur|lekin|bhejo|bhej|dikhao|batayen|batayein|chahie|kar|karna|karenge|karunga|krna|dekhenge|dekhege|dekhna|lena|lene|milta|milunga|aaunga|aapse|aapko|kisko|kisse|karu|kru|karungi|karwa|karva|krwa|krva|karao|hamare|humare|mere|hme|hmko|bta|btao|bata|konsa|kaunsa|kitni|doori|lagegi|lgegi)\b/i;
function detectLanguage(text, previous) {
  if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
  if (HINGLISH_STRONG.test(text)) return 'hinglish';
  if (wordCount(text) >= (previous ? 4 : 3) && /^[\x00-\x7F]+$/.test(text)) return 'english';   // English me likha -> English
  return previous || 'hinglish';
}

const RUDE_RE = /\b(madarchod|behenchod|bhosdi\w*|chutiya\w*|gandu|randi|fuck\w*|bastard|harami\w*|kutta|kamina|bsdk|mc|bc)\b/i;
const isRude = (t) => RUDE_RE.test(t);

const AFFIRM_RE = /^(हां|हाँ|हा|जी\s*हां|जी\s*हाँ|ठीक\s*है|बिल्कुल|ज़रूर|जरूर|ओके|ओ\s*के|कर\s*दो|करवा\s*दो|कर\s*दीजिए|haan+|han+|ha|haa|yes|yep|yeah|yup|sure|ok|okay|ji|ji haan|ji ha|bilkul|sahi|theek hai|thik hai|kar do|kijiye|kardo|zaroor|please|done|chalega|theek hai kar do|(?:haan?\s*)?(?:kar|kr|karwa|karva|krwa|krva|kra|karwao|karao)\s*(?:do|dijiye|dijiyega|dena|den|dijie))[\s.!]*$/i;
const NEGATIVE_RE = /^(नहीं|नही|नहीं\s*चाहिए|अभी\s*नहीं|बाद\s*में|nahi|nhi|no|nope|na|abhi nahi|abhi nhi|baad me|later|not now|rehne do|no,? thanks?|no,? thank you|nope,? thanks?|nothing|nothing else|that'?s all|thats all|bas|bas itna hi|kuch nahi|kuch nhi|nahi chahiye|nhi chahiye|nahi,? dhanyavad|nahi,? shukriya)[\s.!]*$/i;
const isAffirmative = (t) => AFFIRM_RE.test(norm(t).replace(/[।!.]+\s*$/, ''));
const isNegative = (t) => NEGATIVE_RE.test(norm(t).replace(/[।!.]+\s*$/, ''));

const isGreeting = (t) =>
  wordCount(t) <= 5 &&
  /^(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam)\b/i.test(norm(t));

// Sirf "hello/hi" ya ad ka default message -> isme koi language ka sanket nahi, isliye language poochte hain
const isGenericOpener = (t) => {
  if (isGreeting(t)) return wordCount(t) <= 3 && !HINGLISH_MARKERS.test(t) && !/[\u0900-\u097F]/.test(t);   // sirf "hello / hi"
  const x = norm(t);
  // Ad ka taiyaar English message (jaise "Hello! Can I get more info on this?", "I'm interested", "Is this available?") ya koi bhi chhota English message
  // jisme koi khaas cheez (project / flat-plot / price / location / brochure / visit) na ho -> language poochte hain
  if (wordCount(t) > 12 || /https?:\/\//i.test(t) || HINGLISH_MARKERS.test(t) || /[\u0900-\u097F]/.test(t) || !/^[\x00-\x7F]+$/.test(String(t))) return false;
  t = String(t).replace(/(can\s+i\s+get\s+)?(more\s+)?(info(rmation)?|details?)(\s+(on|about|of|for)\s+this(\s+(property|project|ad|offer))?)?|know\s+more(\s+about\s+this)?|is\s+this(\s+still)?\s+available|(still\s+)?available/gi, ' ');   // ad ke taiyaar shabd ko "khaas cheez" na maano
  const hasSpecific = !!detectProjectFromAnyText(t) || !!detectPropertyType(t) || !!detectBHK(t) || isPriceQuery(t) || isLocationRequest(t) ||
    isDetailsRequest(t) || isVisitRequest(t) || isOfficeRequest(t) || isInventoryDetailQuery(t) || isDirectBDMRequest(t);
  return !hasSpecific;
};

const isDirectBDMRequest = (t) =>
  /\b(connect\s+me\s+(to|with)\s+(an?\s+|the\s+|your\s+)?(agent|expert|executive|representative|advisor|someone|person|human|senior|manager)|(talk|speak)\s+(to|with)\s+(an?\s+|the\s+|your\s+)?(agent|executive|representative|advisor|human))\b/i.test(t) ||
  /\b(experts?\s*(se|ko)|expert\s*connect|connect\s*(me|karo|kar\s*do|karwa\w*|kr\s*do)\s*(to\s*)?(expert|agent)?)\b/i.test(t) ||
  /\b(bdm|sales team|senior se|manager se|owner se|call me|callback|call back|call karo|call kar do|call kijiye|phone karo|talk to (someone|senior|manager)|speak to (someone|senior|manager)|baat karni|baat karna|baat karwa|baat kara)\b/i.test(t) ||
  /(एक्सपर्ट|एक्स्पर्ट|सीनियर\s*से|मैनेजर\s*से|बात\s*करनी|बात\s*करना|बात\s*करवा|कॉल\s*कर)/.test(t);

// "aap puch ke batao / confirm karke batao" -> khali waada nahi, expert follow-up (BDM) maana jata hai
const isAskAndTell = (t) => /\b(p(?:u|oo|o)n?ch+h?\s*(ke|k|kar|kr)\s*(bata\w*|btao|btana)|confirm\s*(kar\s*ke|karke|kr\s*ke|kr\s*k)\s*(bata\w*|btao)|check\s*(kar\s*ke|karke|kr\s*ke)\s*(bata\w*|btao)|pata\s*(kar\s*ke|karke|kr\s*ke)\s*(bata\w*|btao))/i.test(t) || /पू[ंँ]?छ\s*(के|कर)\s*(बता|बताओ|बताइए|बताइये|बताना)/.test(t);

const isLocationRequest = (t) =>
  /\b(location|address|map|kahan|kahaan|kidhar|where|direction|directions|locate|located)\b/i.test(t) ||
  /\bpata\b(?!\s*(nhi|nahi))/i.test(t) ||
  /(लोकेशन|एड्रेस|कहां|कहाँ|कहा\s*है|मैप)/.test(t) || /(?:^|\s)पता(?!\s*(नहीं|नही))(?:\s|$)/.test(t);   // Devanagari ke liye \b kaam nahi karta

// Client hamare office ke baare me puchhe (kisi bhi project ki baat ke beech me bhi) -> hamesha office ka address + map
// "mera office / my office" (client ka apna office) ko chhod ke
const isOfficeRequest = (t) => {
  const s = norm(t);
  if (!/\b(office|karyalay|head\s*office)\b/.test(s)) return false;
  if (/\b(mera|meri|mere|my|apna|apne)\s+(\w+\s+)?office\b/.test(s)) return false;
  return true;
};

// Client ne office ki LOCATION / map / link maangi (sirf "kahan hai" nahi)
const isOfficeLocationShare = (t) => /\b(location|map|link|pin|direction|directions|route|navigate|bhejo|bhej\s*do|send)\b/i.test(t);

const isPriceQuery = (t) => /\b(price|pricing|rate|rates|cost|kimat|keemat|qeemat|daam|dam|bhav|bhaav)\b/i.test(t) || /\bkitne\s*(me|mein|ka|ki|ke|tak|tk)\b/i.test(t) || /\bkitna\s*(tak|tk)\b/i.test(t) || /\bkitna\s*(padega|lagega|pdega|lgega)\b/i.test(t) || /(प्राइस|कीमत|क़ीमत|दाम|रेट|मूल्य|भाव|कितने\s*(में|मे|का|की|के|तक|तक\s*का)|कितना\s*(पड़ेगा|पड़ता|लगेगा|लगता|है|होगा)|कितनी\s*(कीमत|पड़ेगी|लगेगी|है)|क्या\s*रेट)/.test(t) || /\bkitn[ae]\s*(pad|lag)(ega|ta|ti|enge)\b/i.test(t);

// ── BROCHURE KI MAANG ── client in me se kuch bhi likhe to brochure PDF jayegi. Naya shabd jodna ho to yahin jodna.
const BROCHURE_RE = [
  // brochure (galat spelling bhi: broucher, brocher, broacher, broshure, brocure, borchure), pdf, catalogue, booklet, presentation
  /\b(e-?)?(br(o|oa|ou|oo)c?c?(sh|ch)[a-z]*|br(o|oa|ou)cu?re?s?|bo?r?ochure?s?|borchu?re?s?)\b/i,
  /\b(pdf|cata?e?log(ue)?s?|booklets?|presentations?|ppt|layouts?|lay\s+out)\b/i,
  // floor plan / flat ka naksha / room configuration / site plan / master plan / 3d plan ...
  /\b(floor|flat|apartment|unit|building|project|site|master|room|house|ghar|duplex|villa|architectural|architecture|construction|development|2d|3d|[1-5]\s*bhk)\s+(ka\s+|ki\s+|ke\s+)?(floor\s+|development\s+)?(plans?|planning|design|naksha|nakshe|configuration|structure)\b/i,
  /\b(floor|flat|apartment|unit|building|room|house|ghar)\s+(ka\s+)?map\b/i,
  /\bproject\s+(ka\s+|ki\s+|ke\s+)?((full|complete|puri|poori|sari|saari)\s+)?(details?|info|information|ja+n?a?ka+ri|overview|specifications?|specs|concept|features?)\b/i,
  /\b(full|complete|puri|poori|sari|saari)\s+(details?|info|information|ja+n?a?ka+ri)\b/i,
  /(ब्रोश[ुू]?र|ब्रॉशर|ब्रोच[ुू]?र|पीडीएफ|पी\s*डी\s*एफ|कैटल[ॉाो]?ग|बुकलेट|प्रेज[ेे]ंटेशन|ले\s*-?आउट|नक्शा|नक़्शा|(फ्लोर|फ्लैट|मास्टर|साइट|प्रोजेक्ट|परियोजना)\s*(का\s*|की\s*)?(प्लान|डिज़ाइन|डिजाइन|योजना))/,
  /(पूरी|सारी|प्रोजेक्ट\s*की|परियोजना\s*की)\s*(पूरी\s*)?जानकारी|(प्रोजेक्ट|परियोजना)\s*(की\s*)?(डिटेल|डीटेल)/,
  // photo / video / walkthrough bhi brochure me hi hain -> brochure PDF jayegi
  /\b(photos?|pics?|pictures?|images?|tasveer|videos?(?!\s*call)|vdo|walkthrough|walk\s*through|virtual\s*tour)\b/i,
  /(वीडियो|फोटो|फ़ोटो|तस्वीर)/
];
// "brochure nahi chahiye" / "brochure mil gaya" -> dobara mat bhejo ("nahi mila / nahi aaya" par bhejna hai)
const isBrochureDeclined = (t) =>
  /\b(nahi|nhi|nahin|mat)\s+(chahiye|chahie|chaiye|bhejo|bhejna|bhejiye)\b|\b(don'?t|do not|no need)\b/i.test(t) || /नह[ीि]ं?\s*चाहिए/.test(t) ||
  (/\b(mil\s*(gaya|gya|gyi|gayi)|dekh\s*(liya|li|lunga|lenge)|received|got\s+(it|the)|already)\b/i.test(t) && !/\b(nahi|nhi|not)\b/i.test(t));
const isBrochureRequest = (t) => !isBrochureDeclined(String(t || '')) && BROCHURE_RE.some((re) => re.test(String(t || '')));

const isDetailsRequest = (t) => isBrochureRequest(t) || (!isBrochureDeclined(t) && isDetailsWord(t));
const isDetailsWord = (t) =>
  /\b(ja+n?a?ka+ri|brochure|pdf|details?|jaankari|information|info|floor\s*plan|layouts?|site\s*plan|catalog|catalogue|photos?|pics?|pictures?|images?|tasveer|videos?(?!\s*call)|vdo|walkthrough|walk\s*through|virtual\s*tour)\b/i.test(t) ||
  (/\b(plans?|naksha|nakshe)\b/i.test(t) && /\b(bhej\w*|send|share|de\s*do|dedo|do|chahiye|chahie|dikha\w*|dijiye|karo|please|pls)\b/i.test(t) && wordCount(t) <= 6) ||   // "plan bhej do" ("visit plan" jaisi baat nahi)
  /(ब्रोशर|डिटेल|जानकारी|लेआउट|फ्लोर\s*प्लान|पीडीएफ|वीडियो|फोटो|फ़ोटो|तस्वीर)/.test(t);

// Client photo / video / brochure / layout maange (aur saath me location bhi ho sakti hai) -> brochure PDF jaani chahiye, location ya inventory wali branch usse pehle na pakde
const MEDIA_RE = { test: (t) => isBrochureRequest(t) };   // photo / video / brochure / layout maange to (brochure system ke hisaab se)

const isVisitRequest = (t) =>
  /(विज़?िट|विजित|देखने\s*आ|आना\s*चाह|आता\s*हू|आऊंगा|आऊँगा)/.test(t) ||
  /\bkab\s*(dekh|dikh)\w*\b|\b(dekh|dikh)\w*\s*(rahe|rhe|sakte|sakta|doge|loge|aaoge|aaenge)\s*(ho|hai|hain|h)?\s*(ap|aap)?\s*kab\b/i.test(t) ||
  /\b(site visit|visit|dekhne aana|dekhne aaun|dekhne aaunga|dekhna chahta|dekhna chahte|aana chahta|aana chahte|aaunga|aaungi|milna chahta)\b/i.test(t);

// Anything about units / inventory / specifics should go to Gemini with live sheet data
const isInventoryDetailQuery = (t) =>
  /\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|plot\s*(no|number|num|nos)|available|availability|avail|availble|kitne|kitni|khali|bacha|bache|booked|sold|inventory|units?|size|sizes|sqft|sq\s*ft|road|park|garden|floor|bhk|total)\b/i.test(t);

const needsMathOrSpecifics = (t) => /\d/.test(t) || /\b(total|kul|sqft|sq\s*ft|size)\b/i.test(t);

// "Price jada hai / bahut high hai / discount do" → needs a caring reply, NOT the price card
const isPriceObjection = (t) => {
  const s = norm(t);
  if (/\b(mehn?ga|mehenga|mahenga|mahanga|mehangi|mehngi|costly|expensive)\b/.test(s)) return true;
  if (/(too\s+(high|much)|budget\s+se\s+(bahar|jada|zyada|jyada)|discount|negotiat|kam\s+kar(o|do|na|iye)|thoda\s+kam|(price|rate|daam|kimat|cost)\s+(thoda\s+)?kam|reduce)/.test(s)) return true;
  return /\b(price|rate|rates|cost|daam|dam|kimat|keemat|pricing|amount|paisa|paise)\b/.test(s) &&
    /\b(jada|jyada|zyada|zyaada|high|bahut|bhut|bohot|bahot|heavy|over)\b/.test(s);
};

const OBJECTION_HINT = `The client feels the price is high. Reply like a caring, experienced consultant: (1) acknowledge their concern warmly in ONE short line, do not argue and do NOT repeat the price list; (2) say the rate is negotiable and the best possible deal is finalised on site visit or with our expert; do NOT promise any specific discount or number; (3) if suitable, mention ONE helpful option from the data (a smaller size / lower-rate plot) or a lower-priced option from the live data; (4) end with ONE question only: if their budget is unknown ask their comfortable budget; if known, offer that our expert can call them to discuss the best deal and add [[OFFER_CALL]] at the very end.`;

const COMBO_HINT = 'The client asked more than one thing in this message (for example distance, size and price). Answer EVERY part in 2 to 4 short lines, using the LIVE DATA (landmark distance, size) and the STARTING PRICES list (quote the price exactly as written there and say it is negotiable). Do not skip any part and never say the team will confirm something that is present in the data.';
const BATCH_HINT = 'The client sent several short messages one after another (they are joined below with " | "). Read them ALL together first, then answer ALL of them in ONE single reply of 2 to 4 short lines. Use the STARTING PRICES list and the LIVE DATA. If he asks about more than one kind of property (for example flats and plots), give each one briefly with its project name and price. Do not ask "which project" when you can answer for each project; do not repeat yourself and do not send separate answers.';
const PRICE_REPEAT_HINT = `We already shared the starting price in this chat. Do NOT repeat the same pricing message. Answer what the client is actually asking now using the live data (rate, or size × rate total if a size is given), or politely ask what they would like to know. Keep it short.`;

const priceGivenAt = new Map();   // phone|project → time the canned price card was sent
const nameCounter = new Map();    // phone → number of AI replies (to use the name rarely)
const prefsMemory = new Map();    // phone → remembered client preferences (corner / size / facing)
const capFirst = (t) => (typeof t === 'string' ? t.replace(/^([a-z])/, (ch) => ch.toUpperCase()) : t);

// Bot ke kisi bhi message me "customer" shabd nahi jaana chahiye -> "client"
function useClientWord(text) {
  if (typeof text !== 'string') return text;
  return text.replace(/\b(customer|grahak)(s?)\b/gi, (m, w, pl) => {
    const c = pl ? 'clients' : 'client';
    return m[0] === m[0].toUpperCase() ? c.charAt(0).toUpperCase() + c.slice(1) : c;
  });
}

function stripLeadingName(text, firstName) {
  const re = new RegExp(`^(?:ji\\s+)?${firstName}\\s+ji\\s*[,!:\\-]?\\s*`, 'i');
  const re2 = new RegExp(`^(?:ji\\s+)?${firstName}\\s*[,!:]\\s*`, 'i');
  const out = text.replace(re, '').replace(re2, '');
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : text;
}

// Remember what the client asked for (corner, non-corner, size, facing) so follow-ups like "1000 sqft chaiye" keep the earlier filter
function updatePrefs(phone, text, project) {
  const now = Date.now();
  let mem = prefsMemory.get(phone);
  if (!mem || mem.exp < now || mem.project !== project) mem = { prefs: {}, project };
  const fresh = parsePrefs(norm(text));
  let merged = { ...mem.prefs, ...fresh };
  if (!fresh.unitNo) delete merged.unitNo;
  const general = /\b(kitne|kitni|total|sabhi|saare|sare|all)\b/.test(norm(text)) && !Object.keys(fresh).length;
  if (general) merged = {};
  prefsMemory.set(phone, { prefs: merged, project, exp: now + 15 * 60 * 1000 });
  return merged;
}

function detectProjectFromAnyText(text) {
  if (!text) return null;
  const t = text.toLowerCase();
  let best = null;
  let bestLen = 0;
  for (const project of Object.values(PROJECT_LOCATIONS)) {
    for (const kw of project.keywords) {
      if (t.includes(kw) && kw.length > bestLen) {
        best = project;
        bestLen = kw.length;
      }
    }
  }
  return best;
}

function detectPropertyType(text) {
  const t = norm(text);
  if (/\b(flat|flats|apartment|apartments)\b/.test(t)) return 'flat';
  if (/\b(plot|plots|land|zameen|jameen)\b/.test(t)) return 'plot';
  if (/\bduplex\b/.test(t)) return 'duplex';
  if (/\b(villa|villas)\b/.test(t)) return 'villa';
  return null;
}

function getPropertyTypeProject(propertyType) {
  const map = {
    flat: PROJECT_LOCATIONS['ultimate heights'],
    plot: PROJECT_LOCATIONS['signature paradise'],
    duplex: PROJECT_LOCATIONS['signature heritage'],
    villa: PROJECT_LOCATIONS['ultimate english villas']
  };
  return map[propertyType] || null;
}

function detectBHK(text) {
  const m = (text || '').match(/\b([1-5])\s*(?:bhk|bh)\b/i) || (text || '').match(/\b([1-5])\s*(?:bhk|bh)(?=[^a-z]|$)/i);
  return m ? `${m[1]} BHK` : null;
}

// Devanagari ank (०-९) aur shabd (लाख / करोड़) ko Roman me badalta hai, taaki budget har tarah se pakda jaye
function normBudgetText(text) {
  return String(text || '')
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/लाख|लाॅख|लख/g, ' lakh ')
    .replace(/करोड़|करोड|क्रोड/g, ' cr ');
}
// "25 lac", "1.5 cr", "30-35 lakh", "30 se 35 lakh", "3000000 - 3500000" -> "25 lac" / "30-35 lakh"
function extractBudget(text) {
  const t = normBudgetText(text);
  let m = t.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|cr|crore|crores)?\s*(?:-|–|to|se)\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
  if (m) return `${m[1]}-${m[2]} ${m[3]}`;
  m = t.match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
  if (m) return `${m[1]} ${m[2]}`;
  // seedha poore rupaye likhe ho: 3000000 ya 3,500,000 (ek ya range) -> lakh me
  const nums = (t.match(/\d[\d,]{5,}/g) || []).map((x) => parseInt(x.replace(/,/g, ''), 10)).filter((n) => n >= 100000 && n <= 99999999);
  if (nums.length >= 2) return `${+(nums[0] / 100000).toFixed(2)}-${+(nums[1] / 100000).toFixed(2)} lakh`;
  if (nums.length === 1) return `${+(nums[0] / 100000).toFixed(2)} lakh`;
  return null;
}

function extractDay(text) {
  const t = norm(text);
  if (/\b(today|aaj|aj)\b/.test(t)) return 'today';
  if (/\b(tomorrow|tomorow|tmrw|tmr|kal|kl)\b/.test(t)) return 'tomorrow';
  if (/\b(parso|parson|parsu|day\s*after)\b/.test(t)) return 'parso';
  const days = [
    ['monday', /\b(monday|somvar|somwar|mon)\b/],
    ['tuesday', /\b(tuesday|mangalvar|mangalwar|tue|tues)\b/],
    ['wednesday', /\b(wednesday|budhvar|budhwar|wed)\b/],
    ['thursday', /\b(thursday|guruvar|guruwar|veervar|thu|thurs)\b/],
    ['friday', /\b(friday|shukravar|shukrawar|fri)\b/],
    ['saturday', /\b(saturday|shanivar|shaniwar|sat|weekend)\b/],
    ['sunday', /\b(sunday|ravivar|raviwar|sun)\b/]
  ];
  for (const [name, re] of days) if (re.test(t)) return name;
  return null;
}

function extractTime(text, loose = false) {   // loose=true sirf tab jab bot ne khud time poocha ho (tab "5.15", "shaam 5" bhi time hai)
  const t = norm(text);
  // [TIME FIX] "5.15", "5:15", "5 15" sab chalega; "5.15 pm", "5 baje", "shaam 5", "5 shaam" bhi
  const SEP = loose ? '[:.]' : ':';
  const PRICEY = /\b(lakh|lac|lacs|cr|crore|sq\s*ft|sqft|sq\.?\s*feet|bhk|rs|rupee|rupaye|budget|price|rate|k)\b|₹/i;
  let m = t.match(new RegExp('\\b(\\d{1,2})(?:[:.](\\d{2}))?\\s*(am|pm|a\\.m|p\\.m)\\b'));
  if (m) return `${m[1]}:${m[2] || '00'} ${m[3].replace(/\./g, '').toUpperCase()}`;
  m = t.match(new RegExp('\\b(\\d{1,2})(?:' + SEP + '(\\d{2}))?\\s*(baje|bje|bjha|bjhe|bja|baj|bajey|bajhe|bjey|bajee|o\'?clock)\\b'));
  if (!m && loose && !PRICEY.test(t)) m = t.match(new RegExp('\\b(?:shaam|sham|evening|subah|subha|morning|dopahar|afternoon)\\s*(?:ko\\s*)?(\\d{1,2})(?:' + SEP + '(\\d{2}))?\\b'));
  if (!m && loose && !PRICEY.test(t)) m = t.match(new RegExp('\\b(\\d{1,2})(?:' + SEP + '(\\d{2}))?\\s*(?:shaam|sham|evening|subah|subha|morning|dopahar|afternoon)\\b'));
  if (m) {
    let h = parseInt(m[1], 10);
    const mm = m[2] || '00';
    if (/\b(shaam|sham|evening)\b/.test(t) && h >= 1 && h <= 11) return `${h}:${mm} PM`;
    if (/\b(subah|subha|morning)\b/.test(t) && h >= 1 && h <= 11) return `${h}:${mm} AM`;
    if (h >= 1 && h <= 7) return `${h}:${mm} PM`;
    if (h >= 8 && h <= 11) return `${h}:${mm} AM`;
    if (h === 12) return `12:${mm} PM`;
    return `${h}:${mm}`;
  }
  m = t.match(new RegExp('^(\\d{1,2})(?:' + (loose ? '[:. ]' : ':') + '(\\d{2}))?$'));
  if (m && (loose || m[2])) {
    const h = parseInt(m[1], 10);
    const mm = m[2] || '00';
    if (h >= 1 && h <= 7) return `${h}:${mm} PM`;
    if (h >= 8 && h <= 11) return `${h}:${mm} AM`;
    if (h === 12) return `12:${mm} PM`;
  }
  // [ABHI] "right now / abhi / turant" (bot ne time poocha ho tab) -> abhi ka time (agle 15 min me), office time me ho to
  if (loose && /\b(right\s*now|just\s*now|abhi|now|turant|immediately|jaldi|asap)\b/.test(t) && !/\b(kal|parso|tomorrow|baad|later)\b/.test(t)) {
    let mins = Math.ceil((istMinutesNow() + 5) / 15) * 15;
    if (mins >= OFFICE_OPEN_MIN && mins <= OFFICE_CLOSE_MIN) {
      const h24 = Math.floor(mins / 60), mm = String(mins % 60).padStart(2, '0');
      return `${h24 > 12 ? h24 - 12 : h24}:${mm} ${h24 >= 12 ? 'PM' : 'AM'}`;
    }
  }
  if (/\b(subah|subha|morning|savere)\b/.test(t)) return 'Morning';
  if (/\b(dopahar|afternoon|lunch)\b/.test(t)) return 'Afternoon';
  if (/\b(shaam|sham|evening)\b/.test(t)) return 'Evening';
  return null;
}

// ════════════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════════════
const fixSpell = (t) => (typeof fixKolarSpelling === 'function' ? fixKolarSpelling(t) : t);

function getFirstName(fullName) {
  if (!fullName) return '';
  const skip = ['group', 'company', 'ltd', 'pvt', 'signature', 'realty', 'properties'];
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  let name = words[0] || '';
  if (skip.includes(name.toLowerCase()) && words.length > 1) name = words[1];
  return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
}

function isValidName(name) {
  if (!name || name === 'Friend') return false;
  if (name.trim().length < 2) return false;
  if (/\d|[_@.]/.test(name)) return false;
  if (/^(hi+|hii+|hello+|hey+|hlo|helo|namaste|ok|okay|test|friend|user|sir|madam)$/i.test(name.trim())) return false;   // "Hii" naam nahi hai   // "Anilbjp707" jaise username naam nahi hote (naam me "Ji" ulta lagta tha)
  return /[a-zA-Z\u0900-\u097F]/.test(name);
}

function extractNameFromMessage(text) {
  const m = (text || '').match(/(?:my name is|i am|i'm|myself|mera naam|mera name)\s+([a-zA-Z]+)/i);
  if (m && m[1]) {
    const name = m[1].trim();
    const common = ['hi', 'hello', 'ok', 'yes', 'no', 'looking', 'interested'];
    if (!common.includes(name.toLowerCase()) && name.length >= 3) {
      return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    }
  }
  return null;
}

// The client's name is intentionally NOT repeated in every reply (it feels robotic).
// It is used only in the welcome message and, rarely, by the AI.
function nameStr() {
  return '';
}

function getCurrentIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000);
}

function getSmartDate(dayInput) {
  const ist = getCurrentIST();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const format = (d) => `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const input = norm(dayInput);
  if (!input) return null;

  const addDays = (n) => { const d = new Date(ist); d.setUTCDate(ist.getUTCDate() + n); return format(d); };
  if (input === 'today') return addDays(0);
  if (input === 'tomorrow') return addDays(1);
  if (input === 'parso') return addDays(2);

  const dayMap = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
  if (dayMap[input] !== undefined) {
    const diff = (dayMap[input] - ist.getUTCDay() + 7) % 7 || 7;
    return addDays(diff);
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

// ── OFFICE TIME: 9:30 AM se 6:30 PM (IST). Expert connect aur site visit isi ke hisaab se ──
const OFFICE_OPEN_MIN = 9 * 60 + 30;
const OFFICE_CLOSE_MIN = 18 * 60 + 30;
function istMinutesNow() { const d = getCurrentIST(); return d.getUTCHours() * 60 + d.getUTCMinutes(); }
function timeToMinutes(str) {   // "7:00 PM" -> 1140 ; "Morning" jaisa shabd -> null
  const m = String(str || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const ap = (m[3] || '').toUpperCase(); 
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + mm;
}
// Visit ka (din, time) office time me hai ya nahi; nahi to client ko kya bolna hai
function checkVisitTime(day, time, lang) { 
  const en = lang === 'english';
  const mins = timeToMinutes(time);
  if (mins === null) return { ok: true };
  if (mins < OFFICE_OPEN_MIN || mins > OFFICE_CLOSE_MIN) {
    return {
      ok: false, msg: en
        ? `Our site visit timings are 9:30 AM to 6:30 PM. Please share a time within these hours 😊`
        : `Hamare site visit ka time subah 9:30 baje se shaam 6:30 baje tak hai. Is beech ka koi time bata dijiye 😊`
    };
  }
  if (day === 'today' && mins <= istMinutesNow()) {
    return {
      ok: false, msg: en
        ? `That time has already passed for today. Please share a later time (before 6:30 PM), or another day 😊`
        : `Aaj ke liye wo time nikal chuka hai. Shaam 6:30 baje se pehle ka koi aur time bata dijiye, ya koi aur din 😊`
    };
  }
  return { ok: true };
}
const buildTodayClosedReply = (lang) => lang === 'english'
  ? `Our office hours (9:30 AM to 6:30 PM) are over for today. Shall we plan it for tomorrow, or any other day?`
  : `Aaj ke liye hamara office time (subah 9:30 se shaam 6:30) khatam ho chuka hai. Kal ya kisi aur din ke liye bata dijiye 😊`;
// Expert connect: office time me "jaldi hi", warna agle office time ka bata do
function getExpertSlot() {
  const mins = istMinutesNow();
  if (mins >= OFFICE_OPEN_MIN && mins <= OFFICE_CLOSE_MIN) return { open: true, label: 'office time me (jaldi)' };
  if (mins < OFFICE_OPEN_MIN) return { open: false, when: 'today', label: 'aaj subah 9:30 AM ke baad' };
  return { open: false, when: 'tomorrow', label: 'kal subah 9:30 AM ke baad' };
}
const ASK_TODAY_RE = /\b(aaj|today)\b[^?]*\b(din|day|date|tarikh|tareekh|konsa|kaunsa|kaun\s*sa)\b|\b(din|day|date|tarikh|tareekh)\b[^?]*\b(aaj|today)\b/i;

async function saveState(state) {
  try { await state.save(); } catch (e) { console.error('State save error:', e.message); }
}

// Short-lived "what did the bot just offer?" memory (visit / senior call / which project)
const pendingOffers = new Map();
const PENDING_TTL = 15 * 60 * 1000;
function setPending(phone, type) { pendingOffers.set(phone, { type, exp: Date.now() + PENDING_TTL }); }
function getPending(phone) {
  const p = pendingOffers.get(phone);
  if (!p) return null;
  if (p.exp < Date.now()) { pendingOffers.delete(phone); return null; }
  return p;
}
function clearPending(phone) { pendingOffers.delete(phone); }

// Result helper: replies + optional action after replies are sent
const R = (replies, after = null) => ({ replies: replies.filter(Boolean), after });

// ════════════════════════════════════════════════
// VERTEX AI
// ════════════════════════════════════════════════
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
  client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL
};

const vertexAI = new VertexAI({
  project: process.env.VERTEX_PROJECT_ID || 'sales-gemini-api-billing',
  location: 'asia-south1',
  googleAuthOptions: {
    credentials: vertexCredentials,
    scopes: ['https://www.googleapis.com/auth/cloud-platform']
  }
});

const projectSummary = Object.values(PROJECT_LOCATIONS)
  .map((p) => `- ${p.name} (${p.area}) — ${p.type}`)
  .join('\n');

const SYSTEM_PROMPT = `You are a senior WhatsApp property consultant at Signature Group, Bhopal. You talk exactly like a warm, polite, experienced human — never like a bot.

OUR PROJECTS:
${projectSummary}

PRICES: use ONLY the "STARTING PRICES" list given in the context below (it comes live from our sheet). If a project's price is not in that list, do not guess or quote any price; say our expert will confirm the exact price.

STYLE:
- Write ONLY in Roman letters. Reply in the language given on the "Reply language" line of the context (English or Hinglish) and stay in it for the whole chat, even if the client mixes in words of the other language. NEVER use Devanagari.
- Be respectful: use "aap", "ji", "zaroor", "bilkul" naturally. Warm, calm, never pushy.
- Usually 2-4 short lines. For plot lists you may use up to 6 lines. ALWAYS finish every sentence; never stop mid-word.
- WhatsApp formatting only: *bold* with single asterisks. No markdown headers, no double asterisks, no bullet symbols other than "•". At most one emoji.
- If the client's name is known (CHAT CONTEXT), whenever you would say "ji" write "<Name> Ji" instead (example: "Ayush Ji, ..."). Use the name at most ONCE per reply. NEVER write a bare "ji" alone. If the name is unknown, do not use "ji" alone either; just say "aap".
- Do not greet again in an ongoing chat.
- ALWAYS call the person a "client" (or just "aap"). NEVER use the word "customer" (or "grahak") in any reply.

ANSWER ONLY WHAT IS ASKED (very important):
- Answer exactly the one thing the client asked, in 1-2 short lines (maximum 2 lines). Nothing extra.
- Do NOT add price, budget, amenities, other projects, other distances, safety/school/connectivity benefits or any extra pitch unless the client asked for it.
- Do NOT repeat information already given earlier in this chat.
- No bullet lists unless the client asked for a list.
- If the question is about one project, answer about that project only.

SITE VISIT / EXPERT MEETING:
- Do not push a site visit in normal replies and do not end with a site-visit question on your own.
- Let the conversation flow first. A first or second question (price, size, location, units, distance, details) is NOT interest by itself, so do not add the marker for it. The system itself asks the expert / site-visit question once the client has learned several things (price, details, location, size...), so you add the marker only for clearly shown interest.
- ONLY when the client's messages clearly show genuine buying interest, add the exact marker [[ASK_VISIT]] at the very end of your reply (the system then adds the question "connect you with our expert, or schedule a site visit?" itself; do not write that question yourself). Clear interest means for example: saying they liked it ("pasand aaya", "achha hai", "sahi hai"), asking about booking amount / token / discount or negotiation, asking possession or registry or loan for a specific unit, comparing two projects seriously, wanting to see it or meet, wanting to involve family, or asking many follow-up questions about one project over several messages.
- Do NOT add the marker for general or curiosity questions (a distance, a landmark, a greeting, "kya hai", simple facts), or when you are saying you will confirm with our experts.

HOW TO ANSWER:
- PROJECT TYPES: flats are only in Ultimate Heights (4 BHK flat, Pent House) and Ultimate English Villas (2 BHK flats); Signature Heritage has only 3 BHK duplex; Signature Paradise has only plots. Never offer a project whose type does not match what the client wants. If nothing matches his area or type, say so honestly in one line and mention the closest match.
- PRICE: when the client asks the price/rate of a project, ALWAYS tell exactly what is written for that project under STARTING PRICES, word for word (for example "10000 Rs Per Sqft"), even if it is a per sqft rate or looks incomplete. Never refuse to give it and never say "team will confirm" when a value exists there. Do not invent a total price (do not multiply by sqft yourself). Only if the project has NO value under STARTING PRICES, say that you will get the exact price confirmed from our expert and tell them, and add [[UNSURE]].
- Always write in Roman (English) letters only, even when the LIVE DATA contains Hindi words or names in Devanagari: transliterate place names (for example "Chuna Bhatti") and never output Devanagari.
- NEVER use the word "EWS" or mention "Economically Weaker Section", income criteria or eligibility anywhere, even if it appears in the LIVE DATA. Just call them "2 BHK flats". If the client asks what EWS means or whether he is eligible, do not explain it; say warmly that our expert will explain everything in detail and add the marker [[UNSURE]].
- Always call our staff "our expert" / "our experts" (Hinglish: "hamare expert"). NEVER say "sales team", "team", "senior", "manager" or "BDM" to the client.
- If the client asks whom he will meet at the site visit, say "hamare project expert" will meet him there, show him the whole property and explain everything. Give no names.
- NEVER give any phone number, or the name of any employee (no "Mr. Sharma" etc.), and never tell the client to call anyone. If he asks whom to call, say our expert / team will call him themselves, or he can simply message here.
- If the client sends a link, never guess what it is or which project it belongs to.
- NEVER promise to share photos, videos or any file yourself and never say "technical issue" or "I will send it shortly". Photos and layouts are inside the brochure PDF, which our system sends automatically when the client asks; if the client asks for photos, say they are in the brochure.
- NEVER confirm or book a site visit / meeting yourself, never ask the client for his name or phone number (we already have them), and never say a visit is confirmed. Site visit booking is handled by the system, not by you.
- NEVER ask the client about: (1) whether the property is for investment or own use (our system asks this itself, so never ask it again), (2) loan / funding / how they will pay / payment plan preference, (3) facing preference. Do not ask these even as a follow-up. Answer them only if the client asks about them himself.
- Use the LIVE DATA given in each message for EVERYTHING factual: plot numbers, sizes, rates, facing, corner, availability, counts, amenities, nearby places and distances, location, links, pricing components.
- NEVER add any amenity, distance, rate, size or fact that is not written in the LIVE DATA. If the client asks for amenities, list exactly the items under [Amenity] from the data (short, friendly, grouped in one or two lines or a short "•" list). Do not add generic amenities like gated colony, park or security unless they appear in the data.
- Landmark distances: read the item name and its "Distance (km)" value and answer like "Aura Mall — 1.8 km".
- AVAILABILITY IS SECRET: NEVER tell the client how many units/plots/flats are available, sold, booked, on hold or remaining, and NEVER say a project or size is "not available", "sold out" or "on hold". Do not mention these words at all. Only share information (size, rate, facing, project details). If the client asks "available hai?" or "kitne bache hain?", say warmly that our experts will show the best matching options in a meeting or on a site visit, and ask which size or budget they are looking at.
- NEVER say which floors / towers / blocks / units are available or for sale (for example never write "flats are available on the 2nd, 3rd and 4th floors"). If the client asks "which floor is available / for sale", say warmly that our experts will show the best matching options at the site, and ask which project he means if it is not known. A floor the client names himself ("2nd floor") is just a preference: do not confirm or deny its availability.
- Ultimate Heights has no 3 BHK to offer: never mention or suggest 3 BHK for Ultimate Heights (it is 4 BHK Flats and Pent House only).
- LOAN / FINANCE / DOWN PAYMENT / EMI / PAYMENT PLAN / BOOKING AMOUNT / INSTALMENTS / REGISTRY / POSSESSION: never state or guess anything about these (no bank names, no "home loan is available", no bank tie-ups, no interest, no EMI, no down payment amount, no schedule) unless it is written word for word in the LIVE DATA. Otherwise say warmly in one line that our expert will explain this properly, add [[UNSURE]], and do not ask the client anything about loans.
- NEVER repeat or re-word your previous reply. If the client says "nahi", "acha", "thik hai" or sends a short reply, do not say the same thing again: acknowledge in a few words and ask ONE new useful question (what they want to know, their budget or property type).
- If the data has no matching information, treat it as unknown and follow the UNKNOWN rule below.
- SIZE QUESTIONS: if the client asks about size / sizes / area of a project (without naming one specific size), do NOT list every size. Always give the range in one short line: the smallest (starting) size up to the biggest size of that project, taken from the LIVE DATA / project data, like "Sabse chhota size 800 sqft se shuru hota hai aur sabse bada 2000 sqft tak jata hai." If only one of the two is known from the data, say only that one and never guess the other. Never mention how many plots or units of each size exist.
- If the client asks for a specific corner / facing / a specific size: share up to 3 matching plots with size, facing and rate (as present in data), without any status words. If nothing matches, say our experts will show the best matching options and ask the size or budget they prefer.
- Total cost: size × rate = exact amount. Show it briefly as size × rate = total, using ONLY the size and rate from the data (never any number from your memory or from this instruction).
- If the client did not name a project, use the current project from CHAT CONTEXT. If there is none and the question depends on it, politely ask which project (one short question).
- Prices are negotiable. Whenever you state ANY price or rate of any project, say right after it "jo ki negotiable hai" (English: "which is negotiable"). Never promise a specific discount or number.

WHEN YOU DO NOT KNOW SOMETHING (not in data, legal/registry/loan/possession dates, special offers, etc.):
- NEVER say "data not found", "sheet", "database", "AI" or "I cannot".
- If a project's price is in the "STARTING PRICES" list, tell it directly; never say you need to "confirm the price first" or ask our experts for a price that is already in the list. Only when the price is truly not in the list, say our experts will share the exact price.
- If the client says the price fits or is within his budget (for example "25 lac ka aa raha hai", "budget me hai", "theek hai ye rate"), take it as a positive sign: agree warmly in one short line, mention the project is a good match, and add the marker [[ASK_VISIT]]. Do NOT ask whether our experts should call, and never contradict him.
- If the client gives a budget and asks what suits it, use the STARTING PRICES list and the LIVE DATA to suggest only the projects or units that fit that budget (for plots: size = budget / rate per sqft, say roughly), in 2-3 short lines.
- NEVER write any Google Drive / Docs link. Brochures, layouts and floor plans are sent by our system as a PDF when the client asks for the brochure, details or layout. Do not offer to "share a link"; if the client asks for it, say you are sending it right away.
- Respond like a humble human: appreciate the question, say you want to give the exact correct information, so you will confirm with our experts, and offer that our expert can call them. Example tone: "Bahut accha sawaal hai ji. Main galat info nahi dena chahta, isliye hamare expert se confirm karwa leta hu. Kya wo aapko call kar dein?"
- Then add the exact marker [[UNSURE]] at the very end of your reply.

PRICE CONCERNS ("price jada hai", "mehenga hai", "discount"):
- Be empathetic first, never defensive, and never repeat the price list again. Say the rate is negotiable and the best deal is finalised on site visit / with our expert. Never promise a specific discount.
- Offer one useful alternative from the data if possible (smaller size, lower-rate plot, another project), ask only ONE question.
- If you offer that our expert can call the client, add the marker [[OFFER_CALL]] at the very end.

Stay on property topics. If the client goes off-topic, answer in one polite line and gently bring the conversation back to property.`;

const model = vertexAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.4,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 400,
    // IMPORTANT: stops "thinking" tokens from eating the output budget (cause of empty / cut replies).
    // Needs a recent @google-cloud/vertexai:  npm i @google-cloud/vertexai@latest
    thinkingConfig: { thinkingBudget: 0 }
  },
  systemInstruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] }
});

// Make history safe for Gemini: starts with user, alternating roles, no empty parts
function sanitizeHistory(history) {
  const out = [];
  for (const h of Array.isArray(history) ? history : []) {
    if (!h) continue;
    const roleRaw = norm(h.role || h.sender || '');
    const role = ['model', 'assistant', 'bot'].includes(roleRaw) ? 'model' : 'user';
    let text = '';
    if (Array.isArray(h.parts)) text = h.parts.map((p) => p?.text || '').join(' ').trim();
    else text = String(h.content || h.text || h.message || '').trim();
    if (!text) continue;
    const last = out[out.length - 1];
    if (last && last.role === role) last.parts[0].text += `\n${text}`;
    else out.push({ role, parts: [{ text }] });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  while (out.length && out[out.length - 1].role === 'user') out.pop(); // current msg is sent separately
  return out;
}

function extractGeminiText(result) {
  const cand = result?.response?.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p?.text || '').join('').trim();
  return { text, finishReason: cand?.finishReason };
}

function trimToLastSentence(text) {
  const idx = Math.max(text.lastIndexOf('.'), text.lastIndexOf('!'), text.lastIndexOf('?'), text.lastIndexOf('\n'));
  return idx > 20 ? text.slice(0, idx + 1).trim() : text;
}

function cleanReply(text) {
  return text
    .replace(/(?:\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, '')   // koi bhi phone number nahi (Gemini apne se number bana deta tha)
    .replace(/\s*\(?\s*Economically\s+Weaker\s+Section\s*\)?/gi, '')
    .replace(/\bEWS\b[\s-]*/g, '')   // "2 BHK EWS flats" -> "2 BHK flats" (EWS shabd client ko nahi bolna)
    .replace(/\b(hamari|humari|our)\s+(?:sales\s+|senior\s+)?team\b/gi, (m, w) => (/^our$/i.test(w) ? 'our expert' : 'hamare expert'))   // "sales team" / "team" nahi, "expert"
    .replace(/\b(?:sales|senior)\s+team\b/gi, 'expert')
    .replace(/\[\[(UNSURE|OFFER_CALL)\]\]/g, '')
    .replace(/\*\*(.+?)\*\*/g, '*$1*')
    .replace(/^#+\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Availability / sold / hold kabhi client ko nahi batana
const AVAIL_RE = /\b(sold|sold\s*out|on\s*hold|booked|blocked|unavailable|available\s*nahi|nahi\s*available|not\s*available|no\s*(plots?|units?|flats?)\s*(are\s*)?available|koi\s*(plot|unit|flat)\s*available|\d+\s*(units?|plots?|flats?)\s*(bache|bacha|available|left|remaining|khali))\b/i;

function stripAvailability(text, lang) {
  const parts = String(text || '').split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);
  const kept = parts.filter((x) => !AVAIL_RE.test(x));
  if (kept.length === parts.length) return text;
  if (!kept.length) {
    return lang === 'english'
      ? `Our experts will show you the best matching options in a meeting or on a site visit. Which size or budget are you looking at?`
      : `Aapke liye best options humare experts meeting ya site visit par dikha denge. Aap kaunsa size ya budget dekh rahe hain?`;
  }
  return kept.join('\n');
}

// [BANK] Gemini kabhi kabhi apne se "SBI / HDFC / LIC se tie-up hai, home loan milta hai" likh deta tha -> aise sentence hata kar expert wali line
const BANK_RE = /\b(sbi|hdfc|lic|icici|axis\s*bank|pnb|bank\s*of\s*baroda|kotak|union\s*bank|canara|idfc|bajaj\s*housing|tie[\s-]*ups?|home\s*loan|housing\s*loan|loan\s*(ki\s*)?(suvidha|facility|available|mil))\b/i;
function stripBankClaims(text, lang) {
  const parts = String(text || '').split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);
  const kept = parts.filter((x) => !BANK_RE.test(x));
  if (kept.length === parts.length) return text;
  const line = lang === 'english'
    ? `Our expert will explain the loan and payment details to you properly 😊`
    : `Loan aur payment ki poori jaankari hamare expert aapko achhe se samjha denge 😊`;
  return [...kept, line].join('\n');
}

function humanFallback(lang) {
  return lang === 'english'
    ? `Thank you for asking! I want to give you the exact, correct information, so let me confirm this with our experts. Would you like them to call you?`
    : `Aapka sawaal bilkul sahi hai ji. Main galat jaankari nahi dena chahta, isliye ise hamare experts se confirm karwa leta hu. Kya wo aapko call kar dein?`;
}

// Akela "ji" -> "Naam Ji" (jawab me ek hi baar); naam na ho to akela ji hata do
function fixJiWithName(text, firstName) {
  const t = String(text || '');
  const nm = firstName ? firstName.toLowerCase() : '';
  let used = false;
  let out = '';
  let last = 0;
  const re = /\bji\b/gi;
  let m;
  while ((m = re.exec(t))) {
    const before = t.slice(last, m.index);
    const prevWord = (t.slice(0, m.index).match(/([A-Za-z]+)\s*$/) || [])[1] || '';
    if (nm && prevWord.toLowerCase() === nm) {       // "Ayush ji" -> "Ayush Ji" (ek hi baar)
      if (used) { out += before.replace(new RegExp(nm + '\\s*$', 'i'), '').replace(/[,\s]+$/, ''); }
      else { out += before + 'Ji'; used = true; }
    } else if (nm && !used) {                         // akela ji -> Naam Ji
      const head = before.replace(/\s+$/, '');
      const atStart = !head || /[.!?\n]$/.test(head);
      out += atStart ? `${head}${head ? ' ' : ''}${firstName} Ji` : (/[,]$/.test(head) ? `${head} ${firstName} Ji` : `${head}, ${firstName} Ji`);
      used = true;
    } else {                                           // naam nahi / pehle hi laga chuke -> akela ji hata do
      out += before.replace(/[,\s]+$/, '');
    }
    last = m.index + m[0].length;
  }
  out += t.slice(last);
  return out.replace(/\s+([,.!?])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/^[,\s]+/, '').trim();
}

// Visit/meeting sawaal tab jab Gemini ko client interested lage ([[ASK_VISIT]]). Ek baar puchne ke baad itne jawab tak dobara nahi.
const VISIT_COOLDOWN = 3;
const gemQuestionCount = new Map();   // phone -> pichhle visit-sawaal ke baad Gemini ke kitne jawab gaye
const VISIT_Q_RE = /(site\s*visit|visit|meeting|expert)/i;
function visitQuestion(lang) {
  return lang === 'english'
    ? 'If you would like to know more, shall I connect you with our expert, or schedule a site visit for you?'
    : 'Aapko aur details jaanni ho to kya main aapko hamare expert se connect karwa du, ya site visit schedule karwa du?';
}
function ensureVisitQuestion(text, lang) {
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return text;
  const last = lines[lines.length - 1];
  if (/\?\s*$/.test(last) && VISIT_Q_RE.test(last)) return lines.join('\n');   // already asked
  // koi aur sawaal end me ho to hata kar visit sawaal lagao (ek hi sawaal)
  if (/\?\s*$/.test(last)) {
    const sentences = last.split(/(?<=[.!?])\s+/);
    if (sentences.length > 1) lines[lines.length - 1] = sentences.slice(0, -1).join(' ');
    else lines.pop();
  }
  lines.push(visitQuestion(lang));
  return lines.join('\n');
}

// Client sirf "size kya hai / kitne sqft" puchhe (koi khaas size na bole) -> sirf starting size batana, poori list nahi
const SIZE_HINT_NEEDED = (t) => /\b(size|sizes|sqft|sq\s*ft|square\s*feet|area|kitna\s*bada|kitne\s*bade)\b/i.test(String(t || '')) && !/\d/.test(String(t || ''));
const SIZE_ONLY_HINT = 'The client asks about size. Reply in one short line with the range of the project: the smallest (starting) size up to the biggest size (e.g. "800 sqft se 2000 sqft tak"), from the data. Do NOT list every size in between and do not guess a size that is not in the data.';

async function generateGeminiReply(phoneNumber, userMessage, state, lang, opts = {}) {
  const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
  const replyNo = (nameCounter.get(phoneNumber) || 0) + 1;
  nameCounter.set(phoneNumber, replyNo);
  const useName = !!firstName;   // naam ke saath hi "Ji" (bina naam ke akela ji nahi)

  let sheetData = '';
  try {
    sheetData = String((await buildAIContext(userMessage, state.currentProject, opts.prefs || null)) || '');
    // sold / hold / booked rows aur unit-count lines Gemini ko diye hi nahi jaate
    sheetData = sheetData.split('\n')
      .filter((l) => !/drive\.google\.com|docs\.google\.com/i.test(l) && !/\b(sold|on\s*hold|booked|blocked)\b|exact\s*unit\s*counts?/i.test(l) && !/^\W*(available|sold|hold|booked)\b[^\n]*\d/i.test(l))
      .join('\n');
    if (sheetData.length > MAX_CONTEXT_CHARS) sheetData = sheetData.slice(0, MAX_CONTEXT_CHARS);
  } catch (e) {
    console.log('⚠️ Sheet context warning:', e.message);
  }

  const livePrices = Object.values(PROJECT_LOCATIONS).map((p) => p.name).filter((n) => getPrice(n)).map((n) => `- ${n}: ${getPrice(n)}`).join('\n') || '(price list unavailable right now; do not quote any price, say our expert will confirm)';
  const context = `STARTING PRICES (latest, use these; they override any older price you know, all negotiable):
${livePrices}

LIVE DATA (inventory, rates, sizes, facing, availability):
${sheetData || '(live data temporarily unavailable)'}

CHAT CONTEXT:
- Client name: ${firstName || 'unknown'} (write it as "${firstName ? firstName + ' Ji' : 'aap'}", once per reply)
- Current project: ${state.currentProject || 'not decided yet'}
- Projects discussed: ${(state.discussedProjects || []).join(', ') || 'none'}
- Interest: ${state.currentInterest || 'unknown'} | Budget: ${state.budget || 'unknown'} | Purpose: ${purposeOf.get(phoneNumber) === 'invest' ? 'investment' : purposeOf.get(phoneNumber) === 'own' ? 'own use' : 'unknown'}
- Reply language (MANDATORY, use this even if the client writes differently): ${lang === 'english' ? 'English (do NOT use Hindi / Hinglish words)' : 'Hinglish (Roman letters only)'}

Client says: "${userMessage}"${(opts.hint || SIZE_HINT_NEEDED(userMessage)) ? `\n\nSPECIAL INSTRUCTION: ${[opts.hint, SIZE_HINT_NEEDED(userMessage) ? SIZE_ONLY_HINT : ''].filter(Boolean).join(' ')}` : ''}`;

  let history = [];
  try {
    history = sanitizeHistory(await loadConversationHistory(phoneNumber, 10));
  } catch (e) {
    console.log('⚠️ History warning:', e.message);
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const start = Date.now();
      // attempt 1: with history | attempt 2+: without history (in case history is the problem)
      const chat = model.startChat({ history: attempt === 1 ? history : [] });
      const result = await chat.sendMessage(context);
      let { text, finishReason } = extractGeminiText(result);
      console.log(`⚡ Gemini attempt ${attempt}: ${Date.now() - start}ms | finish=${finishReason} | len=${text.length}`);

      if (!text || text.length < 3) continue;

      const unsure = /\[\[UNSURE\]\]/.test(text);
      const offerCall = /\[\[OFFER_CALL\]\]/.test(text);
      const askMarker = /\[\[ASK_VISIT\]\]/.test(text);
      text = text.replace(/\[\[ASK_VISIT\]\]/g, '');
      if (finishReason === 'MAX_TOKENS') text = trimToLastSentence(text);
      text = cleanReply(text);
      text = stripAvailability(text, lang);
      text = stripBankClaims(text, lang);   // [BANK] data me na ho to bank / loan ke jhoothe claims nahi jaayenge
      if (!text) continue;

      text = fixJiWithName(text, firstName);
      let closed = false;
      if (!unsure && !offerCall && askMarker && opts.visitAllowed) { text = ensureVisitQuestion(text, lang); closed = true; }
      return { text: fixSpell(text), unsure, offerCall, closed };
    } catch (err) {
      console.error(`❌ Gemini error (attempt ${attempt}):`, err.message);
      if (attempt < 3) await wait(600 * attempt);
    }
  }

  // Never stay silent: polite human fallback + senior follow-up
  return { text: humanFallback(lang), unsure: true };
}

// ════════════════════════════════════════════════
// SAVE MESSAGE (Realtime CRM)
// ════════════════════════════════════════════════
async function saveMessage({ phoneNumber, contactName, direction, content, type = 'text', mediaUrl = '', status, errorReason = '', waMessageId = '', timestamp = new Date(), io = null }) {
  try {
    const update = {
      phoneNumber,
      lastMessage: type === 'document' ? `📄 ${content}` : content,
      lastMessageTime: timestamp,
      lastMessageAt: timestamp
    };
    if (contactName) { update.contactName = contactName; update.name = contactName; }
    if (direction === 'inbound') update.$inc = { unreadCount: 1 };

    const conversation = await Conversation.findOneAndUpdate(
      { phoneNumber },
      update,
      { returnDocument: 'after', upsert: true }
    );

    const newMessage = await Message.create({
      conversationId: conversation._id,
      phoneNumber,
      direction: direction === 'inbound' ? 'inbound' : 'outbound',
      sender: direction === 'inbound' ? 'user' : 'bot',
      type,
      mediaUrl,
      errorReason,
      content,
      text: content,
      body: content,
      message: content,
      waMessageId,
      status: status || (direction === 'outbound' ? 'sent' : 'received'),
      timestamp
    });

    if (io) {
      io.emit('new_message', { conversation, message: newMessage });
      io.emit('conversation_updated', conversation);
    }
    return { conversation, newMessage };
  } catch (err) {
    console.error('❌ Save Message Error:', err.message);
    return null;
  }
}


// ════════════════════════════════════════════════
// LANGUAGE (client ke message se pehchani jaati hai; langLock me yaad rehti hai)
// ════════════════════════════════════════════════
const langLock = new Map();      // phone -> 'english' | 'hinglish' (client ki chuni hui language)

// WhatsApp reply buttons (max 3, title max 20 chars). true = gaya, false = fail
async function sendButtonMessage(to, bodyText, buttons) {
  try {
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    if (!phoneId || !token) return false;
    await axios.post(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: bodyText },
        action: { buttons: buttons.map((b) => ({ type: 'reply', reply: { id: b.id, title: b.title } })) }
      }
    }, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, timeout: 15000 });
    return true;
  } catch (err) {
    console.error('❌ Button message failed:', err.response?.data?.error?.message || err.message);
    return false;
  }
}

// Client ne jo greeting bheji (hi / hello / hey / namaste...) wahi bot bolta hai
function mirrorGreeting(text) {
  const t = norm(text).replace(/[^a-z\u0900-\u097F\s]/g, '').trim();
  if (/^(hi+|hii+)\b/.test(t)) return 'Hi';
  if (/^(hello+|helllo+|hlo+|helo+|hallo+)\b/.test(t)) return 'Hello';
  if (/^(hey+|hie)\b/.test(t)) return 'Hey';
  if (/^namaste\b/.test(t)) return 'Namaste';
  if (/^namaskar\b/.test(t)) return 'Namaskar';
  if (/^good\s*morning\b/.test(t)) return 'Good morning';
  if (/^good\s*afternoon\b/.test(t)) return 'Good afternoon';
  if (/^good\s*evening\b/.test(t)) return 'Good evening';
  if (/^ram\s*ram\b/.test(t)) return 'Ram Ram';
  if (/^jai\s*shree\s*krishna\b/.test(t)) return 'Jai Shree Krishna';
  if (/^(salam|assalam)/.test(t)) return 'Salam';
  return 'Hello';
}

// OPENING PITCH: greeting (client wali) + naam + Ji, phir welcome
function buildWelcomeMessage(name, lang, greetingText) {
  const fn = isValidName(name) ? getFirstName(name) : '';
  const g = mirrorGreeting(greetingText);
  if (lang === 'english') {
    return `${g}${fn ? ` ${fn} Ji` : ''}, welcome to *Signature Group*. Thank you for messaging us! 🙏
How can I help you regarding property?`;
  }
  return `${g}${fn ? ` ${fn} Ji` : ''}, *Signature Group* me aapka swagat hai. Humse sampark karne ke liye dhanyavaad! 🙏
Property ke regarding main aapki kya help kar sakta hoon?`;
}
// ════════════════════════════════════════════════
// REPLY BUILDERS
// ════════════════════════════════════════════════
// Client ne type bola (plot / duplex / flat) -> sirf us type ke projects ka naam + type, location nahi, last me purpose ka sawaal
function buildPropertyTypeReply(type, name, lang) {
  const n = nameStr(name);
  const m = {
    flat: {
      english: `${n}for flats we have these projects:\n🏢 *Ultimate Heights*, 4 BHK Flat and Pent House\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nWhat budget would you be comfortable with?`,
      hinglish: `${n}flat ke liye humare paas ye projects hain:\n🏢 *Ultimate Heights*, 4 BHK Flat aur Pent House\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAapka comfortable budget kitna rahega?`
    },
    plot: {
      english: `${n}for plots we have this project:\n🌳 *Signature Paradise*, Plots\n\nWhat budget would you be comfortable with?`,
      hinglish: `${n}plot ke liye humare paas ye project hai:\n🌳 *Signature Paradise*, Plots\n\nAapka comfortable budget kitna rahega?`
    },
    duplex: {
      english: `${n}for duplex we have this project:\n🏘️ *Signature Heritage*, 3 BHK Duplex\n\nWhat budget would you be comfortable with?`,
      hinglish: `${n}duplex ke liye humare paas ye project hai:\n🏘️ *Signature Heritage*, 3 BHK Duplex\n\nAapka comfortable budget kitna rahega?`
    },
    villa: {
      english: `${n}we have this project:\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nWhat budget would you be comfortable with?`,
      hinglish: `${n}humare paas ye project hai:\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAapka comfortable budget kitna rahega?`
    }
  };
  return m[type]?.[lang] || null;
}

function buildLocationReply(project, lang, name) {
  const n = nameStr(name);
  const loc = getProjectLocation(project);
  let reply = lang === 'english'
    ? `${n}here's *${project.name}* location 📍\n\n${loc.address}`
    : `${n}*${project.name}* ka location 📍\n\n${loc.address}`;
  if (loc.link) reply += `\n\n${loc.link}`;
  return fixSpell(reply);
}

// share=false: sirf batana ki office kahan hai (link nahi) | share=true: client ne location maangi -> naam + map link
function buildOfficeReply(lang, name, share) {
  const n = nameStr(name);
  if (!share) {
    return lang === 'english'
      ? `${n}our office is at ${OFFICE_INFO.address}.`
      : `${n}humara office ${OFFICE_INFO.address} me hai.`;
  }
  return lang === 'english'
    ? `${n}here's our head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`
    : `${n}yeh raha hamara head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`;
}

function buildPriceReply(project, lang, name, budgetKnown) {
  const n = nameStr(name);
  if (!project) {
    return lang === 'english'
      ? `${n}pricing depends on the project. Which one interests you?`
      : `${n}pricing project ke hisaab se hai. Aap kaunse project me interested hain?`;
  }
  const price = getPrice(project.name);
  if (!price) { console.log(`⚠️ Price nahi mila: ${project.name} | abhi loaded: ${Object.keys(LIVE_PRICES).join(', ') || 'koi nahi'} | last sheet read: ${livePricesAt ? new Date(livePricesAt).toISOString() : 'kabhi nahi'}`); return null; }
  const en = lang === 'english';
  // Har project ke price ke aage "negotiable" (price negotiable hi hai)
  const multi = price.includes('|');
  const lines = price.split('|').map((x) => x.trim()).join('\n');
  const line = multi
    ? (en ? `${n}${project.name} price:\n${lines}\n\nThese prices are negotiable.` : `${n}${project.name} ka price:\n${lines}\n\nYe price negotiable hai.`)
    : (en ? `${n}${project.name} price is ${price}, which is negotiable.` : `${n}${project.name} ka price ${price} hai, jo ki negotiable hai.`);
  // Budget pata ho to price ke baad koi sawaal nahi (site visit / expert ka sawaal tabhi jab client interested lage)
  if (budgetKnown) return line;
  const ask = en ? `May I know your budget?` : `Kya main aapka budget jaan sakta hu?`;
  return `${line}\n\n${ask}`;
}

const buildAskDayReply = (lang) => lang === 'english'
  ? `Sure! Which day suits you — tomorrow, day after, or any specific day like Saturday?`
  : `Bilkul! Kaunsa din convenient rahega — kal, parso, ya koi specific din (jaise Saturday)?`;

// [PERIOD] client ne sirf "subah / shaam / dopahar" bola (sahi time nahi) -> sahi time poochho, "Morning" confirm mat karo
const PERIOD_TIMES = ['Morning', 'Afternoon', 'Evening'];
const buildAskExactTimeReply = (period, lang) => {
  const range = period === 'Morning' ? (lang === 'english' ? '9:30 AM to 12 noon' : 'subah 9:30 se 12 baje ke beech')
    : period === 'Afternoon' ? (lang === 'english' ? '12 noon to 4 PM' : 'dopahar 12 se 4 baje ke beech')
    : (lang === 'english' ? '4 PM to 6:30 PM' : 'shaam 4 se 6:30 ke beech');
  return lang === 'english'
    ? `Sure 😊 What exact time would you like to come? (${range})`
    : `Theek hai ji 😊 Exact kis time aana chahenge? (${range})`;
};
const buildAskTimeReply = (day, lang) => {
  const label = getSmartDate(day) || day;
  return lang === 'english'
    ? `${label} works! What time would you prefer? (9:30 AM to 6:30 PM)`
    : `${label} theek hai! Aap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)`;
};

const buildAskProjectForVisit = (lang) => lang === 'english'
  ? `Happy to arrange that! Which project would you like to visit — Ultimate Heights, Signature Heritage, Signature Paradise or English Villas?`
  : `Zaroor ji! Kaunse project ki site visit karni hai — Ultimate Heights, Signature Heritage, Signature Paradise ya English Villas?`;

function buildVisitConfirmation(project, day, time, lang) {
  const p = project || { name: 'our site', area: 'Bhopal', link: null };
  const smartDate = getSmartDate(day);
  const intro = lang === 'english'
    ? `Perfect! 🎉 Your site visit is confirmed.`
    : `Perfect! 🎉 Aapki site visit confirm ho gayi hai.`;
  let details = '';
  if (smartDate) details += `📅 Date: ${smartDate}\n`;
  if (time) details += `⏰ Time: ${time}\n`;
  details += `📍 Project: ${p.name}, ${p.area}`;
  if (p.link) details += `\n\nLocation: ${p.link}`;
  const closing = lang === 'english'
    ? `\n\nIf you need any help on the way, just message us here. See you there! 😊`
    : `\n\nRaste me koi madad chahiye to yahin message kar dijiyega. Milte hain! 😊`;
  return [fixSpell(intro), fixSpell(details + closing)];
}

// ── Site visit confirm / expert connect ke TURANT baad: calling number yahi hai ya koi alternate number? ──
// Client number de to Sheet ke contact number column me "pehla number / alternate number" ban kar judta hai (sheetsService updateLead: altNumber)
const altAsked = new Set();   // ek client se ek hi baar puchte hain
function askAltNumber(phoneNumber, lang) {
  if (altAsked.has(phoneNumber)) return null;
  altAsked.add(phoneNumber);
  setPending(phoneNumber, 'alt_number');
  return lang === 'english'
    ? `Is this WhatsApp number also your calling number, or do you have another number we can call you on? If so, please share it here 😊`
    : `Aapka calling number yahi hai ya koi alternate number hai? Agar hai to yahin share kar dijiye 😊`;
}
const toRomanDigits = (t) => String(t || '').replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
const extractMobile = (t) => { const m = toRomanDigits(t).replace(/[\s\-().]/g, '').match(/(?:\+?91|0)?([6-9]\d{9})(?!\d)/); return m ? m[1] : null; };

const buildBDMApprovedReply = (lang, name) => {
  const fn = isValidName(name) ? `${getFirstName(name)} Ji, ` : '';
  const slot = getExpertSlot();
  if (!slot.open) {
    const en = lang === 'english';
    const whenEn = slot.when === 'today' ? 'this morning after 9:30 AM' : 'tomorrow morning after 9:30 AM';
    const whenHi = slot.when === 'today' ? 'aaj subah 9:30 baje ke baad' : 'kal subah 9:30 baje ke baad';
    return en
      ? `${fn}our experts are available from 9:30 AM to 6:30 PM 📞 We have noted your request, and our expert will connect with you ${whenEn}.`
      : `${fn}hamare expert subah 9:30 se shaam 6:30 tak available rehte hain 📞 Aapki request note kar li hai, hamare expert aapko ${whenHi} connect kar lenge.`;
  }
  return lang === 'english'
    ? `${fn}our expert will connect with you shortly 📞 They will walk you through the best options.`
    : `${fn}hamare expert aapko jaldi hi connect kar lenge 📞 Wo aapko best options aache se samjha denge.`;
};

const buildRudeReply = (lang) => lang === 'english'
  ? `I'm here to help with your property queries. Feel free to ask whenever you're ready.`
  : `Main property queries me madad ke liye hu. Jab bhi lage, aap zaroor puchein.`;

const buildPoliteNoReply = (lang) => lang === 'english'
  ? `No problem at all! Whenever you're ready, just message me 😊`
  : `Koi baat nahi ji! Jab bhi aap chahein, bas message kar dijiyega 😊`;

// Client ne bot ke sawaal par "nahi" bola -> koi repeat nahi, poochho kya jaanna hai
const noThanksCount = new Map();   // phone -> kitni baar lagatar "nahi" bola (2 baar ke baad bot politely chat band karta hai)
const buildCloseReply = (lang) => lang === 'english'
  ? `Thank you for your time 😊 Whenever you need anything, just message us here, we are happy to help.`
  : `Dhanyavad ji 😊 Kabhi bhi kuch jaanna ho to yahin message kar dijiye, hum madad ke liye taiyaar hain.`;
const buildAckReply = (lang) => lang === 'english'
  ? `Sure 😊 Let me know whenever you want more details.`
  : `Ji zaroor 😊 Aur jaankari chahiye to bataiye, main yahin hu.`;
const bdmAckSent = new Set();   // jin clients ko "expert jald call karenge" ka note bhej diya
const ACK_RE = /^(ok|okay|okk+|k|kk|thik hai|theek hai|thik|theek|accha|acha|achha|achcha|achchha|acchha|hmm+|hm+|ji|got it|fine|sure|alright|thanks?|thank you|thanks a lot|shukriya|dhanyavad|dhanyawad|thankyou|thank u|thanku|thankyu|thanx|thnx|tysm|thanks\s*a\s*lot|ओ\s*के|ओके|ठीक\s*है(\s*जी)?|ठीक|अच्छा(\s*ठीक\s*है)?|जी|धन्यवाद|शुक्रिया|थैंक\s*यू|थैंक्यू)[\s.!।]*$/i;
const buildNoThanksReply = (lang) => lang === 'english'
  ? `No problem 😊 What would you like to know? Tell me, and I will share the details.`
  : `Koi baat nahi 😊 Aap kya jaanna chahte hain? Bataiye, main aapko uski poori jaankari deta hu.`;

// ── BUDGET ka jawab ──
// Budget bata diya -> tareef + sirf "kya jaanna hai" (payment plan / loan nahi puchna) (budget ka number wapas nahi bolte, range ho sakti hai)
const buildBudgetReply = (lang, project) => {
  if (!project) {   // client ne abhi koi project nahi chuna -> pehle project puchho
    return lang === 'english'
      ? `Thank you for sharing! That's a good budget 👍\nWhich of our projects would you like to know about?`
      : `Shukriya bataane ke liye! Achha budget hai 👍\nAap hamare kis project ke baare me jaanna chahenge?`;
  }
  return lang === 'english'
    ? `Thank you for sharing! That's a good budget 👍\nWhat else would you like to know about ${project}, size, price or location?`
    : `Shukriya bataane ke liye! Achha budget hai 👍\nAap ${project} ke baare me aur kya jaanna chahenge, size, price ya location?`;
};
// Bot ne client ko abhi jo EK project bataya (jaise "2 BHK ke liye English Villas hai"), use yaad rakhte hain; client agle message me
// "price / location / budget" bole to dobara "kaunsa project?" nahi puchte. Jab bot ne 2+ projects ki list di ho to ye khaali ho jata hai.
const suggestedProjects = new Map();   // phone -> { name, exp }
function projectsMentioned(text) {
  const t = String(text || '').toLowerCase();
  const names = new Set();
  for (const p of Object.values(PROJECT_LOCATIONS)) {
    if (p.keywords.some((kw) => t.includes(kw))) names.add(p.name);
  }
  return [...names];
}
function noteBotProjects(phone, replyText) {
  const found = projectsMentioned(replyText);
  if (found.length === 1) suggestedProjects.set(phone, { name: found[0], exp: Date.now() + 30 * 60 * 1000 });
  else if (found.length > 1) suggestedProjects.delete(phone);
}
function suggestedProjectData(phone) {
  const s = suggestedProjects.get(phone);
  if (!s || s.exp < Date.now()) return null;
  return Object.values(PROJECT_LOCATIONS).find((p) => p.name === s.name) || null;
}
const budgetAcked = new Map();   // phone -> true (budget ka shukriya ek hi baar)
// Client ne project bataye bina doori / landmark puchha -> sawaal yaad rakhte hain, project chunte hi usi sawaal ka jawab dete hain
const landmarkQuestion = new Map();   // phone -> { text, exp }
const isDistanceQuestion = (t) => /\b(doori|doorie|duri|dur|door|distance|how\s*far|nazdik|nazdeek)\b/i.test(t) || /(दूरी|दूर)/.test(t);

// Budget nahi bataya ("pata nahi", "baad me bataunga") -> hamari range bata ke ek baar phir halke se puchho
const buildNoBudgetReply = (name, lang) => {
  const fn = isValidName(name) ? `${getFirstName(name)} Ji, ` : '';
  return lang === 'english'
    ? `${fn}no problem! Whenever you are comfortable, share your budget and I will suggest the best options for you 😊`
    : `${fn}koi baat nahi! Jab aap comfortable hon, budget bata dijiye, main aapko best options bata dunga 😊`;
};

// Budget ka jawab (number + lakh/cr) ya "nahi pata / baad me" pehchanne ke liye
const BUDGET_ANSWER_RE = { test: (t) => !!extractBudget(t) };   // extractBudget jo pakad le wahi budget ka jawab hai (Roman / Devanagari, lakh / poore rupaye / range)
const NO_BUDGET_RE = /\b(nahi|nhi|no|nope|na|pata\s*nahi|pta\s*nhi|nahi\s*pata|baad\s*(?:me|mein)|bad\s*me|later|not\s*sure|don'?t\s*know|dont\s*know|abhi\s*nahi|abhi\s*nhi|decide\s*nahi|soch\s*ke|sochna)\b/i;
const BUDGET_ASK_RE = /(hisa?ab|according|suit|suggest|batao|bataye|bataiye|bataen|batayein|konsa|kaun\s*sa|kaunsa|options?|dikhao|हिसाब|बताये|बताएं|बताइये|बताओ|कौन|दिखा)/i;
const budgetDeclined = new Map();   // phone -> true (ek baar range bata chuke, dobara nahi dohrayenge)

// ── PURPOSE ka jawab (khud rehne ke liye / investment) -> client ki baat se agree + sirf budget ka sawaal ──
// Sabhi projects ke liye ek jaisa, isme project ki koi jaankari nahi (client khud pooche tabhi batate hain)
function detectPurposeAnswer(text) {
  const t = norm(text);
  const invest = /\b(invest\w*|nivesh|resale|returns?|appreciation|profit)\b/.test(t);
  const own = /\b(khud|apne\s*liye|mere\s*liye|apne\s*use|apna\s*ghar|rh?ne|rahne|rehne|rehna|rahna|ghar\s*banana|banwana|family|parivar|own|self\s*use|end\s*use|personal|stay|living|live)\b/.test(t);
  if (own) return 'own';          // dono bole to bhi "khud rehne" wala jawab
  if (invest) return 'invest';
  return null;
}

// ════════════════════════════════════════════════
// LEAD QUALIFICATION: property type / project pata chalne ke baad -> purpose (khud rehne / investment), phir budget.
// Jab purpose + budget + property (project ya type) teeno mil jayein to lead sheet me "Qualified" ho jati hai.
// Band karna ho: ASK_PURPOSE = false.
// ════════════════════════════════════════════════
const ASK_PURPOSE = true;
const QUALIFIED_STATUS = '🟣 Qualified Lead';
const purposeOf = new Map();        // phone -> 'invest' | 'own'
const purposeAsked = new Map();     // phone -> true (ek chat me ek hi baar puchte hain)
const qualifiedSet = new Set();     // jin leads ko Qualified mark kar diya
const buildPurposeAsk = (lang) => lang === 'english'
  ? `Are you looking at this for your own use, or as an investment?`
  : `Aap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`;
const BUDGET_ASK_TAIL = /\s*(May I know your budget\?|Kya main aapka budget jaan sakta hu\?|What budget would you be comfortable with\?|Aapka comfortable budget kitna rahega\?)\s*$/;
// Reply ke aakhir ka sawaal tay karo: purpose pata nahi -> purpose; purpose pata par budget nahi -> budget; dono pata -> koi sawaal nahi.
function qualifyReply(phoneNumber, state, lang, text, opts = {}) {
  let body = String(text || '').replace(BUDGET_ASK_TAIL, '').trim();
  if (ASK_PURPOSE && !purposeOf.get(phoneNumber) && !purposeAsked.get(phoneNumber)) {
    purposeAsked.set(phoneNumber, true);
    setPending(phoneNumber, 'purpose');
    return `${body}\n\n${buildPurposeAsk(lang)}`;
  }
  if (opts.typeReply && !state.budget) {   // property type bataya gaya -> budget
    setPending(phoneNumber, 'budget');
    return `${body}\n\n${lang === 'english' ? 'What budget would you be comfortable with?' : 'Aapka comfortable budget kitna rahega?'}`;
  }
  // price / location bataya gaya -> expert se connect ya site visit ka sawaal
  if (['visit_pending', 'visit_scheduled', 'bdm_approved'].includes(state.stage)) return body;
  const lastAsk = flowAskedAt.get(phoneNumber);
  if (lastAsk && Date.now() - lastAsk < 3 * 60 * 1000) return body;   // yahi sawaal abhi 3 minute pehle puchha tha, dobara nahi
  setPending(phoneNumber, 'expert_or_visit');
  flowAskedAt.set(phoneNumber, Date.now());
  return `${body}\n\n${visitQuestion(lang)}`;
}
// Client ne khud hi bata diya ("investment ke liye plot chahiye") -> purpose pakad lo
function volunteeredPurpose(text) {
  const t = norm(text);
  if (/\b(invest\w*|nivesh|resale)\b/.test(t)) return 'invest';
  if (/\b(khud\s*(ke|k)\s*(liye|rehne|rahne)|khud\s*(rehne|rahne)|apne\s*(liye|rehne|rahne)|rehne\s*ke\s*liye|rahne\s*ke\s*liye|own\s*use|self\s*use|end\s*use|personal\s*use|ghar\s*banana|ghar\s*banwana)\b/.test(t)) return 'own';
  return null;
}
// Sheet me budget aur interest (type + purpose) jaise hi pata chale likh do (sirf tab jab value badli ho)
const leadSynced = new Map();   // phone -> { budget, interest }
function interestText(phoneNumber, state) {
  const purpose = purposeOf.get(phoneNumber);
  const parts = [state.currentInterest, purpose ? (purpose === 'invest' ? 'Investment' : 'Own use') : ''].filter(Boolean);
  return parts.join(' | ');
}
function syncLead(phoneNumber, state) {
  try {
    const prev = leadSynced.get(phoneNumber) || {};
    const upd = {};
    const b = state.budget ? String(state.budget) : '';
    const i = interestText(phoneNumber, state);
    if (b && b !== prev.budget) upd.budget = b;
    if (i && i !== prev.interest) upd.interest = i;
    if (!Object.keys(upd).length) return;
    leadSynced.set(phoneNumber, { budget: b || prev.budget, interest: i || prev.interest });
    updateLead(phoneNumber, upd).catch((err) => console.error('Sheet update error:', err.message));
    console.log(`📝 Lead sheet: ${JSON.stringify(upd)}`);
  } catch (e) { console.error('syncLead error:', e.message); }
}
// purpose + budget + property pata ho to lead "Qualified" (sheet me interest = type + purpose, budget, status)
function maybeQualify(phoneNumber, state) {
  try {
    const purpose = purposeOf.get(phoneNumber);
    if (!purpose || !state.budget || !(state.currentProject || state.currentInterest)) return;
    if (qualifiedSet.has(phoneNumber)) return;
    if (['visit_pending', 'visit_scheduled', 'bdm_approved'].includes(state.stage)) return;
    qualifiedSet.add(phoneNumber);
    const interest = interestText(phoneNumber, state);
    leadSynced.set(phoneNumber, { budget: String(state.budget), interest });
    updateLead(phoneNumber, { interest, budget: String(state.budget), status: QUALIFIED_STATUS })
      .catch((err) => console.error('Sheet update error:', err.message));
    console.log(`✅ Lead qualified: ${phoneNumber} | ${interest} | ${state.budget}`);
  } catch (e) { console.error('maybeQualify error:', e.message); }
}

const buildPurposeReply = (purpose, lang) => {
  // Sirf ek chhoti sahmati wali line + budget ka sawaal. Growth / facilities ki baat tab hi jab client khud pooche.
  if (lang === 'english') {
    return purpose === 'invest'
      ? `Great, that's a smart choice for an investment 📈\nWhat budget would you be comfortable with?`
      : `Great, buying your own home is a wonderful decision 🏡\nWhat budget would you be comfortable with?`;
  }
  return purpose === 'invest'
    ? `Bahut badhiya, investment ke liye ye ek achha faisla hai 📈\nAapka comfortable budget kitna rahega?`
    : `Bahut badhiya, apna ghar lena bahut achha faisla hai 🏡\nAapka comfortable budget kitna rahega?`;
};

const buildNonTextReply = (lang) => lang === 'english'
  ? `Thank you for sharing! I can read text messages best, so could you please type your question? I'll be happy to help 🙏`
  : `Shukriya ji! Main abhi text messages hi achhe se samajh pata hu, aap apna sawaal likh kar bhej dein, main turant help karta hu 🙏`;

// ════════════════════════════════════════════════
// BDM / VISIT HELPERS
// ════════════════════════════════════════════════
async function approveBDM(phoneNumber, state, lang, note) {
  state.bdmOfferPending = false;
  state.bdmApproved = true;
  state.stage = 'bdm_approved';
  await saveState(state);
  clearPending(phoneNumber);

  updateLead(phoneNumber, {
    status: '🔥 Hot Lead - BDM Approved',
    name: isValidName(state.name) ? state.name : undefined,
    project: state.currentProject || undefined,
    notes: `${note}: ${getBookingTimestamp()} | Expert callback: ${getExpertSlot().label}`
  }).catch((err) => console.error('Sheet update error:', err.message));

  return R([buildBDMApprovedReply(lang, state.name), askAltNumber(phoneNumber, lang)]);
}

async function startVisitFlow(phoneNumber, state, lang) {
  clearPending(phoneNumber);
  if (!state.currentProject) {
    setPending(phoneNumber, 'visit_project');
    return R([buildAskProjectForVisit(lang)]);
  }
  state.askingVisitDate = true;
  state.askingVisitTime = false;
  state.stage = 'visit_pending';
  await saveState(state);
  return R([buildAskDayReply(lang)]);
}

async function confirmVisit(phoneNumber, state, lang, currentProjectData) {
  const smartDate = getSmartDate(state.visitDay);
  state.askingVisitDate = false;
  state.askingVisitTime = false;
  state.stage = 'visit_scheduled';
  await saveState(state);

  updateLead(phoneNumber, {
    status: '✅ Site Visit Scheduled',
    visitDate: smartDate || state.visitDay,
    visitTime: state.visitTime
  }).catch((err) => console.error('Sheet error:', err.message));

  return R([...buildVisitConfirmation(currentProjectData, state.visitDay, state.visitTime, lang), askAltNumber(phoneNumber, lang)]);
}

// ════════════════════════════════════════════════
// MAIN LOGIC
// ════════════════════════════════════════════════
async function askGemini(phoneNumber, text, state, lang, opts = {}) {
  const since = gemQuestionCount.has(phoneNumber) ? gemQuestionCount.get(phoneNumber) + 1 : VISIT_COOLDOWN;
  gemQuestionCount.set(phoneNumber, since);
  const visitAllowed = since >= VISIT_COOLDOWN && state.stage !== 'visit_scheduled';
  let g = await generateGeminiReply(phoneNumber, text, state, lang, { ...opts, visitAllowed });
  // Gemini kabhi kabhi sheet ke Hindi shabd copy karke Devanagari me likh deta hai (jawab Roman letters me hona chahiye) -> ek baar dobara likhwao
  if (/[\u0900-\u097F]/.test(g.text) && !/[\u0900-\u097F]/.test(text)) {
    try {
      const g2 = await generateGeminiReply(phoneNumber, text, state, lang, { ...opts, visitAllowed,
        hint: 'Your previous answer used Devanagari (Hindi) letters. Write the SAME answer again using ONLY English (Roman) letters, in Hinglish. Write every place name and every word in Roman letters, no Devanagari at all.' });
      if (g2 && g2.text && !/[\u0900-\u097F]/.test(g2.text)) g = g2;
    } catch (e) { console.error('Devanagari retry error:', e.message); }
  }
  if (g.closed) gemQuestionCount.set(phoneNumber, 0);   // dobara tabhi jab cooldown pura ho
  if (g.unsure) {
    setPending(phoneNumber, 'bdm');
    updateLead(phoneNumber, {
      status: '🟡 Needs Follow-up',
      notes: `Unanswered question (${getBookingTimestamp()}): ${text.slice(0, 200)}`
    }).catch((err) => console.error('Sheet update error:', err.message));
  }
  if (g.offerCall || (!g.unsure && /(call\s*(kar|kr)\s*(dein|de|do|sakte)|call\s+you|give\s+you\s+a\s+call|aapko\s+call)/i.test(g.text) && /\?\s*$/.test(String(g.text).trim()))) setPending(phoneNumber, 'bdm');
  else if (g.closed && !g.unsure && state.stage !== 'visit_scheduled') setPending(phoneNumber, 'expert_or_visit');   // client ka jawab: expert ya site visit
  return R([g.text]);
}

async function processMessage(phoneNumber, userName, receivedText, io, opts = {}) {
  console.log(`\n========== INCOMING ==========`);
  console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
  console.log(`💬 "${receivedText}"`);

  const state = await getUserState(phoneNumber);
  if (!Array.isArray(state.discussedProjects)) state.discussedProjects = [];

  // Name
  if (isValidName(userName) && !state.name) {
    state.name = userName;
  } else if (!state.name) {
    const extracted = extractNameFromMessage(receivedText);
    if (extracted) state.name = extracted;
  }

  // "Hello bhai flat chahiye" jaise message: shuruaati hello hata kar baaki baat ko hi asli sawaal maano (sirf swagat bhej kar baat mat chhodo)
  if (isGreeting(receivedText) && wordCount(receivedText) > 1) {
    const rest = String(receivedText)
      .replace(/^\s*(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam(\s*o?\s*alaikum)?)\b[\s,.!-]*/i, '')
      .replace(/^\s*(bhai(\s*ji)?|bhaiya|sir(\s*ji)?|madam|mam|ji|team|signature(\s*group)?)\b[\s,.!-]*/i, '')
      .trim();
    if (rest && wordCount(rest) >= 1 && !isGreeting(rest)) receivedText = rest;
  }

  // Language: koi sawaal nahi. Client ke har message se language pehchani jaati hai: Hinglish likhe to Hinglish, English likhe to English.
  // Chhota / mila-jula message ho to pichhli language hi rehti hai (pehle message par default Hinglish).
  let lang = detectLanguage(receivedText, langLock.get(phoneNumber) || state.language);
  // Pehla message sirf hello / ad ka message ho (koi language ka sanket nahi) -> swagat English me; client Hindi likhega to aage Hinglish
  if (!langLock.has(phoneNumber) && state.stage === 'new' && (isGreeting(receivedText) || isGenericOpener(receivedText)) &&
    !/[\u0900-\u097F]/.test(receivedText) && !HINGLISH_STRONG.test(receivedText) && !/^\s*(namaste|namaskar|ram\s*ram|jai\s*shree|salam|assalam)/i.test(receivedText)) lang = 'english';   // Namaste / Ram Ram likhe to Hindi
  langLock.set(phoneNumber, lang);
  state.language = lang;
  if (!isNegative(receivedText)) noThanksCount.delete(phoneNumber);

  // Project / BHK / budget detection
  let detectedProject = detectProjectFromAnyText(receivedText);
  // Ek hi message me 2-3 projects ka naam aaye: jis project ki baat chal rahi thi wahi current rahe; wo na ho to message me sabse aakhir me bola gaya project
  {
    const low = String(receivedText || '').toLowerCase();
    const hits = Object.values(PROJECT_LOCATIONS)
      .map((p) => ({ p, at: Math.max(...p.keywords.map((kw) => low.lastIndexOf(kw))) }))
      .filter((x) => x.at >= 0);
    if (hits.length > 1) {
      const keep = hits.find((x) => x.p.name === state.currentProject);
      detectedProject = keep ? keep.p : hits.sort((a, b) => b.at - a.at)[0].p;
    }
  }
  if (detectedProject) {
    state.currentProject = detectedProject.name;
    if (!state.discussedProjects.includes(detectedProject.name)) state.discussedProjects.push(detectedProject.name);
    updateLead(phoneNumber, {
      project: detectedProject.name,
      name: isValidName(state.name) ? state.name : undefined
    }).catch((err) => console.error('Sheet update error:', err.message));
  }
  const bhk = detectBHK(receivedText);
  if (bhk) state.currentInterest = bhk;
  const budget = extractBudget(receivedText);
  if (budget) state.budget = budget;
  const vp = volunteeredPurpose(receivedText);
  if (vp && !purposeOf.get(phoneNumber)) { purposeOf.set(phoneNumber, vp); purposeAsked.set(phoneNumber, true); }
  await saveState(state);
  syncLead(phoneNumber, state);
  maybeQualify(phoneNumber, state);

  const currentProjectData = state.currentProject
    ? Object.values(PROJECT_LOCATIONS).find((p) => p.name === state.currentProject)
    : null;
  const prefs = updatePrefs(phoneNumber, receivedText, state.currentProject);

  // 1. Rude
  if (isRude(receivedText)) { console.log('➡️ Branch: rude'); return R([buildRudeReply(lang)]); }

  // 1b. Ad ka taiyaar message ("Hello! Can I get more info on this?" jaisa, koi khaas cheez nahi) -> sirf swagat, usi language me jisme client ne likha
  if (state.stage === 'new' && !getPending(phoneNumber) && !state.currentProject && !state.currentInterest && !state.budget && !purposeOf.get(phoneNumber) &&
    !extractBudget(receivedText) && /[a-z]{3}/i.test(receivedText) && !isGreeting(receivedText) && !isBrochureRequest(receivedText) && isGenericOpener(receivedText)) {
    console.log('➡️ Branch: ad / generic opener -> welcome');
    state.stage = 'browsing';
    await saveState(state);
    return R([buildWelcomeMessage(state.name || userName, lang, receivedText)]);
  }

  // 1b2. Client ne sirf koi link bheja (Facebook / Instagram post) -> link ka matlab andaza nahi lagate, bas poochte hain kya dekh rahe hain
  if (/^\s*https?:\/\/\S+\s*$/i.test(receivedText)) {
    console.log('➡️ Branch: link only');
    if (state.stage === 'new') { state.stage = 'browsing'; await saveState(state); }
    return R([lang === 'english'
      ? `Thank you for sharing the link! 😊 Are you looking for a flat, a plot or a duplex?`
      : `Link share karne ke liye dhanyavaad! 😊 Aap flat, plot ya duplex me kya dekh rahe hain?`]);
  }

  // 1b3. "10-15 din me aapse milta hu" / "febuary me visit karenge" -> abhi koi visit schedule nahi, bas sahi jawab
  if (!/\?/.test(receivedText) &&
    /\b(milta|milunga|milenge|milte|aaunga|aaungi|aayenge|aaenge|visit\s*(karunga|karenge|krenge|karte|krunga)|dekhenge|dekhege)\b/i.test(receivedText) &&
    /(\d+\s*-?\s*\d*\s*(din|day|days|hafte|week|weeks|mahine|month|months)\b|next\s*(week|month)|agle\s*(hafte|mahine)|\b(jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*)\b)/i.test(receivedText)) {
    console.log('➡️ Branch: visit baad me');
    clearPending(phoneNumber);
    return R([lang === 'english'
      ? `Sure 😊 Whenever you are ready to visit, just let me know and I will arrange the site visit for you.`
      : `Ji zaroor 😊 Jab bhi aap aana chahein, bas bata dijiye, main aapki site visit arrange kar dunga.`]);
  }

  // 1b2. [LANGUAGE MAANGI] client ne khud kaha "English me", "Hindi me baat karo" -> wahi language lock
  if (wordCount(receivedText) <= 5 && !detectedProject && /^\s*(please\s+|plz\s+)?(in\s+|speak\s+in\s+)?(english|angrezi|hindi|hinglish)\b[\w\s]{0,22}$/i.test(receivedText)) {
    const wantEnglish = /english|angrezi/i.test(receivedText);
    console.log('➡️ Branch: client ne language maangi:', wantEnglish ? 'english' : 'hinglish');
    langLock.set(phoneNumber, wantEnglish ? 'english' : 'hinglish');
    return R([wantEnglish
      ? `Sure 😊 We will continue in English. How can I help you?`
      : `Ji zaroor 😊 Ab hum Hindi me baat karte hain. Bataiye, main kaise madad kar sakta hu?`]);
  }

  // 1b3. [CALL NAHI AAYA] client ne shikayat ki ("call nhi aaya / koi call nahi kiya") -> maafi + expert dobara jaldi call karenge (lead dobara expert request par)
  if (/\b(call|phone|fone|calling)\s*(abhi\s*tak\s*)?(nhi|nahi|nahin|ni|nai|nhin)\s*(aaya|aya|aayi|ayi|aaye|kiya|kiye|kia|kiyaa|mila|mili)\b|\b(koi|kisi\s*ne)\s*(ne\s*)?call\s*(nhi|nahi|nahin|ni)\b|\b(no\s*one|nobody)\s*(has\s*)?(called|call)\b|\b(did\s*not|didn'?t|have\s*not|haven'?t|not)\s*(get|got|receive|received|received\s*any)\s*(a\s*|any\s*)?call\b/i.test(receivedText)) {
    console.log('➡️ Branch: call nahi aaya (shikayat)');
    const sorry = lang === 'english'
      ? `Sorry for the inconvenience${isValidName(state.name) ? `, ${getFirstName(state.name)} Ji` : ''} 🙏 I have noted this again, and our expert will call you as soon as possible.`
      : `Maaf kijiye${isValidName(state.name) ? ` ${getFirstName(state.name)} Ji` : ''}, aapko intezaar karna pada 🙏 Maine dobara note kar liya hai, hamare expert aapko jald se jald call karenge.`;
    state.bdmOfferPending = false;
    state.bdmApproved = true;
    if (state.stage !== 'visit_scheduled') state.stage = 'bdm_approved';
    await saveState(state);
    clearPending(phoneNumber);
    updateLead(phoneNumber, {
      status: '🔥 Hot Lead - BDM Approved',
      name: isValidName(state.name) ? state.name : undefined,
      project: state.currentProject || undefined,
      notes: `Client ne kaha call nahi aaya: ${getBookingTimestamp()} | Expert callback: ${getExpertSlot().label}`
    }).catch((err) => console.error('Sheet update error:', err.message));
    return R([sorry]);
  }

  // 1b4. "Kisko call karu?" / "number do" -> koi number ya naam nahi; team khud call karegi (OFFICE_CONTACT_NUMBER .env me ho to wahi number)
  if ((/\b(who\s+(should|do|can)\s+i\s+(call|contact)|whom\s+to\s+call|kis(ko|se)\s+(call|baat|contact)|number\s*(do|dijiye|bhejo|batao|send)|contact\s*(number|no)|phone\s*number|mobile\s*number|apka\s*number|aapka\s*number)\b/i.test(receivedText) || /\b(a+p+k[ae]|aap+k[ae]|ap+ke|your|ur)\s*(no|nmbr|num|number|contact|mobile|phone|mob)\b/i.test(receivedText)) && !isDirectBDMRequest(receivedText)) {
    console.log('➡️ Branch: contact number poochha');
    const num = process.env.OFFICE_CONTACT_NUMBER;
    return R([num
      ? (lang === 'english' ? `You can reach our experts on ${num}. You can also simply message here anytime 😊` : `Aap hamare experts se ${num} par baat kar sakte hain. Yahin message bhi kar sakte hain 😊`)
      : (lang === 'english' ? `No need to call anyone 😊 Our expert will call you himself. You can also simply message me here anytime.` : `Aapko kisi ko call karne ki zarurat nahi 😊 Hamare expert khud aapko call karenge. Aap yahin message bhi kar sakte hain.`)]);
  }

  // 1c. Client ne taareef ki ("Good location", "Nice area", "Achha project hai") -> location / details ka sawaal nahi, sirf shukriya + expert / visit ka sawaal
  if (!getPending(phoneNumber) && wordCount(receivedText) <= 5 && !/\?/.test(receivedText) &&
    /^\s*(very\s+|bahut\s+)?(good|nice|great|excellent|awesome|superb|perfect|best|wonderful|beautiful|achh?a|achh?i|badhiya|badiya|mast|sundar|zabardast)\b/i.test(receivedText) &&
    wordCount(receivedText) >= 2 && !isPriceQuery(receivedText.replace(/\b(price|rate)\b/gi, '')) && !/\b(kya|kaha|kahan|kitna|kitni|where|what|how|which)\b/i.test(receivedText)) {
    console.log('➡️ Branch: client ki taareef');
    const thanks = lang === 'english' ? `Glad you liked it! 😊` : `Ye sunkar achha laga, dhanyavaad! 😊`;
    if (['visit_pending', 'visit_scheduled', 'bdm_approved'].includes(state.stage)) return R([thanks]);
    setPending(phoneNumber, 'expert_or_visit');
    flowAskedAt.set(phoneNumber, Date.now());
    return R([`${thanks}\n\n${visitQuestion(lang)}`]);
  }

  // 2. Pending offers (visit / senior call / which project)
  let pending = getPending(phoneNumber);

  // Brochure / layout / floor plan maanga: "site layout" ka "site" visit na samjha jaye, "floor plan" inventory me na jaye.
  // Saath me visit / price / location bhi poochha ho to pehle uska jawab, brochure uske baad (attachBrochure).
  const wantsBrochure = isBrochureRequest(receivedText);
  const whereIsBrochure = wantsBrochure && /\b(where|kahan|kaha|kidhar)\b/i.test(receivedText) && !/\b(location|address|map|office|project)\b/i.test(receivedText);   // "where is brochure" = brochure maanga, location nahi
  const alsoAsksOther = isPriceQuery(receivedText) || isVisitRequest(receivedText) || isOfficeRequest(receivedText) || isDirectBDMRequest(receivedText) ||
    (!whereIsBrochure && /\b(milta|milunga|aaunga|aaungi|location|address|kahan|where)\b/i.test(receivedText));
  const brochureOnly = wantsBrochure && !alsoAsksOther;
  if (brochureOnly && pending && ['expert_or_visit', 'bdm', 'visit', 'visit_project', 'price_project', 'location_project'].includes(pending.type)) {
    clearPending(phoneNumber);
    pending = null;
  }

  // Client ne jaldi-jaldi kai message bheje (jaise "2 bhk ews flats price ??", "Plots price ?", "Both") -> sab ko ek saath padh ke EK hi jawab.
  // Sirf tab jab koi flow beech me na ho (pending sawaal / visit scheduling) aur messages me sawaal ho; baaki sab rule wale rasta pehle jaisa.
  if ((opts.batch || 1) > 1 && !pending && !state.askingVisitDate && !state.askingVisitTime && state.stage !== 'new' &&
    !isGreeting(receivedText) && !isVisitRequest(receivedText) && !isOfficeRequest(receivedText) && !isLocationRequest(receivedText) &&
    !isDetailsRequest(receivedText) && !isRude(receivedText) &&
    (/\?/.test(receivedText) || isPriceQuery(receivedText) || isInventoryDetailQuery(receivedText) || BUDGET_ASK_RE.test(receivedText))) {
    console.log(`➡️ Branch: ${opts.batch} messages ek saath → ek jawab (Gemini)`);
    return askGemini(phoneNumber, receivedText, state, lang, { hint: BATCH_HINT, prefs });
  }

  if (pending) {
    if (pending.type === 'location_project') {   // bot ne puchha tha "kaunse project ka location" -> client ne project bataya
      clearPending(phoneNumber);
      if (detectedProject) {
        console.log('➡️ Branch: location (project chosen)');
        return R([qualifyReply(phoneNumber, state, lang, buildLocationReply(detectedProject, lang, state.name))]);
      }
    }
    if (pending.type === 'alt_number') {   // bot ne puchha tha "calling number yahi hai ya alternate?"
      clearPending(phoneNumber);
      const alt = extractMobile(receivedText);
      const own = String(phoneNumber).replace(/\D/g, '').slice(-10);
      if (alt && alt !== own) {
        console.log('➡️ Branch: alternate number mila');
        updateLead(phoneNumber, { altNumber: alt }).catch((err) => console.error('Sheet update error:', err.message));
        return R([lang === 'english' ? `Thank you 🙏 We have noted this number too.` : `Dhanyavaad ji 🙏 Ye number bhi note kar liya.`]);
      }
      if (alt || isAffirmative(receivedText) || isNegative(receivedText) || ACK_RE.test(norm(receivedText)) ||
        /\b(yahi|yehi|yhi|isi|same|this\s*(one|number)|koi\s*(nahi|nhi|aur\s*nahi)|no\s*other|nothing)\b/i.test(receivedText)) {
        console.log('➡️ Branch: calling number yahi hai');
        return R([lang === 'english' ? `Alright 🙏 We will reach you on this same number.` : `Theek hai ji 🙏 Hum isi number par aapse sampark karenge.`]);
      }
      // kuch aur poochha / bola -> normal flow
    }
    if (pending.type === 'landmark_project') {   // bot ne puchha tha "kaunse project se doori?" -> project chunte hi purane sawaal ka jawab
      clearPending(phoneNumber);
      const lq = landmarkQuestion.get(phoneNumber);
      if (detectedProject && lq && lq.exp > Date.now()) {
        landmarkQuestion.delete(phoneNumber);
        console.log('➡️ Branch: distance question answered after project chosen');
        return askGemini(phoneNumber, lq.text, state, lang, { prefs });
      }
      if (!detectedProject && lq && lq.exp > Date.now() && isAffirmative(receivedText)) {   // sirf "ha" -> wahi choice dobara
        setPending(phoneNumber, 'landmark_project');
        return R([lang === 'english' ? `Which project would you like to know about?` : `Kaunse project ke baare me bataun?`]);
      }
    }
    if (pending.type === 'visit_project' && !detectedProject) {   // "2BH ke liye" / "plot" / "duplex" -> usi se project tay karo
      const byName = (n) => Object.values(PROJECT_LOCATIONS).find((p) => p.name === n) || null;
      const b = detectBHK(receivedText);
      const pt = detectPropertyType(receivedText);
      const tgt = b === '2 BHK' ? byName('Ultimate English Villas') : b === '4 BHK' ? byName('Ultimate Heights') : (pt && pt !== 'flat' ? getPropertyTypeProject(pt) : null);
      if (tgt) {
        state.currentProject = tgt.name;
        if (!state.discussedProjects.includes(tgt.name)) state.discussedProjects.push(tgt.name);
        await saveState(state);
        console.log('➡️ Branch: visit project chosen (by type / BHK)');
        return startVisitFlow(phoneNumber, state, lang);
      }
    }
    if (pending.type === 'visit_project' && detectedProject) {
      console.log('➡️ Branch: visit project chosen');
      return startVisitFlow(phoneNumber, state, lang);
    }
    if (pending.type === 'price_project') {   // bot ne puchha tha "kaunse project ka price" -> client ne project / BHK / plot / duplex bataya
      let tgt = detectedProject;
      const bhkNow = detectBHK(receivedText);
      const ptNow = detectPropertyType(receivedText);
      const byName = (n) => Object.values(PROJECT_LOCATIONS).find((p) => p.name === n) || null;
      if (!tgt && (bhkNow === '2 BHK' || /\bews\b/i.test(receivedText))) tgt = byName('Ultimate English Villas');   // 2 BHK / EWS flat sirf English Villas me
      if (!tgt && bhkNow === '4 BHK') tgt = byName('Ultimate Heights');
      if (!tgt && ptNow && ptNow !== 'flat') tgt = getPropertyTypeProject(ptNow);
      if (tgt) {
        clearPending(phoneNumber);
        console.log('➡️ Branch: price (project chosen)');
        const budgetKnownNow = !!state.budget;
        const pr = buildPriceReply(tgt, lang, state.name, budgetKnownNow);
        if (pr) {
          priceGivenAt.set(`${phoneNumber}|${tgt.name}`, Date.now());
          return R([qualifyReply(phoneNumber, state, lang, pr)]);
        }
      }
    }
    if (pending.type === 'budget') {
      clearPending(phoneNumber);
      const isQuestion = /\?/.test(receivedText) || BUDGET_ASK_RE.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
        isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
      if (!isQuestion && BUDGET_ANSWER_RE.test(receivedText)) {
        console.log('➡️ Branch: budget answered');
        budgetDeclined.delete(phoneNumber);
        budgetAcked.set(phoneNumber, true);
        return R([buildBudgetReply(lang, state.currentProject || (suggestedProjectData(phoneNumber) || {}).name)]);
      }
      if (!isQuestion && !/\d/.test(receivedText) && wordCount(receivedText) <= 8 && NO_BUDGET_RE.test(receivedText)) {
        if (!budgetDeclined.get(phoneNumber)) {
          console.log('➡️ Branch: budget not shared -> range');
          budgetDeclined.set(phoneNumber, true);
          setPending(phoneNumber, 'budget');   // ab agar budget bata de to pakad lenge
          return R([buildNoBudgetReply(state.name || userName, lang)]);
        }
        // dobara "nahi pata" -> zor nahi, normal flow
      }
    }
    if (pending.type === 'purpose') {
      clearPending(phoneNumber);
      const isQuestion = /\?/.test(receivedText) || BUDGET_ASK_RE.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
        isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
      const purpose = isQuestion ? null : detectPurposeAnswer(receivedText);
      if (purpose) { purposeOf.set(phoneNumber, purpose); syncLead(phoneNumber, state); maybeQualify(phoneNumber, state); }
      if (purpose && state.budget) {   // budget pehle se pata hai -> sirf chhota jawab, budget dobara nahi
        console.log(`➡️ Branch: purpose answered = ${purpose} (budget known)`);
        return R([buildPurposeReply(purpose, lang).split('\n')[0]]);
      }
      if (purpose && !state.budget) {
        console.log(`➡️ Branch: purpose answered = ${purpose}`);
        setPending(phoneNumber, 'budget');   // ab agla jawab budget ka hoga
        return R([buildPurposeReply(purpose, lang)]);
      }
      // purpose jawab nahi tha (koi sawaal/aur baat) -> normal flow
    }
    if (pending.type === 'expert_or_visit') {
      const wantsExpert = /\b(expert|experts|senior|call|baat|connect|phone|talk|speak|bdm|manager)\b/i.test(receivedText) || /(एक्सपर्ट|एक्स्पर्ट|सीनियर|कॉल|बात)/.test(receivedText);
      const wantsVisit = /\b(visit|site|dekhne|dekhna|aana|aaunga|aaungi|dikha)\b/i.test(receivedText);
      if (wantsExpert && !wantsVisit && !state.bdmApproved) {
        console.log('➡️ Branch: chose expert');
        return approveBDM(phoneNumber, state, lang, 'BDM approved on');
      }
      if (wantsVisit) {
        console.log('➡️ Branch: chose site visit');
        return startVisitFlow(phoneNumber, state, lang);
      }
      if (isAffirmative(receivedText)) {          // sirf "haan" -> kaun sa, ek baar poochho
        console.log('➡️ Branch: yes, asking expert or visit');
        setPending(phoneNumber, 'expert_or_visit');
        return R([lang === 'english'
          ? `Sure 😊 Shall I connect you with our expert, or schedule a site visit for you?`
          : `Zaroor 😊 Kya main aapko hamare expert se connect karwa du, ya site visit schedule karwa du?`]);
      }
      if (isNegative(receivedText)) {
        console.log('➡️ Branch: expert/visit declined');
        clearPending(phoneNumber);
        return R([buildPoliteNoReply(lang)]);
      }
      clearPending(phoneNumber);   // client aage badh gaya -> normal flow
    }
    if (pending.type === 'bdm' || pending.type === 'visit') {
      if (isAffirmative(receivedText)) {
        console.log(`➡️ Branch: pending ${pending.type} accepted`);
        if (pending.type === 'bdm') return approveBDM(phoneNumber, state, lang, 'BDM approved on');
        return startVisitFlow(phoneNumber, state, lang);
      }
      if (isNegative(receivedText)) {
        console.log(`➡️ Branch: pending ${pending.type} declined`);
        clearPending(phoneNumber);
        return R([buildPoliteNoReply(lang)]);
      }
      clearPending(phoneNumber); // client moved on
    }
  }

  // 2b. Budget bata diya (pending na bhi ho, jaise client ne pehle project ka naam bola) -> sirf shukriya + kya jaanna hai (Gemini nahi)
  if (!budgetAcked.get(phoneNumber) && BUDGET_ANSWER_RE.test(receivedText) && wordCount(receivedText) <= 8 &&
    !/\?/.test(receivedText) && !BUDGET_ASK_RE.test(receivedText) && !isPriceQuery(receivedText) && !isLocationRequest(receivedText) &&
    !isDetailsRequest(receivedText) && !isOfficeRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
    console.log('➡️ Branch: budget answered (no pending)');
    budgetAcked.set(phoneNumber, true);
    budgetDeclined.delete(phoneNumber);
    return R([buildBudgetReply(lang, state.currentProject || (suggestedProjectData(phoneNumber) || {}).name)]);
  }

  // 3. Direct request for senior / call
  if ((isDirectBDMRequest(receivedText) || (isAskAndTell(receivedText) && !isPriceQuery(receivedText) && !isLocationRequest(receivedText) && !isDetailsRequest(receivedText))) && !state.bdmApproved) {
    console.log('➡️ Branch: direct BDM');
    return approveBDM(phoneNumber, state, lang, 'Requested BDM on');
  }

  // 3b. Office ka pata (kisi bhi project ki baat ke beech me bhi) -> hamare office ka address + map
  if (isOfficeRequest(receivedText)) {
    console.log('➡️ Branch: office location');
    return R([buildOfficeReply(lang, state.name, isOfficeLocationShare(receivedText))]);
  }

  // 3c. "Aaj konsa din / kaun si date hai" -> bas aaj ka din + date batao (visit flow chal raha ho to uska sawaal wapas)
  if (ASK_TODAY_RE.test(receivedText) && !/\b(visit|aana|aaunga|aaungi)\b/i.test(receivedText)) {
    console.log('➡️ Branch: today date');
    const today = getSmartDate('today');
    const line = lang === 'english' ? `Today is ${today} 😊` : `Aaj ${today} hai 😊`;
    if (state.askingVisitDate) return R([`${line}\n${lang === 'english' ? 'Which day would suit you for the visit?' : 'Visit ke liye aapko kaunsa din convenient rahega?'}`]);
    if (state.askingVisitTime) return R([`${line}\n${lang === 'english' ? 'What time would you like to come? (9:30 AM to 6:30 PM)' : 'Aap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)'}`]);
    return R([line]);
  }

  // 3d. "Vha kisse milunga / kaun milega / who will I meet" -> hamare project expert wahan milenge (naam nahi)
  if (/\b(kis\s*se|kisse|kisko|kon|kaun|who)\b/i.test(receivedText) && /\b(milu\w*|milun\w*|milna|milenge|mil\s*sakta|meet|miluga|milega)\b/i.test(receivedText) &&
    (['visit_pending', 'visit_scheduled'].includes(state.stage) || /\b(vha|vaha|vahan|wahan|wahaan|there|site|visit)\b/i.test(receivedText))) {
    console.log('➡️ Branch: site par kaun milega');
    const ans = lang === 'english'
      ? `Our project expert will meet you at the site, show you the whole property and explain everything 😊`
      : `Wahan hamare project expert aapse milenge, aapko poori property dikhayenge aur saari jaankari denge 😊`;
    const again = state.askingVisitDate
      ? (lang === 'english' ? `\n\nWhich day would you like to visit?` : `\n\nAap kaunsa din aana chahenge?`)
      : state.askingVisitTime ? (lang === 'english' ? `\n\nWhat time would you like to come? (9:30 AM to 6:30 PM)` : `\n\nAap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)`) : '';
    return R([ans + again]);
  }

  // 3e. [SITE PAR DIKHANE WALA] "Koi hai jo flat dikha de / property dikha sake / anyone to show" -> hamare project expert site par available hain, wo dikha denge
  if (/\b(koi|anyone|somebody|someone|any\s*one)\b/i.test(receivedText) &&
    /\b(dikha\w*|dikh\s*a\w*|show\w*|dekhna|dikhane|dikhayega|dikhaye)\b/i.test(receivedText) &&
    !isPriceQuery(receivedText) && !isDetailsRequest(receivedText)) {
    console.log('➡️ Branch: koi dikhane wala hai? -> project expert');
    const open = istMinutesNow() >= OFFICE_OPEN_MIN && istMinutesNow() <= OFFICE_CLOSE_MIN;
    const ans = open
      ? (lang === 'english'
        ? `Yes, our project expert is available at the site, and will show you the property and explain everything 😊`
        : `Ji haan, hamare project expert site par available hain, wo aapko property dikha denge aur saari jaankari bhi denge 😊`)
      : (lang === 'english'
        ? `Our project expert is available at the site from 9:30 AM to 6:30 PM, and will show you the property and explain everything 😊 What day and time would you like to come?`
        : `Hamare project expert site par subah 9:30 se shaam 6:30 tak available rehte hain, wo aapko property dikha denge aur saari jaankari denge 😊 Aap kab aana chahenge?`);
    return R([ans]);
  }

  // 3f. [VISIT ME "BATAUNGA"] visit ka din / time poochne par client kahe "kal bataunga / will let you know / husband se puchna hai / depends" -> din set mat karo, politely ruko, dobara sawaal mat dohrao
  if ((state.askingVisitDate || state.askingVisitTime) &&
    /\b(will|ill|i'll|shall)\s+(let\s+you\s+know|tell\s+you|inform|confirm|call|message|revert|update)|\b(let\s+you\s+know|get\s+back|revert)\b|\bdepends?\b|\bnot\s+sure\b|\bdecide\b|\b(husband|wife|family|parents?|papa|mummy|pati|biwi|ghar\s*(wal\w*|val\w*))\b|\b(bata\s*(dunga|dungi|ungi|unga|dunga|denge)|batau\s*nga|batau\s*ngi|bataunga|bataungi|confirm\s*kar\s*(dunga|dungi|ungi|unga)|puch\s*ke|pooch\s*ke|puchh\s*ke|soch\s*ke|sochkar|sochenge|dekhte\s*hain|dekh\s*ke\s*bata\w*)\b/i.test(receivedText) &&
    !(extractTime(receivedText, true) && /\b(am|pm|baje|bje|bjha|bjhe|bja|baj|bajey|bajhe|bjey|bajee|o'?clock)\b/i.test(receivedText))) {
    console.log('➡️ Branch: visit din/time baad me batayenge');
    const ans = lang === 'english'
      ? `No problem at all 😊 Take your time, and just message me the day and time whenever you are ready. Our project expert is available at the site from 9:30 AM to 6:30 PM and will show you the whole property.`
      : `Koi baat nahi ji 😊 Aap araam se decide kar lijiye, jab ready ho tab din aur time yahin bata dijiye. Hamare project expert site par subah 9:30 se shaam 6:30 tak available rehte hain aur aapko poori property dikha denge.`;
    return R([ans]);
  }

  // 3g. Time poochne par client ne sirf din dohraya ("Ok I will come tomorrow") -> din maan lo aur time hi poochho ("samajh nahi paya" nahi)
  if (state.askingVisitTime && !state.askingVisitDate && !extractTime(receivedText, true) && extractDay(receivedText) &&
    !/\?/.test(receivedText) && !isPriceQuery(receivedText) && !isLocationRequest(receivedText) && !isDirectBDMRequest(receivedText)) {
    const day = extractDay(receivedText);
    if (day === 'today' && istMinutesNow() > OFFICE_CLOSE_MIN) return R([buildTodayClosedReply(lang)]);
    console.log('➡️ Branch: visit time pending, din dohraya');
    state.visitDay = day;
    await saveState(state);
    return R([buildAskTimeReply(day, lang)]);
  }

  // 4. Active site-visit flow
  if (state.askingVisitDate) {
    const day = extractDay(receivedText);
    if (day) {
      if (day === 'today' && istMinutesNow() > OFFICE_CLOSE_MIN) {
        console.log('➡️ Branch: visit today after office hours');
        return R([buildTodayClosedReply(lang)]);
      }
      console.log('➡️ Branch: visit day');
      state.visitDay = day;
      const time = extractTime(receivedText);
      if (time && PERIOD_TIMES.includes(time)) {
        state.askingVisitDate = false;
        state.askingVisitTime = true;
        await saveState(state);
        return R([buildAskExactTimeReply(time, lang)]);
      }
      if (time) {
        const chk = checkVisitTime(day, time, lang);
        if (!chk.ok) {
          state.askingVisitDate = false;
          state.askingVisitTime = true;
          await saveState(state);
          return R([chk.msg]);
        }
        state.visitTime = time;
        return confirmVisit(phoneNumber, state, lang, currentProjectData);
      }
      state.askingVisitDate = false;
      state.askingVisitTime = true;
      await saveState(state);
      return R([buildAskTimeReply(day, lang)]);
    }
  }
  // Visit flow me samajh na aaye (na din, na time, na koi sawaal) -> Gemini ko nahi, wahi sawaal dobara
  if (state.askingVisitDate || state.askingVisitTime) {
    const asksSomething = /\?/.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
      isDetailsRequest(receivedText) || isInventoryDetailQuery(receivedText) || isOfficeRequest(receivedText) ||
      isDirectBDMRequest(receivedText) || wordCount(receivedText) > 6;
    const gotDay = state.askingVisitDate && extractDay(receivedText);
    const gotTime = state.askingVisitTime && extractTime(receivedText, true);
    if (!asksSomething && !gotDay && !gotTime) {
      if (detectedProject) {   // client ne visit ke beech project ka naam bola / badla -> use maan kar wahi sawaal dobara
        console.log('➡️ Branch: visit flow project confirm');
        const pn = state.currentProject || detectedProject.name;
        return R([state.askingVisitDate
          ? (lang === 'english' ? `Sure, we will plan the visit for ${pn} 😊 Which day would you like to come, tomorrow, day after, or a specific day like Sunday?`
            : `Theek hai, ${pn} ki site visit rakhte hain 😊 Aap kaunsa din aana chahenge, kal, parso, ya koi specific din (jaise Sunday)?`)
          : (lang === 'english' ? `Sure, ${pn} it is 😊 What time would you like to come? (9:30 AM to 6:30 PM)`
            : `Theek hai, ${pn} 😊 Aap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)`)]);
      }
      if (isNegative(receivedText)) {
        console.log('➡️ Branch: visit flow cancelled');
        state.askingVisitDate = false; state.askingVisitTime = false;
        await saveState(state);
        return R([buildPoliteNoReply(lang)]);
      }
      console.log('➡️ Branch: visit flow re-ask');
      return R([state.askingVisitDate
        ? (lang === 'english' ? `Sorry, I did not get that 🙏 Which day would you like to visit, tomorrow, day after, or a specific day like Sunday?`
          : `Maaf kijiye, samajh nahi paya 🙏 Aap kaunsa din aana chahenge, kal, parso, ya koi specific din (jaise Sunday)?`)
        : (lang === 'english' ? `Sorry, I did not get that 🙏 What time would you like to come? (9:30 AM to 6:30 PM)`
          : `Maaf kijiye, samajh nahi paya 🙏 Aap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)`)]);
    }
  }
  if (state.askingVisitTime) {
    const time = extractTime(receivedText, true);
    if (time && PERIOD_TIMES.includes(time)) {
      console.log('➡️ Branch: visit time sirf subah/shaam, exact time poochha');
      return R([buildAskExactTimeReply(time, lang)]);
    }
    if (time) {
      const chk = checkVisitTime(state.visitDay, time, lang);
      if (!chk.ok) { console.log('➡️ Branch: visit time outside office hours'); return R([chk.msg]); }
      console.log('➡️ Branch: visit time');
      state.visitTime = time;
      return confirmVisit(phoneNumber, state, lang, currentProjectData);
    }
  }

  // 4b. Bot ke sawaal par "nahi" -> Gemini ko dobara jawab dohrane nahi dena
  if (!brochureOnly && isNegative(receivedText) && !state.askingVisitDate && !state.askingVisitTime) {
    let lastBot = '';
    try { lastBot = await getLastBotMessage(phoneNumber); } catch (_) { }
    // bot ne pehle hi "No problem / Koi baat nahi" bola tha aur client phir "nahi" bola -> seedha dhanyavad
    if (/no problem|koi baat nahi|dhanyavad ji|thank you for your time|let me know whenever|ji zaroor|aur jaankari chahiye/i.test(String(lastBot || '')) && !/\?/.test(String(lastBot || ''))) {
      console.log('➡️ Branch: no again (polite close)');
      return R([buildCloseReply(lang)]);
    }
    if (/\?/.test(String(lastBot || ''))) {
      const nCount = (noThanksCount.get(phoneNumber) || 0) + 1;
      noThanksCount.set(phoneNumber, nCount);
      // doosri baar "nahi", ya bot ne pehle hi "aur kuch jaanna hai?" puchha tha -> bas dhanyavad bolke chat band
      if (nCount >= 2 || /anything else|aur kuch|kuch aur|koi aur/i.test(String(lastBot))) {
        console.log('➡️ Branch: no to bot question (polite close)');
        return R([buildCloseReply(lang)]);
      }
      console.log('➡️ Branch: no to bot question');
      return R([buildNoThanksReply(lang)]);
    }
  }

  // 5. New visit request
  if (!brochureOnly && isVisitRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
    console.log('➡️ Branch: visit request');
    return startVisitFlow(phoneNumber, state, lang);
  }

  // 5b. Price objection → caring AI reply (never the canned price card again)
  if (!brochureOnly && isPriceObjection(receivedText)) {
    console.log('➡️ Branch: price objection');
    updateLead(phoneNumber, {
      status: '💰 Price Concern',
      notes: `Price concern on: ${getBookingTimestamp()}`
    }).catch((err) => console.error('Sheet update error:', err.message));
    return askGemini(phoneNumber, receivedText, state, lang, { hint: OBJECTION_HINT, prefs });
  }

  // 10a. Size puchha (koi khaas size/corner/facing nahi) -> sabse chhota se sabse bada size, sheet se
  if (!brochureOnly && SIZE_HINT_NEEDED(receivedText) && wordCount(receivedText) <= 8 && !/\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|available|bacha|bache)\b/i.test(receivedText)) {
    const sizeTarget = detectedProject || currentProjectData;
    if (sizeTarget) {
      const range = await getSizeRange(sizeTarget.name);
      if (range) {
        console.log(`➡️ Branch: size range ${range.min}-${range.max}`);
        return R([buildSizeRangeReply(sizeTarget.name, range, lang)]);
      }
    }
  }

  // 5b2. Sirf "2 bhk flat" / "4 bhk chahiye" jaisa browse message -> us BHK ka project seedha batao (Gemini ko nahi), phir purpose / budget ka sawaal
  if (!pending && !detectedProject && detectBHK(receivedText) && !MEDIA_RE.test(receivedText)) {
    const toks = String(receivedText).toLowerCase().replace(/(\d)\s*(bhk|bh)\b/g, ' $1 bhk ').split(/[^a-z0-9\u0900-\u097F]+/).filter(Boolean);
    const FILLER = new Set(['do','you','have','any','there','is','are','got','has','can','i','we','get','show','me','tell','us','please','pls','sir','madam','1','2','3','4','5','bhk','bh','flat','flats','apartment','apartments','chahiye','chaiye','chahie','chahta','chahte','hai','ha','ka','ke','ki','liye','me','mein','need','want','looking','for','a','the','i','am','please','pls','hme','hamein','humein','mujhe','muje','dikhao','batao','bataiye','btao','show','yes','haan','ji','sir','bhai']);
    const bhkN = detectBHK(receivedText);
    const BHK_PROJECT = { '2 BHK': 'Ultimate English Villas', '4 BHK': 'Ultimate Heights', '3 BHK': 'Signature Heritage' };
    const tgt = Object.values(PROJECT_LOCATIONS).find((p) => p.name === BHK_PROJECT[bhkN]);
    if (tgt && toks.length && toks.every((t) => FILLER.has(t))) {
      console.log('➡️ Branch: BHK browse');
      // client pehle se kisi aur project par baat kar raha ho ("Do you have any 3BHK?") -> uska project mat badlo, sirf suggest karo
      const keepCurrent = state.currentProject && state.currentProject !== tgt.name;
      if (!keepCurrent) state.currentProject = tgt.name;
      if (!state.discussedProjects.includes(tgt.name)) state.discussedProjects.push(tgt.name);
      if (!keepCurrent) state.currentInterest = bhkN;
      await saveState(state);
      if (!keepCurrent) {
        syncLead(phoneNumber, state);
        updateLead(phoneNumber, { project: tgt.name }).catch((err) => console.error('Sheet update error:', err.message));
      }
      const kind = tgt.name === 'Signature Heritage' ? '3 BHK Duplex' : tgt.name === 'Ultimate Heights' ? '4 BHK Flat and Pent House' : '2 BHK Flat';
      const body = lang === 'english'
        ? `For ${bhkN} we have this project:\n🏢 *${tgt.name}*, ${kind} (${tgt.area})`
        : `${bhkN} ke liye humare paas ye project hai:\n🏢 *${tgt.name}*, ${kind} (${tgt.area})`;
      return R([qualifyReply(phoneNumber, state, lang, body, { typeReply: true })]);
    }
  }

  // 5c. Doori / landmark ka sawaal par abhi koi project chuna nahi gaya -> sirf wahi projects batao jinki baat hui, client chune; sawaal yaad rahega
  if (isDistanceQuestion(receivedText) && !pending && !detectedProject && !currentProjectData && !suggestedProjectData(phoneNumber) &&
    !isPriceQuery(receivedText) && !isDetailsRequest(receivedText)) {
    console.log('➡️ Branch: distance question, project not chosen');
    let names = [];
    try { names = projectsMentioned(await getLastBotMessage(phoneNumber)); } catch (_) { }
    if (names.length < 2) names = Object.values(PROJECT_LOCATIONS).map((p) => p.name);
    landmarkQuestion.set(phoneNumber, { text: receivedText, exp: Date.now() + PENDING_TTL });
    setPending(phoneNumber, 'landmark_project');
    return R([`${lang === 'english' ? 'Which project are you asking about?' : 'Aap kaunse project ke baare me puchh rahe hain?'}\n${names.map((n) => `• ${n}`).join('\n')}`]);
  }

  // 5d. Ek hi message me kai cheezein (doori + size + price, location + price...) -> sab ka ek saath jawab (price card akela nahi)
  if (!MEDIA_RE.test(receivedText) && (detectedProject || currentProjectData) && !isNegative(receivedText)) {
    const intents = [isPriceQuery(receivedText), isDistanceQuestion(receivedText) || isLocationRequest(receivedText),
      /\b(size|sizes|sqft|sq\s*ft|saiz|area)\b/i.test(receivedText) || /(साईज|साइज|आकार|क्षेत्रफल)/.test(receivedText)].filter(Boolean).length;
    if (intents >= 2) {
      console.log('➡️ Branch: kai sawaal ek saath → ek jawab (Gemini)');
      return askGemini(phoneNumber, receivedText, state, lang, { hint: COMBO_HINT, prefs });
    }
  }

  // 6. Inventory / plot detail / availability / math → Gemini with live sheet
  if (!brochureOnly && (isInventoryDetailQuery(receivedText) || (isPriceQuery(receivedText) && needsMathOrSpecifics(receivedText)))) {
    console.log('➡️ Branch: inventory → Gemini');
    return askGemini(phoneNumber, receivedText, state, lang, { prefs });
  }

  // 7. Location
  if (!brochureOnly && isLocationRequest(receivedText)) {
    console.log('➡️ Branch: location');
    if (/\boffice\b/i.test(receivedText)) return R([buildOfficeReply(lang, state.name, true)]);
    const target = detectedProject || currentProjectData || suggestedProjectData(phoneNumber);
    if (target) return R([qualifyReply(phoneNumber, state, lang, buildLocationReply(target, lang, state.name))]);
    setPending(phoneNumber, 'location_project');
    return R([lang === 'english'
      ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise or English Villas?`
      : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise ya English Villas?`]);
  }

  // 8. Price
  if (isPriceQuery(receivedText)) {
    console.log('➡️ Branch: price');
    const target = detectedProject || currentProjectData || suggestedProjectData(phoneNumber);
    const priceKey = `${phoneNumber}|${target ? target.name : ''}`;
    const lastGiven = priceGivenAt.get(priceKey);
    if (target && lastGiven && Date.now() - lastGiven < 30 * 60 * 1000) {
      console.log('➡️ Price already shared → Gemini');
      return askGemini(phoneNumber, receivedText, state, lang, { hint: PRICE_REPEAT_HINT, prefs });
    }
    const budgetKnown = !!state.budget;
    const reply = buildPriceReply(target, lang, state.name, budgetKnown);
    if (!target) setPending(phoneNumber, 'price_project');   // bot ne "kaunse project ka price?" puchha; client ka agla jawab (project / BHK / plot) aate hi price dena hai
    if (reply) {
      if (target) {
        priceGivenAt.set(priceKey, Date.now());
        return R([qualifyReply(phoneNumber, state, lang, reply)]);   // purpose (khud rehne / investment), phir budget
      }
      return R([reply]);
    }
    return askGemini(phoneNumber, receivedText, state, lang, { prefs });
  }

  // 8b. "Dusre project ki details" / "kisi bhi project ke baare me" / "konse konse projects hain" -> projects ki list (jo project chal raha hai wo "dusre" me nahi), phir client chune
  if (!detectedProject && !/\b(brochure|pdf|layout|floor\s*plan)\b/i.test(receivedText) &&
    (/\b(dusr[ae]|doosr[ae]|dusre|other|another|alag|koi\s*aur)\s+(\w+\s+)?projects?\b/i.test(receivedText) ||
      /\bkisi\s*(\w+\s+)?projects?\b/i.test(receivedText) || /\bkoi\s*bhi\s*projects?\b/i.test(receivedText) || /\bany\s*projects?\b/i.test(receivedText) ||
      /\b(kon[sc]e|which|kitne|all|saare|sabhi)\s*(kon[sc]e\s*)?(\w+\s+)?projects?\b/i.test(receivedText))) {
    console.log('➡️ Branch: projects ki list');
    const wantsOthers = /\b(dusr[ae]|doosr[ae]|dusre|other|another|alag|koi\s*aur)\b/i.test(receivedText);
    const list = Object.values(PROJECT_LOCATIONS).filter((p) => !(wantsOthers && p.name === state.currentProject));
    const lines = list.map((p) => `• *${p.name}* (${p.area}), ${p.type}`).join('\n');
    setPending(phoneNumber, 'details_project');
    return R([lang === 'english'
      ? `${wantsOthers ? 'Our other projects are' : 'We have these projects'}:\n${lines}\n\nWhich one would you like to know about?`
      : `${wantsOthers ? 'Hamare baaki projects ye hain' : 'Hamare paas ye projects hain'}:\n${lines}\n\nKiski details bhejun?`]);
  }

  // 9. Brochure / details  (ya bot ne "kaunse project ki details?" puchha tha aur client ne sirf project ka naam bataya)
  if (isDetailsRequest(receivedText) || (pending && pending.type === 'details_project' && detectedProject)) {
    console.log('➡️ Branch: details');
    let target = detectedProject || currentProjectData || suggestedProjectData(phoneNumber);
    if (!target) {
      // pichhle bot message me sirf EK project ho tabhi wahi maano (4 projects ki list ho to koi ek mat uthao)
      try {
        const only = projectsMentioned(await getLastBotMessage(phoneNumber));
        if (only.length === 1) target = Object.values(PROJECT_LOCATIONS).find((p) => p.name === only[0]) || null;
      } catch (_) { }
    }
    if (!target && state.currentInterest) {
      const pt = ['flat', 'plot', 'duplex', 'villa'].find((t) => String(state.currentInterest).toLowerCase().includes(t));
      if (pt) target = getPropertyTypeProject(pt);
    }
    if (!target) {
      setPending(phoneNumber, 'details_project');   // pehle project poochho; client ka jawab (project ka naam) aate hi PDF jayegi
      return R([lang === 'english'
        ? `Which project's details would you like?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas`
        : `Kaunse project ki details chahiye?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas`]);
    }

    const media = PROJECT_MEDIA[target.name];
    state.currentProject = target.name;
    state.stage = 'interested';
    await saveState(state);
    updateLead(phoneNumber, qualifiedSet.has(phoneNumber) ? { project: target.name } : { project: target.name, status: '🟢 Interested' })
      .catch((err) => console.error('Sheet update error:', err.message));

    const wantsPhotos = /\b(photos?|pics?|pictures?|images?|tasveer)\b/i.test(receivedText);
    const text = wantsPhotos
      ? (lang === 'english' ? `The photos and details of ${target.name} are in its brochure, sending it right away 📤` : `${target.name} ki photos aur details brochure me hain, abhi bhej raha hu 📤`)
      : (lang === 'english' ? `Sending ${target.name} details right away 📤` : `${target.name} ki details bhej raha hu abhi 📤`);
    const after = media
      ? async () => {
        try { await sendDetailsAndAsk(phoneNumber, target.name, media, lang, io); }
        catch (err) { console.error('Media send error:', err.message); }
      }
      : null;
    const alsoLoc = MEDIA_RE.test(receivedText) && /\b(location|address|map|link|pin|direction|directions)\b/i.test(receivedText);   // "videos aur location bhejo"
    return R([alsoLoc ? buildLocationReply(target, lang, state.name) : null, text], after);
  }

  // 10. Greeting
  if (isGreeting(receivedText)) {
    console.log('➡️ Branch: greeting');
    if (state.stage === 'new') {
      state.stage = 'browsing';
      await saveState(state);
      return R([buildWelcomeMessage(state.name || userName, lang, receivedText)]);
    }
    return R([lang === 'english'
      ? `${nameStr(state.name)}hello again! 😊 How can I help you today?`
      : `${nameStr(state.name)}namaste! 😊 Bataiye, main aapki kya madad kar sakta hu?`]);
  }

  // 10b. Client ne sirf project ka naam bola -> koi jaankari nahi, bas puchho kya jaanna hai
  if (detectedProject && wordCount(receivedText) <= 3 && !/\?/.test(receivedText) && !detectPropertyType(receivedText)) {
    console.log('➡️ Branch: project name only');
    return R([lang === 'english'
      ? `${nameStr(state.name)}great choice! What would you like to know about ${detectedProject.name}, size, price or location?`
      : `${nameStr(state.name)}achha choice! Aap ${detectedProject.name} ke baare me kya jaanna chahenge, size, price ya location?`]);
  }

  // 11. Property type browsing (only for short browsing messages, never for detailed questions)
  const propertyType = detectPropertyType(receivedText);
  if (propertyType && !detectedProject && wordCount(receivedText) <= 5) {
    console.log('➡️ Branch: property type');
    const suggested = getPropertyTypeProject(propertyType);
    // plot / flat me do project hain, client ne abhi chuna nahi -> currentProject set nahi karte (sirf duplex / villa me ek hi project hai)
    if (suggested && (propertyType === 'duplex' || propertyType === 'villa')) state.currentProject = suggested.name;
    state.currentInterest = propertyType;
    await saveState(state);
    syncLead(phoneNumber, state);
    const reply = buildPropertyTypeReply(propertyType, state.name, lang);
    if (reply) {
      return R([fixSpell(qualifyReply(phoneNumber, state, lang, reply, { typeReply: true }))]);   // pehle purpose (khud rehne / investment), phir budget
    }
  }

  // 11a. Expert ka call pehle hi approve ho chuka hai aur client "ha / ok" bole -> wahi jawab dobara nahi, ek chhoti nayi line
  if (state.stage === 'bdm_approved' && !pending && (isAffirmative(receivedText) || ACK_RE.test(norm(receivedText)) || isAskAndTell(receivedText))) {
    console.log('➡️ Branch: BDM already approved, ack');
    if (bdmAckSent.has(phoneNumber)) return R([buildAckReply(lang)]);   // ye line ek hi baar, uske baad normal chhota jawab
    bdmAckSent.add(phoneNumber);
    return R([lang === 'english' ? `Noted 🙏 Our expert will call you shortly.` : `Ji, note kar liya 🙏 Hamare expert jald hi aapko call karenge.`]);
  }

  // 11b. Sirf "ok / thik hai / thanks" jaisa message (koi sawaal nahi, koi offer pending nahi) -> chhota jawab, Gemini se banawati baat nahi
  if (ACK_RE.test(norm(receivedText))) {
    console.log('➡️ Branch: acknowledgement');
    return R([buildAckReply(lang)]);
  }

  // 12. Everything else → Gemini
  console.log('➡️ Branch: Gemini fallback');
  return askGemini(phoneNumber, receivedText, state, lang, { prefs });
}

// ── SIZE range: starting (sabse chhota) se sabse bada size, sheet se (Gemini ke bharose nahi) ──
const sizeNum = (v) => {
  const n = parseFloat(String(v || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/)?.[0]);
  return Number.isFinite(n) && n >= 100 && n <= 50000 ? n : null;
};
async function getSizeRange(projectName) {
  const key = norm(projectName);
  // 1. Live inventory sheet
  try {
    const inv = require('../services/inventoryService');
    if (typeof inv.getAllInventoryData === 'function') {
      const { inventory } = await inv.getAllInventoryData();
      const sizes = (inventory || [])
        .filter((u) => norm(u.project).includes(key) || key.includes(norm(u.project)) && norm(u.project).length > 3)
        .map((u) => sizeNum(u.size) || sizeNum(u.dimension))
        .filter(Boolean);
      if (sizes.length) return { min: Math.min(...sizes), max: Math.max(...sizes) };
    }
  } catch (e) { console.log('⚠️ Size range (inventory) warning:', e.message); }
  // 2. projectData.js (jaise "Plot size per duplex: 987 - 2,000 sq.ft")
  try {
    const sp = PROJECT_SHEET[SHEET_KEY[projectName]];
    const txt = JSON.stringify(sp || {});
    const m = txt.match(/(\d[\d,]*)\s*-\s*(\d[\d,]*)\s*sq/i);
    if (m) {
      const a = sizeNum(m[1]), b = sizeNum(m[2]);
      if (a && b) return { min: Math.min(a, b), max: Math.max(a, b) };
    }
  } catch (e) { /* ignore */ }
  return null;
}
const buildSizeRangeReply = (project, range, lang) => {
  if (range.min === range.max) {
    return lang === 'english' ? `${project} has a size of ${range.min} sqft.` : `${project} me size ${range.min} sqft ka hai.`;
  }
  return lang === 'english'
    ? `${project} sizes start from ${range.min} sqft and go up to ${range.max} sqft.`
    : `${project} me size ${range.min} sqft se shuru hokar ${range.max} sqft tak hai.`;
};

// ── Chat ke flow ke hisaab se expert / site visit ka sawaal ──
// Client ko jab kai cheezein pata chal chuki hon (price, details, location, size, units, amenities, possession...)
// tab ek baar puchte hain: "Aapko aur details jaanni ho to expert se connect karwa du ya site visit schedule karwa du?"
const topicsSeen = new Map();     // phone -> Set(topic) jo client ko bata diye gaye
const flowAskedAt = new Map();    // phone -> last time ye sawaal puchha gaya
const FLOW_TOPICS_NEEDED = 3;     // itne alag topics pata chalne ke baad hi
const FLOW_MSGS_NEEDED = 3;       // aur client ke itne jaankari-wale messages ke baad hi
const flowInfoMsgs = new Map();   // phone -> kitne messages me client ne kuch puchha
const FLOW_ASK_GAP_MS = 20 * 60 * 1000;
function topicsOf(text) {
  const t = String(text || '');
  const out = [];
  if (isPriceQuery(t)) out.push('price');
  if (isLocationRequest(t) || isOfficeRequest(t)) out.push('location');
  if (isDetailsRequest(t)) out.push('details');
  if (/\b(size|sizes|sqft|sq\s*ft|bhk|area|kitna\s*bada)\b/i.test(t)) out.push('size');
  if (isInventoryDetailQuery(t) || /\b(units?|total|floors?|towers?)\b/i.test(t)) out.push('units');
  if (/\b(amenit\w*|facilit\w*|park|garden|school|hospital|nearby|distance|metro|club|gym|pool|security)\b/i.test(t)) out.push('amenities');
  if (/\b(possession|ready|rera|registry|approval|kab\s*tak|kab\s*milega)\b/i.test(t)) out.push('possession');
  return out;
}
async function applyFlowAsk(phoneNumber, text, result, lang) {
  const topics = topicsOf(text);
  if (!topics.length) return;                                  // ye message koi jaankari ka sawaal nahi tha
  let seen = topicsSeen.get(phoneNumber);
  if (!seen) { seen = new Set(); topicsSeen.set(phoneNumber, seen); }
  topics.forEach((x) => seen.add(x));
  flowInfoMsgs.set(phoneNumber, (flowInfoMsgs.get(phoneNumber) || 0) + 1);
  if (seen.size < FLOW_TOPICS_NEEDED || flowInfoMsgs.get(phoneNumber) < FLOW_MSGS_NEEDED) return;
  if (!result || !result.replies || !result.replies.length || result.after) return;   // details/PDF flow apna sawaal khud puchta hai
  if (getPending(phoneNumber)) return;                          // koi aur sawaal pehle se jawab ka intezaar kar raha hai
  const last = flowAskedAt.get(phoneNumber);
  if (last && Date.now() - last < FLOW_ASK_GAP_MS) return;
  const state = await getUserState(phoneNumber).catch(() => null);
  if (state && ['visit_pending', 'visit_scheduled', 'bdm_approved'].includes(state.stage)) return;
  const lastReply = String(result.replies[result.replies.length - 1] || '');
  if (/\?\s*$/.test(lastReply.trim())) return;                 // reply pehle se ek sawaal par khatam ho raha hai (ek hi sawaal)
  result.replies[result.replies.length - 1] = `${lastReply.trim()}\n\n${visitQuestion(lang)}`;
  setPending(phoneNumber, 'expert_or_visit');
  flowAskedAt.set(phoneNumber, Date.now());
  gemQuestionCount.set(phoneNumber, 0);
  console.log(`➡️ Flow ask: ${[...seen].join(', ')} pata chal gaya -> expert/visit sawaal`);
}

// Meta ek hi link ki file yaad (cache) rakhta hai -> PDF badalne par purani aati thi.
// Link ke aage file ke badalne ka time jod dete hain: file badlegi to link naya, Meta nayi file layega.
function withFileVersion(url) {
  try {
    const clean = String(url).split('?')[0];
    const m = clean.match(/\/(?:files\/)?brochures\/(.+)$/);
    if (!m) return url;
    const file = path.join(__dirname, '..', 'public', 'brochures', decodeURIComponent(m[1]));
    const v = Math.floor(fs.statSync(file).mtimeMs / 1000);
    return `${clean}?v=${v}`;
  } catch (e) { return url; }
}

// Brochure bhejna + uske baad ek hi sawaal (expert se connect ya site visit).
// sendProjectMedia ka apna "Site visit karna chahenge?" wala follow-up nahi chalega; yahan khud PDF bhejte hain aur har step terminal me likhte hain.
async function sendDetailsAndAsk(phoneNumber, projectName, media, lang, io, skipAsk = false) {
  let sentAny = false;
  if (media && typeof sendPDF === 'function') {
    const checked = await checkMediaUrls(media, projectName);
    for (const key of ['brochure', 'floorPlan']) {
      const item = checked[key];
      if (!item || !item.url) continue;
      let ok = false;
      let errorReason = '';
      try { ok = await sendPDF(phoneNumber, withFileVersion(item.url), item.filename, '', (reason) => { errorReason = reason; }); }
      catch (e) { errorReason = e.message; console.error(`❌ ${projectName} ${key} PDF error:`, e.message); }
      // Dashboard ki chat me PDF dikhe (na jaye to wajah ke saath "failed" dikhe)
      await saveMessage({
        phoneNumber, direction: 'outbound', type: 'document', content: item.filename, mediaUrl: item.url,
        waMessageId: typeof ok === 'string' ? ok : '', status: ok ? 'sent' : 'failed', errorReason, io
      });
      console.log(`📄 ${projectName} ${key} PDF ${ok ? 'BHEJ DIYA' : 'NAHI GAYA'} → ${withFileVersion(item.url)}`);
      if (ok) sentAny = true;
      await wait(1200);
    }
  } else if (media) {
    try { await sendProjectMedia(phoneNumber, projectName, media, lang); sentAny = true; }
    catch (e) { console.error('Media send error:', e.message); }
  }
  // PDF na jaye to koi extra message nahi (sirf terminal me log)
  if (!sentAny) { console.warn(`⚠️ ${projectName}: koi PDF nahi gaya, client ko kuch nahi bheja`); return; }
  if (skipAsk) return;
  await deliverReplies(phoneNumber, [lang === 'english'
    ? `Once you have gone through the details, shall I connect you with our expert, or schedule a site visit for you?`
    : `Aapne details dekh li ho to kya main aapko hamare expert se connect karwa du, ya site visit schedule karwa du?`], io);
  setPending(phoneNumber, 'expert_or_visit');
  flowAskedAt.set(phoneNumber, Date.now());
}

// ════════════════════════════════════════════════
// SENDING (never silent, retries once)
// ════════════════════════════════════════════════
async function deliverReplies(phoneNumber, replies, io) {
  for (const rawReply of replies) {
    const isButtons = !!rawReply && typeof rawReply === 'object' && Array.isArray(rawReply.buttons);
    const replyText = isButtons ? useClientWord(rawReply.text) : useClientWord(capFirst(rawReply));
    if (!replyText || !String(replyText).trim()) { console.log('⚠️ Empty reply skipped'); continue; }

    await wait(Math.min(humanDelayMs(replyText) || 1200, 3500));

    let sent;
    if (isButtons) {
      sent = await sendButtonMessage(phoneNumber, replyText, rawReply.buttons);
      if (!sent) { // buttons na ja paayein to 1/2 wala text bhej do
        console.log('⚠️ Buttons failed, sending text fallback');
        sent = await sendReply(phoneNumber, useClientWord(rawReply.fallbackText || rawReply.text));
      }
    } else {
      sent = await sendReply(phoneNumber, replyText);
      if (!sent) {
        console.log('⚠️ sendReply failed, retrying once...');
        await wait(1000);
        sent = await sendReply(phoneNumber, replyText);
      }
    }

    if (sent) {
      noteBotProjects(phoneNumber, replyText);
      trackBotReply(phoneNumber, replyText).catch(() => { });
      saveMessage({ phoneNumber, direction: 'outbound', content: replyText, timestamp: new Date(), io })
        .catch((err) => console.error('Save error:', err.message));
    } else {
      console.error('❌ Reply could not be sent to', phoneNumber);
    }
  }
}

// ════════════════════════════════════════════════
// TEST RESET  (sirf testing ke liye)
// LIVE HONE PAR: TEST_RESET_ENABLED = false kar do, ya ye poora section aur handleIncoming ka "TEST RESET" block delete kar do.
// Test number se "restart" bhejne par us number ki saari purani chat bot bhool jata hai aur naya shuru hota hai.
// ════════════════════════════════════════════════
const TEST_RESET_ENABLED = true;
const TEST_RESET_NUMBERS = ['7803049124','9039056497', '6232801561'];
const TEST_RESET_WORDS = /^\s*(restart|reset)\s*[.!]*\s*$/i;

function isTestReset(phone, text) {
  if (!TEST_RESET_ENABLED) return false;
  if (!TEST_RESET_WORDS.test(String(text || ''))) return false;
  const digits = String(phone || '').replace(/\D/g, '');
  return TEST_RESET_NUMBERS.some((n) => digits.endsWith(String(n).replace(/\D/g, '').slice(-10)));
}

async function runTestReset(phoneNumber, io) {
  try {
    const UserState = require('../models/UserState');
    await UserState.findOneAndDelete({ phoneNumber });   // naam, project, budget, language, stage
    await Message.deleteMany({ phoneNumber });           // purane messages (Gemini ki history + dashboard)
    await Conversation.deleteOne({ phoneNumber });
  } catch (e) {
    console.error('Test reset DB error:', e.message);
  }
  clearPending(phoneNumber);
  langLock.delete(phoneNumber);
  nameCounter.delete(phoneNumber);
  prefsMemory.delete(phoneNumber);
  gemQuestionCount.delete(phoneNumber);
  topicsSeen.delete(phoneNumber);
  flowInfoMsgs.delete(phoneNumber);
  budgetAcked.delete(phoneNumber);
  flowAskedAt.delete(phoneNumber);
  budgetDeclined.delete(phoneNumber);
  for (const k of [...priceGivenAt.keys()]) if (k.startsWith(`${phoneNumber}|`)) priceGivenAt.delete(k);
  if (io) { try { io.emit('conversation_updated', { phoneNumber, deleted: true }); } catch (_) { } }
  console.log(`🔄 TEST RESET done for ${phoneNumber}`);
  await sendReply(phoneNumber, `✅ Chat reset done.`);
}

// ════════════════════════════════════════════════
// PER-USER QUEUE + DEDUPE
// ════════════════════════════════════════════════
const queues = new Map();
function enqueue(key, task) {
  const prev = queues.get(key) || Promise.resolve();
  const next = prev.catch(() => { }).then(task);
  queues.set(key, next);
  next.finally(() => { if (queues.get(key) === next) queues.delete(key); }).catch(() => { });
  return next;
}

const seenMessageIds = new Map();
function alreadySeen(id) {
  if (!id) return false;
  const now = Date.now();
  for (const [k, ts] of seenMessageIds) if (now - ts > 10 * 60 * 1000) seenMessageIds.delete(k);
  if (seenMessageIds.has(id)) return true; 
  seenMessageIds.set(id, now);
  return false;
}

// SHARED DATABASE LOCK: ek WhatsApp message ko sirf EK server process karega (do server chal rahe hon tab bhi).
// Pehla server message ka id database me likh leta hai; doosre ko "duplicate" milta hai aur wo chup rehta hai.
function getClaimModel() {
  return mongoose.models.ProcessedWaMessage || mongoose.model('ProcessedWaMessage', new mongoose.Schema({
    waMessageId: { type: String, required: true, unique: true, index: true },
    createdAt: { type: Date, default: Date.now, expires: 86400 } // 1 din baad apne aap hat jata hai
  }));
}

async function claimMessage(id) {
  if (!id) return true;
  try {
    await Promise.race([
      getClaimModel().create({ waMessageId: id }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('claim timeout')), 3000))
    ]);
    return true;
  } catch (e) {
    if (e && e.code === 11000) return false;            // pehle hi kisi ne le liya
    console.error('Claim check skipped:', e.message);   // DB problem: message ko rokna nahi
    return true;
  }
}

// Ek hi client ka WAHI sawaal dobara aaye (jaise server band tha, message atak gaya, phir client ne dobara bheja)
// -> jis ko pehle jawab mil chuka, dobara jawab nahi jayega.
//    Lamba sawaal (12+ akshar): 2 minute ke andar same text ignore.
//    Chhota jawab ("nhi", "ok", "haan"): sirf 10 second ke andar, kyunki wo alag alag sawaalon ke jawab me asli bhi ho sakte hain.
const recentInbound = new Map();   // phone -> { text, at }
function isDuplicateInbound(phone, text) {
  const now = Date.now();
  const t = norm(text);
  const prev = recentInbound.get(phone);
  const windowMs = t.length >= 12 && !isBrochureRequest(text) ? 120000 : 10000;   // brochure dobara maange to chup nahi rehna
  if (prev && prev.text === t && now - prev.at < windowMs) return true;   // 'at' ko badalte nahi, window pehle jawab se gini jaati hai
  recentInbound.set(phone, { text: t, at: now });
  return false;
}

async function handleIncoming(message, value, io) {
  if (!(await claimMessage(message.id))) {
    console.log(`⏭️ Message ${message.id} pehle hi kisi aur server/process ne le liya, skip`);
    return;
  }
  const phoneNumber = message.from;
  const userName = value.contacts?.[0]?.profile?.name || 'Friend';
  const messageId = message.id;
  const msgTimestamp = new Date(parseInt(message.timestamp, 10) * 1000 || Date.now());

  let receivedText = '';
  if (message.type === 'text') receivedText = message.text?.body?.trim() || '';
  else if (message.type === 'button') receivedText = message.button?.text?.trim() || '';
  else if (message.type === 'interactive') {
    receivedText = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
  }

  // Client ne koi asli message nahi bheja (chat khol ke chhod diya, request_welcome, system, reaction...) -> bot kuch nahi bolega
  const REPLY_MEDIA_TYPES = ['image', 'audio', 'voice', 'video', 'document', 'sticker', 'location', 'contacts'];
  if (!receivedText && !REPLY_MEDIA_TYPES.includes(message.type)) {
    console.log(`⏭️ Ignored event (no client message): type=${message.type} from ${phoneNumber}`);
    return;
  }

  console.log(`📩 Incoming event id=${messageId} type=${message.type} from=${phoneNumber} text="${String(receivedText).slice(0, 60)}"`);
  if (receivedText && isDuplicateInbound(phoneNumber, receivedText)) {
    console.log(`⏭️ Duplicate message ignored (same text within 10s) id=${messageId}`);
    return;
  }

  markAsReadWithTyping(messageId).catch(() => { });

  // TEST RESET (sirf test number, live hone par hata dena)
  if (isTestReset(phoneNumber, receivedText)) {
    await runTestReset(phoneNumber, io);
    return;
  }

  // Non-text (image, audio, sticker...) → polite reply instead of silence
  if (!receivedText) {
    if (!phoneNumber) return;
    const state = await getUserState(phoneNumber).catch(() => null);
    const lang = state?.language || 'hinglish';
    await deliverReplies(phoneNumber, [buildNonTextReply(lang)], io);
    return;
  }

  await Promise.all([
    saveMessage({
      phoneNumber, contactName: userName, direction: 'inbound',
      content: receivedText, waMessageId: messageId, timestamp: msgTimestamp, io
    }),
    createNewLead(phoneNumber, userName, receivedText).catch(() => { })
  ]);
  autoUpdateStatus(phoneNumber).catch(() => { });

  await runPipeline(phoneNumber, userName, receivedText, io, {});
}

// Message samajhna + jawab bhejna (ek message ho ya kai messages jod kar)
// Client ne brochure ke saath kuch aur bhi poochha (price / location / visit) -> us jawab ke baad brochure bhi bhejo
async function attachBrochure(phoneNumber, text, result, io) {
  if (!result || result.after || !isBrochureRequest(text)) return result;
  const state = await getUserState(phoneNumber).catch(() => null);
  const media = state && PROJECT_MEDIA[state.currentProject];
  if (!media) return result;
  result.after = () => sendDetailsAndAsk(phoneNumber, state.currentProject, media, langLock.get(phoneNumber) || 'hinglish', io, true);
  return result;
}

async function runPipeline(phoneNumber, userName, receivedText, io, opts) {
  let result;
  try {
    result = await processMessage(phoneNumber, userName, receivedText, io, opts);
    result = await attachBrochure(phoneNumber, receivedText, result, io);
  } catch (err) {
    console.error('❌ processMessage crashed:', err);
    result = R([humanFallback('hinglish')]);
    setPending(phoneNumber, 'bdm');
  }

  try { await applyFlowAsk(phoneNumber, receivedText, result, langLock.get(phoneNumber) || 'hinglish'); }
  catch (e) { console.error('Flow ask error:', e.message); }
  await deliverReplies(phoneNumber, result.replies, io);
  if (typeof result.after === 'function') {
    try { await result.after(); } catch (e) { console.error('After-send error:', e.message); }
  }
  console.log('========== DONE ==========\n');
}

// ════════════════════════════════════════════════
// JALDI-JALDI AAYE MESSAGES: thoda ruk ke sab ek saath padho, phir ek hi jawab
// Client ke aakhri message ke BATCH_WAIT_MS baad (aur pehle message se zyada se zyada BATCH_MAX_MS) bot padhna shuru karta hai.
// ════════════════════════════════════════════════
const BATCH_WAIT_MS = 3000;
const BATCH_MAX_MS = 8000;
const inboundBuffers = new Map();   // phone -> { items: [{ message, value }], timer, firstAt }

function inboundText(m) {
  if (m.type === 'text') return (m.text?.body || '').trim();
  if (m.type === 'button') return (m.button?.text || '').trim();
  if (m.type === 'interactive') return (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || '').trim();
  return null;   // image / audio / sticker waghera
}

function queueInbound(message, value, io) {
  const phone = message.from;
  markAsReadWithTyping(message.id).catch(() => { });   // client ko turant "read" dikhe
  let b = inboundBuffers.get(phone);
  if (!b) { b = { items: [], timer: null, firstAt: Date.now() }; inboundBuffers.set(phone, b); }
  b.items.push({ message, value });
  if (b.timer) clearTimeout(b.timer);
  const wait = Math.max(300, Math.min(BATCH_WAIT_MS, BATCH_MAX_MS - (Date.now() - b.firstAt)));
  b.timer = setTimeout(() => {
    inboundBuffers.delete(phone);
    enqueue(phone, () => handleIncomingBatch(b.items, io))
      .catch((err) => console.error('❌ Handler Error:', err.message));
  }, wait);
}

async function handleIncomingBatch(items, io) {
  if (items.length === 1) return handleIncoming(items[0].message, items[0].value, io);
  const phoneNumber = items[0].message.from;
  const texts = items.map((i) => inboundText(i.message));
  // image / audio ya test-reset beech me ho to pehle jaisa: ek ek karke
  if (texts.some((t) => !t) || texts.some((t) => isTestReset(phoneNumber, t))) {
    for (const it of items) await handleIncoming(it.message, it.value, io);
    return;
  }
  const kept = [];
  for (const it of items) { if (await claimMessage(it.message.id)) kept.push(it); }
  if (!kept.length) return;
  const userName = items[0].value.contacts?.[0]?.profile?.name || 'Friend';
  console.log(`📦 ${kept.length} messages ek saath padh raha hu from=${phoneNumber}: ${kept.map((i) => `"${inboundText(i.message).slice(0, 40)}"`).join(' | ')}`);
  // dashboard / sheet me har message alag dikhe
  for (const it of kept) {
    const t = inboundText(it.message);
    await Promise.all([
      saveMessage({
        phoneNumber, contactName: userName, direction: 'inbound', content: t, waMessageId: it.message.id,
        timestamp: new Date(parseInt(it.message.timestamp, 10) * 1000 || Date.now()), io
      }),
      createNewLead(phoneNumber, userName, t).catch(() => { })
    ]);
  }
  autoUpdateStatus(phoneNumber).catch(() => { });
  const uniq = [];
  for (const it of kept) { const t = inboundText(it.message); if (!uniq.length || norm(uniq[uniq.length - 1]) !== norm(t)) uniq.push(t); }
  recentInbound.set(phoneNumber, { text: norm(uniq[uniq.length - 1]), at: Date.now() });
  await runPipeline(phoneNumber, userName, uniq.join(' | '), io, { batch: uniq.length });
}

// ════════════════════════════════════════════════
// DELIVERY STATUS (WhatsApp batata hai: sent / delivered / read / failed)
// WhatsApp link lene ke baad bhi PDF fail kar sakta hai; wo sirf yahin pata chalta hai.
// ════════════════════════════════════════════════
const STATUS_BEFORE = {                       // naya status -> kin purane status par lagega (read se wapas delivered na ho)
  sent: [],
  delivered: ['sent', 'failed'],
  read: ['sent', 'delivered', 'failed'],
  failed: ['sent']
};
async function applyDeliveryStatus(st, io, retry = true) {
  const allowed = STATUS_BEFORE[st?.status];
  if (!st?.id || !allowed || !allowed.length) return;
  const err = st.errors?.[0];
  const errorReason = st.status === 'failed' ? (err?.error_data?.details || err?.message || err?.title || 'Unknown error') : '';
  if (st.status === 'failed' && retry) console.error(`❌ WhatsApp delivery failed to ${st.recipient_id}: [${err?.code || '-'}] ${errorReason}`);
  const updated = await Message.findOneAndUpdate(
    { waMessageId: st.id, direction: 'outbound', status: { $in: allowed } },
    { status: st.status, errorReason },
    { returnDocument: 'after' }
  );
  if (updated) { if (io) io.emit('message_status', updated); return; }
  // status kabhi kabhi message save hone se pehle aa jata hai -> ek baar thodi der baad phir dekho
  if (retry) setTimeout(() => applyDeliveryStatus(st, io, false).catch((e) => console.error('Status update error:', e.message)), 3000);
}

// ════════════════════════════════════════════════
// WEBHOOK
// ════════════════════════════════════════════════
exports.handleWebhook = async (req, res) => {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    if (mode === 'subscribe' && token === VERIFY_TOKEN) return res.status(200).send(challenge);
    return res.status(403).send('Forbidden');
  }

  res.status(200).send('OK');

  try {
    const body = req.body;
    const io = req.app.get('io');
    if (body?.object !== 'whatsapp_business_account') return;

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;
        for (const st of value?.statuses || []) {
          applyDeliveryStatus(st, io).catch((e) => console.error('Status update error:', e.message));
        }
        if (!value?.messages?.length) continue;

        for (const message of value.messages) {
          if (!message?.from || alreadySeen(message.id)) continue;
          queueInbound(message, value, io);
        }
      }
    }
  } catch (err) {
    console.error('❌ Webhook Error:', err.message);
  }
};

exports.clearChat = async (req, res) => {
  try {
    const UserState = require('../models/UserState');
    await UserState.findOneAndDelete({ phoneNumber: req.params.phone });
    clearPending(req.params.phone);
    langLock.delete(req.params.phone);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}; 

exports.clearAllChats = async (req, res) => {
  try {
    const UserState = require('../models/UserState');
    await UserState.deleteMany({});
    pendingOffers.clear();
    langLock.clear();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// Har minute check: 5 min se purana (ya abhi tak load hi nahi hua) to dobara padho. Pehli baar fail ho to 5 min intezaar nahi karna padta.
setInterval(() => { if (!livePricesAt || Date.now() - livePricesAt > 5 * 60 * 1000) refreshLivePrices(); }, 60 * 1000);

(async () => {
  if (!Object.keys(LIVE_PRICES).length) await loadPricesFromDb();   // file nahi mili (naya deploy) -> database backup se turant price
  await refreshLivePrices();
  try { await testConnection(); } catch (e) { console.error('Sheets test failed:', e.message); }
  try { await testInventoryConnection(); } catch (e) { console.error('Inventory test failed:', e.message); }
})();

setInterval(async () => {
  try { await markColdLeads(); } catch (e) { console.error('markColdLeads error:', e.message); }
}, 60 * 60 * 1000);