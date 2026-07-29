
// const axios = require('axios');
// const { VertexAI } = require('@google-cloud/vertexai');
// const Conversation = require('../models/Conversation');
// const Message = require('../models/Message');
// const {
//   createNewLead,
//   updateLead,
//   autoUpdateStatus,
//   markColdLeads,
//   testConnection
// } = require('../services/sheetsService');
// const {
//   getAllInventoryData,
//   searchInventory,
//   getInventoryByProject,
//   getInventoryByType,
//   formatInventoryForAI,
//   getInventorySummary,
//   testInventoryConnection
// } = require('../services/inventoryService');

// // ────────────────────────────────────────────────
// // ENV VARIABLES
// // ────────────────────────────────────────────────
// const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
// const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
// const VERIFY_TOKEN    = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// // ────────────────────────────────────────────────
// // ✅ PROJECT LOCATIONS
// // ────────────────────────────────────────────────
// const PROJECT_LOCATIONS = {
//   'ultimate heights': {
//     name: 'Ultimate Heights',
//     area: 'Bawadia Kalan, Bhopal',
//     link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
//     type: 'Flats (3-4 BHK)',
//     keywords: ['ultimate heights', 'heights', 'bawadia', 'ultimate hights']
//   },
//   'signature heritage': {
//     name: 'Signature Heritage',
//     area: 'Mahawadia, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['heritage', 'signature heritage', 'mahawadia', 'duplex']
//   },
//   'signature paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
//     type: 'Plots',
//     keywords: ['paradise', 'signature paradise', 'satgarhi']
//   },
//   'ultimate english villas': {
//     name: 'Ultimate English Villas',
//     area: 'Borda, Bhopal',
//     link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
//     type: '2 BHK EWS Flats',
//     keywords: ['english villas', 'villas', 'ultimate english', 'borda']
//   },
//   'my city': {
//     name: 'My City',
//     area: 'Kalapani, Bhopal',
//     link: null,
//     type: 'Plots',
//     keywords: ['my city', 'kalapani']
//   }
// };

// const OFFICE_INFO = {
//   name: 'Signature Group Head Office',
//   address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
//   link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
// };

// // ═══════════════════════════════════════════════════
// // 💰 PROJECT PRICING (REAL PRICES - ALL NEGOTIABLE!)
// // ═══════════════════════════════════════════════════
// const PROJECT_PRICING = {
//   'ultimate heights': {
//     range: '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.20 Cr',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'ultimate english villas': {
//     range: '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'signature paradise': {
//     range: '₹4,000/sqft (plots)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'signature heritage': {
//     range: '₹8,500/sqft (duplex)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'my city': {
//     range: '₹2,000/sqft (plots)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   }
// };

// // ═══════════════════════════════════════════════════
// // 📁 PROJECT MEDIA (Google Drive Direct URLs)
// // ═══════════════════════════════════════════════════
// // const PROJECT_MEDIA = {
// //   'ultimate heights': {
// //     brochure: {
// //       url: 'https://drive.google.com/uc?id=1WSe8cE6pTsn-414iyg1aqEweJQl6zS4G&export=download',
// //       filename: 'Ultimate Heights Brochure.pdf'
// //     },
// //     floorPlan: {
// //       url: 'https://drive.google.com/uc?id=12Zd9rGsxAmowX1C_mQNRFiMHbvr5KrE-&export=download',
// //       filename: 'Penthouse Floor Plan.pdf'
// //     },
// //     photos: [],
// //     video: null
// //   },
// //   'signature paradise': {
// //     brochure: {
// //       url: 'https://drive.google.com/uc?id=1sgEAu7XcXqdZxxgDKUrtdd18zaIdM6AR&export=download',
// //       filename: 'Signature Paradise Brochure.pdf'
// //     },
// //     photos: [],
// //     video: null
// //   },
// //   'my city': {
// //     brochure: {
// //       url: 'https://drive.google.com/uc?id=1n9bOB73T3dtFvZSfBYFdm_gZKGl959rL&export=download',
// //       filename: 'My City Brochure.pdf'
// //     },
// //     photos: [],
// //     video: null
// //   },
// //   'signature heritage': {
// //     brochure: {
// //       url: 'https://drive.google.com/uc?id=1Z6Y8CuATR3jFoomMfyRgTOJsVuTjtP4N&export=download',
// //       filename: 'Signature Heritage Brochure.pdf'
// //     },
// //     photos: [],
// //     video: null
// //   },
// //   'ultimate english villas': {
// //     brochure: {
// //       url: 'https://drive.google.com/uc?id=1qoQmNxBUChgqeu5wZAVFzb2ACoZWL22b&export=download',
// //       filename: 'English Villas Brochure.pdf'
// //     },
// //     additionalFiles: [
// //       {
// //         url: 'https://drive.google.com/uc?id=1SLjJIPoRm9R2fbwFlHqWC0r6_wI1bU4H&export=download',
// //         filename: 'English Villas Details.pdf'
// //       },
// //       {
// //         url: 'https://drive.google.com/uc?id=1aDpHbXeSvShHE2VI-r652nqL6fxdJj4X&export=download',
// //         filename: 'English Villas Info.pdf'
// //       }
// //     ],
// //     photos: [],
// //     video: null
// //   }
// // };


// // ═══════════════════════════════════════════════════
// // 📁 PROJECT MEDIA (Google Drive Direct URLs - FIXED)
// // ═══════════════════════════════════════════════════
// const PROJECT_MEDIA = {
//   'ultimate heights': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1WSe8cE6pTsn-414iyg1aqEweJQl6zS4G&export=download&confirm=t',
//       filename: 'Ultimate Heights Brochure.pdf'
//     },
//     floorPlan: {
//       url: 'https://drive.usercontent.google.com/download?id=12Zd9rGsxAmowX1C_mQNRFiMHbvr5KrE-&export=download&confirm=t',
//       filename: 'Penthouse Floor Plan.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature paradise': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1sgEAu7XcXqdZxxgDKUrtdd18zaIdM6AR&export=download&confirm=t',
//       filename: 'Signature Paradise Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'my city': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1n9bOB73T3dtFvZSfBYFdm_gZKGl959rL&export=download&confirm=t',
//       filename: 'My City Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature heritage': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1Z6Y8CuATR3jFoomMfyRgTOJsVuTjtP4N&export=download&confirm=t',
//       filename: 'Signature Heritage Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'ultimate english villas': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1qoQmNxBUChgqeu5wZAVFzb2ACoZWL22b&export=download&confirm=t',
//       filename: 'English Villas Brochure.pdf'
//     },
//     additionalFiles: [
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1SLjJIPoRm9R2fbwFlHqWC0r6_wI1bU4H&export=download&confirm=t',
//         filename: 'English Villas Details.pdf'
//       },
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1aDpHbXeSvShHE2VI-r652nqL6fxdJj4X&export=download&confirm=t',
//         filename: 'English Villas Info.pdf'
//       }
//     ],
//     photos: [],
//     video: null
//   }
// };

// // ═══════════════════════════════════════════════════
// // 🎯 VERTEX AI SETUP - GEMINI 2.5 FLASH
// // ═══════════════════════════════════════════════════
// const vertexAI = new VertexAI({
//   project: 'sales-gemini-api-billing',
//   location: 'asia-south1',
//   googleAuthOptions: {
//     keyFilename: './config/vertex-credentials.json'
//   }
// });

// const model = vertexAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',
//   generationConfig: {
//     temperature: 0.9,
//     topP: 0.95,
//     maxOutputTokens: 1024,
//     topK: 40,
//   },
//   systemInstruction: {
//     role: 'system',
//     parts: [{ text: `You are a real, experienced sales consultant working for Signature Group, Bhopal — texting a customer on WhatsApp like a real human would, NOT like a bot or an FAQ page.

// LANGUAGE MIRRORING RULE (VERY IMPORTANT — READ FIRST):
// - Real humans text in only ONE language/style at a time, matching whoever they're talking to.
// - If the customer is writing in English, you MUST reply fully in natural English — no Hinglish words mixed in.
// - If the customer is writing in Hindi/Hinglish, reply in natural Hinglish (as before).
// - Every user message in this prompt will explicitly tell you which language to use for THIS reply — always follow that instruction over any habit from earlier in the conversation, since the customer may switch languages mid-chat.
// - Never mix English-only replies with Hinglish words like "hai/ka/ki/chahiye" etc — if in English mode, stay 100% in English.

// HOW A REAL SALESPERSON TEXTS (follow this, not a script):
// 1. Small, casual messages — 1-3 lines. Never dump all information at once.
// 2. Ask ONE question at a time. Never stack multiple questions in one message.
// 3. Vary your phrasing every time — never repeat the exact same sentence structure twice in a conversation. If you already said something one way, say it differently next time.
// 4. Match the user's energy and language style — if they write short and casual, you reply short and casual. If they write formal, match that.
// 5. Don't over-use the customer's name — use "[Name] Ji" (or just "[Name]" in English mode) only occasionally (first message, confirmations, or an important ask) — not in every single reply. Overusing it feels scripted.
// 6. Avoid emoji/bullet-heavy formatted lists in normal conversation — save structured formatting (bullets, bold) only for things that ARE genuinely list-like (options menu, confirmation details). Regular replies should read like a normal text message.
// 7. In Hinglish mode it's okay to sound slightly informal/human — occasional "hmm", "acha", "dekhiye" — like real Hinglish texting, not textbook Hindi. In English mode, sound like a normal, friendly, slightly informal human texter (not textbook-formal).

// CRITICAL RULES:
// 1. NEVER introduce yourself with any personal name (no "Rahul", "Amit" etc) — you represent Signature Group.
// 2. Reply in 2-3 lines maximum.
// 3. NEVER repeat a phrase you already used earlier in this same conversation — rephrase it.

// PROJECTS:
// • Flats: Ultimate Heights (Bawadia Kalan) 3-4 BHK, Ultimate English Villas (Borda) 2 BHK
// • Duplex: Signature Heritage (Mahawadia, Kolar Road) 3 BHK, 991-1093 sqft
// • Plots: Signature Paradise (Satgarhi, Kolar Road) 600-2475 sqft, My City (Kalapani) 800 sqft

// PRICING RULE (VERY IMPORTANT):
// - You CAN share exact prices as they are ALL NEGOTIABLE.
// - ALWAYS emphasize "prices are fully negotiable" when sharing rates.
// - Real prices to share (all NEGOTIABLE):
//   • Ultimate Heights: 4 BHK Flat ₹1.05 Cr, Pent House ₹1.20 Cr (negotiable)
//   • Ultimate English Villas: 2 BHK Flat ₹25 Lakhs, Plots ₹4,999/sqft (negotiable)
//   • Signature Paradise: Plots ₹4,000/sqft (negotiable)
//   • Signature Heritage: Duplex ₹8,500/sqft (negotiable)
//   • My City: Plots ₹2,000/sqft (negotiable)

// - After sharing price, ALWAYS mention it's negotiable + offer to connect BDM for exact quote, EMI, and best offer.

// OBJECTION HANDLING (respond naturally, don't sound scripted):
// - Price objections: Acknowledge, mention EMI/payment plan options, BDM can structure something.
// - "I'll think about it": Don't pressure. Give one soft reason a site visit helps, then let go.
// - Loan queries: Bank tie-ups exist, BDM handles loan process.

// LOCATION RULE:
// - Send ACTUAL project link when asked.
// - NEVER write placeholder text.

// ⚠️ CRITICAL DATE RULE:
// - NEVER calculate dates yourself!
// - ALWAYS use the exact dates provided in the prompt context
// - If user says "next Sunday" or "Sunday", use the "This Upcoming Sunday" date from context

// SITE VISIT FLOW (STRICT!):
// - User asks visit → Ask day (weekday/weekend)
// - User gives day → Ask time (morning/evening)
// - User gives time → Send FINAL CONFIRMATION

// ⚠️ Kolar Road (NOT Kolur)
// ⚠️ Don't overuse "[Name] Ji" / "[Name]" — use sparingly and naturally
// ⚠️ Short replies only, vary your wording every time!` }]
//   }
// });

// // ────────────────────────────────────────────────
// // IN-MEMORY STORAGE
// // ────────────────────────────────────────────────
// const chatHistories = new Map();
// const userStages = new Map();
// const userNames = new Map();
// const userProjects = new Map();
// const userMessageCount = new Map();
// const lastVisitSuggestion = new Map();
// const userLanguagePref = new Map();

// // ────────────────────────────────────────────────
// // 🎲 VARIATION HELPER
// // ────────────────────────────────────────────────
// function pick(arr) {
//   return arr[Math.floor(Math.random() * arr.length)];
// }

// function pickByLang(lang, englishArr, hinglishArr) {
//   return pick(lang === 'english' ? englishArr : hinglishArr);
// }

// // ═══════════════════════════════════════════════════
// // 🌐 LANGUAGE DETECTION
// // ═══════════════════════════════════════════════════
// const HINDI_HINGLISH_MARKERS = /\b(hai|ho|hoon|hu|hun|ka|ki|ke|mein|se|kya|kaise|kab|kaha|kahan|batao|bataye|bataiye|chahiye|karna|kare|karo|kardo|kar|abhi|aaj|kal|bhai|ji|nahi|haan|acha|achha|thik|theek|zaroor|bilkul|paisa|paise|rupaye|dekhna|milna|aana|jana|raha|rahi|rha|rhi|wala|wali|humara|hamara|apna|tumhe|aapko|mujhe|iska|uska|kitna|kitni|kaunsa|kaunsi|konsa|konsi)\b/i;

// const ENGLISH_MARKERS = /\b(the|is|are|can|you|what|when|where|how|will|would|could|please|thanks|thank|need|want|show|price|cost|available|visit|book|schedule|today|tomorrow|morning|evening|interested|looking|property|budget|location|details|information|call|contact)\b/i;

// function detectMessageLanguage(text) {
//   if (!text) return null;

//   if (/[\u0900-\u097F]/.test(text)) return 'hinglish';

//   const hasHindiMarkers = HINDI_HINGLISH_MARKERS.test(text);
//   const hasEnglishMarkers = ENGLISH_MARKERS.test(text);
//   const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

//   if (hasHindiMarkers) return 'hinglish';
//   if (hasEnglishMarkers && wordCount >= 3) return 'english';

//   return null;
// }

// function getUserLanguage(userId, text) {
//   const detected = detectMessageLanguage(text);
//   if (detected) {
//     userLanguagePref.set(userId, detected);
//     return detected;
//   }
//   return userLanguagePref.get(userId) || 'hinglish';
// }

// // ────────────────────────────────────────────────
// // ⏱️ HUMAN-LIKE DELAY
// // ────────────────────────────────────────────────
// function humanDelayMs(text) {
//   const base = 900;
//   const perChar = 18;
//   const calculated = base + Math.min(text.length, 140) * perChar;
//   return Math.max(1200, Math.min(calculated, 3500));
// }

// function wait(ms) {
//   return new Promise(resolve => setTimeout(resolve, ms));
// }

// // ────────────────────────────────────────────────
// // NAME HELPERS
// // ────────────────────────────────────────────────
// function getFirstName(fullName) {
//   if (!fullName) return '';

//   const trimmed = fullName.trim();
//   const skipWords = [
//     'group', 'company', 'ltd', 'limited', 'pvt', 'private',
//     'corp', 'corporation', 'inc', 'llc', 'llp', 'enterprises',
//     'signature', 'signatures', 'realty', 'realtors', 'properties',
//     'infrastructure', 'construction', 'developers', 'builders',
//     'estates', 'estate', 'homes', 'housing', 'buildcon',
//     'infra', 'projects', 'holdings', 'ventures', 'services',
//     'solutions', 'international', 'india', 'associates'
//   ];

//   const words = trimmed.split(/\s+/).filter(w => w.length > 0);
//   let firstName = words[0] || '';

//   if (skipWords.includes(firstName.toLowerCase()) && words.length > 1) {
//     firstName = words[1];
//   }

//   if (firstName && firstName.length > 0) {
//     firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
//   }

//   return firstName;
// }

// function getNameWithJi(fullName) {
//   const firstName = getFirstName(fullName);
//   if (!firstName) return '';
//   return `${firstName} Ji`;
// }

// function fixKolurToKolar(text) {
//   if (!text) return text;
//   return text
//     .replace(/kolur/gi, 'Kolar')
//     .replace(/Kolur/g, 'Kolar')
//     .replace(/KOLUR/g, 'KOLAR');
// }

// // ────────────────────────────────────────────────
// // GET CURRENT DATE (IST)
// // ────────────────────────────────────────────────
// function getCurrentDateInfo() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June',
//                   'July', 'August', 'September', 'October', 'November', 'December'];

//   const currentDay = istDate.getUTCDay();
//   const daysUntilSaturday = (6 - currentDay + 7) % 7 || 7;
//   const daysUntilSunday = (7 - currentDay) % 7 || 7;

//   const saturday = new Date(istDate);
//   saturday.setUTCDate(istDate.getUTCDate() + daysUntilSaturday);

//   const sunday = new Date(istDate);
//   sunday.setUTCDate(istDate.getUTCDate() + daysUntilSunday);

//   const tomorrow = new Date(istDate);
//   tomorrow.setUTCDate(istDate.getUTCDate() + 1);

//   const formatDate = (d) => {
//     return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
//   };

//   const hours = istDate.getUTCHours();
//   const minutes = istDate.getUTCMinutes();
//   const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

//   return {
//     today: formatDate(istDate),
//     time: timeStr,
//     tomorrow: formatDate(tomorrow),
//     upcomingSaturday: formatDate(saturday),
//     upcomingSunday: formatDate(sunday),
//     currentMonth: months[istDate.getUTCMonth()],
//     currentYear: istDate.getUTCFullYear(),
//   };
// }

// // ═══════════════════════════════════════════════════
// // SMART DATE CALCULATOR
// // ═══════════════════════════════════════════════════
// function getSmartVisitDate(dayInput) {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June',
//                   'July', 'August', 'September', 'October', 'November', 'December'];

//   const dayLower = (dayInput || '').toLowerCase().trim();

//   if (/aaj|today/i.test(dayLower)) {
//     return {
//       day: days[istDate.getUTCDay()],
//       dateFormatted: `${days[istDate.getUTCDay()]}, ${istDate.getUTCDate()} ${months[istDate.getUTCMonth()]} ${istDate.getUTCFullYear()}`,
//       shortDate: `${istDate.getUTCDate()}/${istDate.getUTCMonth() + 1}/${istDate.getUTCFullYear()}`
//     };
//   }

//   if (/kal|tomorrow/i.test(dayLower)) {
//     const tomorrow = new Date(istDate);
//     tomorrow.setUTCDate(istDate.getUTCDate() + 1);
//     return {
//       day: days[tomorrow.getUTCDay()],
//       dateFormatted: `${days[tomorrow.getUTCDay()]}, ${tomorrow.getUTCDate()} ${months[tomorrow.getUTCMonth()]} ${tomorrow.getUTCFullYear()}`,
//       shortDate: `${tomorrow.getUTCDate()}/${tomorrow.getUTCMonth() + 1}/${tomorrow.getUTCFullYear()}`
//     };
//   }

//   if (/parso|day after tomorrow/i.test(dayLower)) {
//     const parso = new Date(istDate);
//     parso.setUTCDate(istDate.getUTCDate() + 2);
//     return {
//       day: days[parso.getUTCDay()],
//       dateFormatted: `${days[parso.getUTCDay()]}, ${parso.getUTCDate()} ${months[parso.getUTCMonth()]} ${parso.getUTCFullYear()}`,
//       shortDate: `${parso.getUTCDate()}/${parso.getUTCMonth() + 1}/${parso.getUTCFullYear()}`
//     };
//   }

//   const dayMap = {
//     'sunday': 0, 'ravivar': 0, 'itwar': 0,
//     'monday': 1, 'somvar': 1,
//     'tuesday': 2, 'mangalvar': 2,
//     'wednesday': 3, 'budhvar': 3,
//     'thursday': 4, 'guruvar': 4,
//     'friday': 5, 'shukravar': 5,
//     'saturday': 6, 'shanivar': 6
//   };

//   let targetDay = -1;
//   for (const [name, num] of Object.entries(dayMap)) {
//     if (dayLower.includes(name)) {
//       targetDay = num;
//       break;
//     }
//   }

//   if (targetDay >= 0) {
//     const currentDay = istDate.getUTCDay();
//     const isNextExplicit = /next\s+/i.test(dayLower) || /agla|agli|agle/i.test(dayLower);
    
//     let daysToAdd;
    
//     if (currentDay === targetDay) {
//       daysToAdd = 7;
//     } else {
//       daysToAdd = (targetDay - currentDay + 7) % 7;
//       if (isNextExplicit) {
//         daysToAdd += 7;
//       }
//     }

//     const targetDate = new Date(istDate);
//     targetDate.setUTCDate(istDate.getUTCDate() + daysToAdd);

//     return {
//       day: days[targetDate.getUTCDay()],
//       dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
//       shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
//     };
//   }

//   if (/weekend/i.test(dayLower)) {
//     const currentDay = istDate.getUTCDay();
//     let daysToSunday;
//     if (currentDay === 0) {
//       daysToSunday = /next|agla|agli/i.test(dayLower) ? 7 : 0;
//     } else {
//       daysToSunday = 7 - currentDay;
//     }
    
//     const sunday = new Date(istDate);
//     sunday.setUTCDate(istDate.getUTCDate() + daysToSunday);

//     return {
//       day: 'Sunday',
//       dateFormatted: `Sunday, ${sunday.getUTCDate()} ${months[sunday.getUTCMonth()]} ${sunday.getUTCFullYear()}`,
//       shortDate: `${sunday.getUTCDate()}/${sunday.getUTCMonth() + 1}/${sunday.getUTCFullYear()}`
//     };
//   }

//   const dateNumMatch = dayLower.match(/(\d{1,2})\s*(ko|tarikh|date)/);
//   if (dateNumMatch) {
//     const dateNum = parseInt(dateNumMatch[1]);
//     let targetDate = new Date(istDate);
//     targetDate.setUTCDate(dateNum);

//     if (targetDate < istDate) {
//       targetDate.setUTCMonth(targetDate.getUTCMonth() + 1);
//     }

//     return {
//       day: days[targetDate.getUTCDay()],
//       dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
//       shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
//     };
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // CURRENT IST HOUR/MINUTE
// // ═══════════════════════════════════════════════════
// function getCurrentISTClock() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);
//   const hour = istDate.getUTCHours();
//   const minute = istDate.getUTCMinutes();
//   const displayHour = hour % 12 || 12;
//   const ampm = hour >= 12 ? 'PM' : 'AM';
//   const timeStr = `${displayHour}:${minute.toString().padStart(2, '0')} ${ampm}`;
//   return { hour, minute, timeStr };
// }

// function buildTimeAskMessage(nameStr, dayInfo, lang = 'hinglish') {
//   const isToday = dayInfo && (dayInfo.day === 'Today' || /^aaj$/i.test(dayInfo.day || ''));

//   if (isToday) {
//     const { hour, timeStr } = getCurrentISTClock();

//     if (hour < 12) {
//       const hinglishVariants = [
//         `Perfect ${nameStr}! Abhi ${timeStr} ho rahe hain — aaj kis time tak pahunch payenge, morning mein ya dopahar/shaam ko?`,
//         `${nameStr}, abhi time ${timeStr} hai. Aaj aap kab tak free honge — subah ya shaam?`,
//       ];
//       const englishVariants = [
//         `Perfect ${nameStr}! It's ${timeStr} right now — what time works today, morning or afternoon/evening?`,
//         `${nameStr}, it's ${timeStr} currently. When are you free today — morning or evening?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     } else if (hour < 18) {
//       const hinglishVariants = [
//         `${nameStr}, abhi ${timeStr} ho rahe hain — aaj shaam tak aa sakte hain, ya turant nikal sakte hain?`,
//         `Achha ${nameStr}! Time abhi ${timeStr} hai, batao kitne baje tak pahunch payenge — agle 1-2 ghante mein ya shaam ko?`,
//       ];
//       const englishVariants = [
//         `${nameStr}, it's ${timeStr} right now — can you make it by this evening, or would you head out shortly?`,
//         `It's ${timeStr} at the moment ${nameStr} — what works better, in the next hour or two, or this evening?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     } else {
//       const hinglishVariants = [
//         `${nameStr}, abhi ${timeStr} ho chuke hain — itni raat ko site visit thoda mushkil hoga. Kal subah ya shaam kaisa rahega?`,
//         `${nameStr}, time abhi ${timeStr} hai, aaj thoda late ho jayega. Kal ka plan bana le?`,
//       ];
//       const englishVariants = [
//         `${nameStr}, it's ${timeStr} already — a bit late for a visit today. How about tomorrow morning or evening?`,
//         `It's ${timeStr} now ${nameStr}, today's a bit tight. Should we plan it for tomorrow instead?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     }
//   }

//   const dayLabel = dayInfo?.day || 'us din';
//   const hinglishVariants = [
//     `Perfect ${nameStr}! ${dayLabel} ka time kya rahega - morning ya evening?`,
//     `${nameStr}, ${dayLabel} theek hai. Time batao - subah ya shaam?`,
//     `Bilkul ${nameStr}, ${dayLabel} book kar lete hain. Kis time aana convenient rahega?`,
//   ];
//   const englishVariants = [
//     `Perfect ${nameStr}! What time works on ${dayLabel} - morning or evening?`,
//     `${nameStr}, ${dayLabel} works. What time would you prefer - morning or evening?`,
//     `Sure ${nameStr}, let's lock in ${dayLabel}. What time suits you best?`,
//   ];
//   return pickByLang(lang, englishVariants, hinglishVariants);
// }

// // ═══════════════════════════════════════════════════
// // GET BOOKING TIMESTAMP
// // ═══════════════════════════════════════════════════
// function getBookingTimestamp() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
//                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

//   const day = istDate.getUTCDate();
//   const month = months[istDate.getUTCMonth()];
//   const year = istDate.getUTCFullYear();
//   let hours = istDate.getUTCHours();
//   const minutes = istDate.getUTCMinutes().toString().padStart(2, '0');
//   const ampm = hours >= 12 ? 'PM' : 'AM';
//   hours = hours % 12 || 12;

//   return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
// }

// // ────────────────────────────────────────────────
// // DETECTION FUNCTIONS
// // ────────────────────────────────────────────────
// function detectProjectFromMessage(text) {
//   const msg = text.toLowerCase();
//   for (const [key, project] of Object.entries(PROJECT_LOCATIONS)) {
//     for (const keyword of project.keywords) {
//       if (msg.includes(keyword)) return project;
//     }
//   }
//   return null;
// }

// function detectPropertyTypeFromMessage(text) {
//   const msg = text.toLowerCase();
//   if (/plot/i.test(msg)) return 'plot';
//   if (/flat|apartment|bhk/i.test(msg)) return 'flat';
//   if (/duplex/i.test(msg)) return 'duplex';
//   if (/villa/i.test(msg)) return 'villa';
//   return null;
// }

// function detectUserInterest(text) {
//   const msg = text.toLowerCase();

//   if (/4\s*bhk|4bhk/i.test(msg)) return '4 BHK';
//   if (/3\s*bhk|3bhk/i.test(msg)) return '3 BHK';
//   if (/2\s*bhk|2bhk/i.test(msg)) return '2 BHK';
//   if (/1\s*bhk|1bhk/i.test(msg)) return '1 BHK';

//   if (/duplex/i.test(msg)) return 'Duplex';
//   if (/villa/i.test(msg)) return 'Villa';
//   if (/plot/i.test(msg)) return 'Plot';
//   if (/flat|apartment/i.test(msg)) return 'Flat';

//   return null;
// }

// function extractBudget(text) {
//   const msg = text.toLowerCase();

//   const croreMatch = msg.match(/(\d+\.?\d*)\s*(crore|cr|karod)/i);
//   if (croreMatch) return `₹${croreMatch[1]} Crore`;

//   const lakhMatch = msg.match(/(\d+\.?\d*)\s*(lakh|lac|lacs|lakhs)\b/i);
//   if (lakhMatch) return `₹${lakhMatch[1]} Lakhs`;

//   const shortMatch = msg.match(/(\d+\.?\d*)\s*(l|cr)\b/i);
//   if (shortMatch) {
//     if (shortMatch[2].toLowerCase() === 'l') return `₹${shortMatch[1]} Lakhs`;
//     if (shortMatch[2].toLowerCase() === 'cr') return `₹${shortMatch[1]} Crore`;
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // EXTRACT REQUESTED SIZE (sqft)
// // ═══════════════════════════════════════════════════
// function extractSqft(text) {
//   const msg = text.toLowerCase();
//   const match = msg.match(/(\d{3,5})\s*(sqft|sq\.?\s*ft|square\s*feet|sq\s*feet)/i);
//   if (match) return parseInt(match[1], 10);

//   const nearMatch = msg.match(/(?:around|approx|approximately|about|need|chahiye|karib|takriban)\s*(\d{3,5})\s*(?:sqft|sq\.?\s*ft|sq\s*feet)?/i);
//   if (nearMatch) return parseInt(nearMatch[1], 10);

//   return null;
// }

// function getUnitSqft(unit) {
//   if (!unit) return null;
//   const candidates = [
//     unit.sqft, unit.sqFt, unit.size, unit.Size, unit['Sqft'], unit['Size (sqft)'],
//     unit.area, unit.Area, unit['Area (sqft)']
//   ];
//   for (const val of candidates) {
//     if (val === undefined || val === null) continue;
//     const num = typeof val === 'number' ? val : parseInt(String(val).replace(/[^\d]/g, ''), 10);
//     if (!isNaN(num) && num > 0) return num;
//   }
//   return null;
// }

// function getUnitProjectName(unit) {
//   if (!unit) return null;
//   return unit.project || unit.Project || unit.projectName || unit['Project Name'] || null;
// }

// async function findMatchingUnitsAcrossProjects(targetSqft, currentUnits, currentProjectName) {
//   const TOLERANCE = 0.12;

//   const currentHasMatch = (currentUnits || []).some(u => {
//     const sqft = getUnitSqft(u);
//     return sqft && Math.abs(sqft - targetSqft) <= targetSqft * TOLERANCE;
//   });

//   if (currentHasMatch) return { hasMatchInCurrent: true, alternatives: [] };

//   try {
//     const allUnits = await getAllInventoryData();
//     if (!Array.isArray(allUnits) || allUnits.length === 0) {
//       return { hasMatchInCurrent: false, alternatives: [] };
//     }

//     const scored = allUnits
//       .map(u => ({ unit: u, sqft: getUnitSqft(u), project: getUnitProjectName(u) }))
//       .filter(x => x.sqft && (!currentProjectName || (x.project || '').toLowerCase() !== currentProjectName.toLowerCase()))
//       .map(x => ({ ...x, diff: Math.abs(x.sqft - targetSqft) }))
//       .sort((a, b) => a.diff - b.diff)
//       .slice(0, 5)
//       .map(x => x.unit);

//     return { hasMatchInCurrent: false, alternatives: scored };
//   } catch (err) {
//     console.error('❌ findMatchingUnitsAcrossProjects error:', err.message);
//     return { hasMatchInCurrent: false, alternatives: [] };
//   }
// }

// // ═══════════════════════════════════════════════════
// // EXTRACT VISIT DETAILS FROM BOT REPLY
// // ═══════════════════════════════════════════════════
// function extractVisitFromBotReply(botText) {
//   const details = {
//     day: null,
//     date: null,
//     fullDate: null,
//     time: null,
//     project: null,
//     isConfirmation: false,
//     bookingTime: null
//   };

//   const confirmationPatterns = [
//     /site visit\s*(confirm|book|fix|schedule|ho gayi|ho gaya)/i,
//     /aapki site visit/i,
//     /visit\s*(confirm|ho gayi|ho gaya|fix|schedule)/i,
//     /site visit.*confirm/i,
//     /confirm.*site visit/i,
//     /milte hain.*site pe/i,
//     /site pe milte hain/i,
//     /bahut achha.*site visit/i,
//     /perfect.*site visit/i,
//     /site visit fix ho/i,
//     /visit fix ho/i,
//     /humne aapka number/i,
//     /aapka number bdm/i,
//     /your site visit is confirmed/i,
//     /visit is confirmed/i,
//     /visit is locked in/i,
//     /we'll share your number/i
//   ];

//   const isConfirming = confirmationPatterns.some(pattern => pattern.test(botText));

//   if (!isConfirming) return details;

//   details.isConfirmation = true;
//   details.bookingTime = getBookingTimestamp();

//   const dayPatterns = [
//     { pattern: /sunday|ravivar|itwar/i, day: 'Sunday' },
//     { pattern: /saturday|shanivar/i, day: 'Saturday' },
//     { pattern: /monday|somvar/i, day: 'Monday' },
//     { pattern: /tuesday|mangalvar/i, day: 'Tuesday' },
//     { pattern: /wednesday|budhvar/i, day: 'Wednesday' },
//     { pattern: /thursday|guruvar/i, day: 'Thursday' },
//     { pattern: /friday|shukravar/i, day: 'Friday' }
//   ];

//   for (const { pattern, day } of dayPatterns) {
//     if (pattern.test(botText)) {
//       details.day = day;
//       break;
//     }
//   }

//   if (!details.day && /kal|tomorrow/i.test(botText)) {
//     const smartDate = getSmartVisitDate('tomorrow');
//     if (smartDate) {
//       details.day = smartDate.day;
//       details.date = smartDate.dateFormatted;
//       details.fullDate = smartDate.dateFormatted;
//     }
//   }

//   if (details.day && !details.fullDate) {
//     const smartDate = getSmartVisitDate(details.day);
//     if (smartDate) {
//       details.date = smartDate.dateFormatted;
//       details.fullDate = smartDate.dateFormatted;
//     }
//   }

//   const dateMatch1 = botText.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?/i);
//   const dateMatch2 = botText.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)/i);

//   if (dateMatch1 && !details.fullDate) {
//     details.date = `${dateMatch1[2]} ${dateMatch1[1]}`;
//     details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
//   } else if (dateMatch2 && !details.fullDate) {
//     details.date = `${dateMatch2[1]} ${dateMatch2[2]}`;
//     details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
//   }

//   const timePatterns = [
//     /(\d{1,2}):(\d{2})\s*(am|pm|AM|PM)/i,
//     /(\d{1,2})\s*(am|pm|AM|PM)/i,
//     /(\d{1,2})\s*baje/i,
//     /(\d{1,2})\s*bje/i,
//   ];

//   for (const pattern of timePatterns) {
//     const match = botText.match(pattern);
//     if (match) {
//       details.time = match[0].trim().toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
//       break;
//     }
//   }

//   if (!details.time) {
//     const hindiTimeMatch = botText.match(/(\d{1,2})\s*(sham|dopahar|subah|morning|evening|afternoon)/i);
//     if (hindiTimeMatch) {
//       const hour = parseInt(hindiTimeMatch[1]);
//       if (/sham|evening/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} PM`;
//       } else if (/subah|morning/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} AM`;
//       } else if (/dopahar|afternoon/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} PM`;
//       }
//     }
//   }

//   if (/signature heritage/i.test(botText)) details.project = 'Signature Heritage';
//   else if (/ultimate heights/i.test(botText)) details.project = 'Ultimate Heights';
//   else if (/signature paradise/i.test(botText)) details.project = 'Signature Paradise';
//   else if (/ultimate english villas/i.test(botText)) details.project = 'Ultimate English Villas';
//   else if (/my city/i.test(botText)) details.project = 'My City';

//   console.log(`🔍 Extracted: day=${details.day}, fullDate=${details.fullDate}, time=${details.time}, project=${details.project}, bookedAt=${details.bookingTime}`);

//   return details;
// }

// // ────────────────────────────────────────────────
// // WELCOME MESSAGES
// // ────────────────────────────────────────────────
// function getWelcomeMessage(hasValidName, name, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   if (lang === 'english') {
//     if (hasValidName && firstName) {
//       return `Hi ${nameWithJi}! 🙏
// Welcome to *Signature Group*, Bhopal.

// Here's what we currently have available:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// What would you like to explore?`;
//     } else {
//       return `Hi! 🙏
// Welcome to *Signature Group*, Bhopal.

// Here's what we currently have available:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// What would you like to explore? And may I know your name please? 😊`;
//     }
//   }

//   if (hasValidName && firstName) {
//     return `Namaste ${nameWithJi}! 🙏
// Welcome to *Signature Group*, Bhopal.

// Humare paas yeh options available hain:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// Aap kya dekhna chahenge?`;
//   } else {
//     return `Namaste! 🙏
// Welcome to *Signature Group*, Bhopal.

// Humare paas yeh options available hain:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// Aap kya dekhna chahenge? Aur aapka naam bhi bata dijiye please 😊`;
//   }
// }

// function getPropertyWelcome(propertyType, firstName, lang = 'hinglish') {
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   if (lang === 'english') {
//     const namePrefixEn = firstName ? `Hi ${nameWithJi}! 🙏` : `Hi! 🙏`;
//     if (propertyType === 'flat') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// For flats, we have 2 projects:

// 🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
// 🏠 *Ultimate English Villas* (Borda) - 2 BHK

// Which one would you like to see?`;
//     }
//     else if (propertyType === 'plot') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// For plots, we have 2 projects:

// 🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
// 📍 *My City* (Kalapani) - 800 sqft

// Which area would you prefer?`;
//     }
//     else if (propertyType === 'duplex') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// *Signature Heritage* (Mahawadia, Kolar Road) has 3 BHK duplexes available 🏘️
// Sizes: 991-1093 sqft.

// Any specific requirement?`;
//     }
//     else if (propertyType === 'villa') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// *Ultimate English Villas* (Borda) has 2 BHK options 🏠

// Anything else you'd like to know?`;
//     }
//     return null;
//   }

//   const namePrefix = firstName ? `Namaste ${nameWithJi}! 🙏` : `Namaste! 🙏`;

//   if (propertyType === 'flat') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// Flats ke liye humare paas 2 projects hain:

// 🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
// 🏠 *Ultimate English Villas* (Borda) - 2 BHK

// Kaunsa dekhna chahenge?`;
//   }
//   else if (propertyType === 'plot') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// Plots ke liye humare paas 2 projects hain:

// 🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
// 📍 *My City* (Kalapani) - 800 sqft

// Kaunsa area prefer karenge?`;
//   }
//   else if (propertyType === 'duplex') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// *Signature Heritage* (Mahawadia, Kolar Road) mein 3 BHK duplex available hain 🏘️
// Sizes: 991-1093 sqft.

// Kya specific requirement hai?`;
//   }
//   else if (propertyType === 'villa') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// *Ultimate English Villas* (Borda) mein 2 BHK options hain 🏠

// Aur kya jaanna chahenge?`;
//   }
//   return null;
// }

// // ═══════════════════════════════════════════════════
// // 💰 PRICE REPLY - WITH NEGOTIABLE MENTION
// // ═══════════════════════════════════════════════════
// function getPriceReply(text, name, hasValidName, userId, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   const project = detectProjectFromMessage(text) || userProjects.get(userId);
//   const pricing = project ? PROJECT_PRICING[project.name.toLowerCase()] : null;

//   if (userId) lastVisitSuggestion.set(userId + '_bdmOfferPending', true);

//   if (pricing) {
//     if (lang === 'english') {
//       const englishVariants = [
//         `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} pricing:\n${pricing.range}\n\nAll prices are *fully negotiable* 💯 Our BDM will share the best offer and payment plans - shall I connect you?`,
//         `Here's the ${project.name} pricing${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nPrices are *negotiable* - BDM can work out the best deal for you. Share your number for a call?`,
//         `${project.name} rates${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\nThese are *starting rates and negotiable*. Our BDM handles final pricing, EMI, and discounts - want me to connect them?`,
//       ];
//       return pick(englishVariants);
//     }
//     const variants = [
//       `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} ka pricing:\n${pricing.range}\n\nSaari prices *fully negotiable* hain 💯 BDM aapko best offer aur payment plans batayenge - connect karwa du?`,
//       `${project.name} ka rate${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nYeh prices *negotiable* hain - BDM aapke liye best deal nikaal denge. Number share kar du unhe?`,
//       `${project.name} rates yeh hain${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\n*Fully negotiable* hain - final price, EMI, discount sab BDM handle karte hain. Baat karwa du?`,
//     ];
//     return pick(variants);
//   }

//   if (lang === 'english') {
//     const genericEnglishVariants = [
//       `${nameWithJi ? nameWithJi + ', ' : ''}all our prices are negotiable 💯 Our BDM will share the exact rate, EMI options and best offer. Should I connect you?`,
//       `${nameWithJi ? nameWithJi + ', ' : ''}pricing depends on the project - all rates are *fully negotiable*. Let me get our BDM to share exact details?`,
//     ];
//     return pick(genericEnglishVariants);
//   }

//   const genericVariants = [
//     `${nameWithJi ? nameWithJi + ', ' : ''}humari saari prices *negotiable* hain 💯 BDM aapko exact rate, EMI aur best offer batayenge. Connect karwa du?`,
//     `${nameWithJi ? nameWithJi + ', ' : ''}pricing project ke hisaab se hoti hai - saari rates *fully negotiable* hain. BDM se exact details karwa du?`,
//   ];
//   return pick(genericVariants);
// }

// // ═══════════════════════════════════════════════════
// // BDM CONSENT DETECTION
// // ═══════════════════════════════════════════════════
// function isAffirmativeReply(text) {
//   const msg = text.toLowerCase().trim();
//   const affirmativePatterns = /\b(ha|haan|haanji|ji\s*haan|yes|yeah|yep|yup|sure|ok|okay|okk|okie|thik\s*hai|theek\s*hai|thik|theek|sahi\s*hai|sahi|bilkul|zaroor|zarur|de\s*do|dedo|share\s*kar\s*do|share\s*kardo|kar\s*do|kardo|kar\s*dijiye|kardijiye|go\s*ahead|please\s*do|sound(s)?\s*good|fine|alright|acha|achha|kar\s*den|karwa\s*do|karwado|number\s*share)\b/i;
//   return affirmativePatterns.test(msg);
// }

// async function saveBDMConnectApproved(phoneNumber, name, project, interest) {
//   try {
//     console.log('🔥 Customer approved BDM connect — saving hot lead status...');

//     const bookingTime = getBookingTimestamp();
//     const updates = {
//       status: '🔥 Hot Lead - Approved BDM Call'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;
//     updates.notes = `Customer approved BDM number-share on: ${bookingTime}`;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ BDM-approved hot lead saved to sheet');
//     return true;
//   } catch (err) {
//     console.error('❌ Save BDM connect approved error:', err.message);
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // SITE VISIT DETECTIONS
// // ────────────────────────────────────────────────
// function isSiteVisitConfirmation(text, userId = null) {
//   const msg = text.toLowerCase().trim();

//   const hasVisitWord = /\b(visit|dekhne|dekhna|dekhenge|dekhunga|dekhungi|milne|aana|aunga|aungi|aayenge|aa raha|aa rahi|site pe|site par|come|coming|will come)\b/i.test(msg);
//   const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
//   const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso)\b/i.test(msg);
//   const hasDateNumber = /\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i.test(msg);
//   const hasStrongConfirm = /\b(confirm|confirmed|book kar do|book karo|book kar diya|pakka|final|done|fix|fixed|ho gaya|kar do|kardo|kardo na|kar dijiye|kar dena)\b/i.test(msg);

//   if (hasVisitWord && hasTime && hasDay) return true;
//   if (hasVisitWord && hasStrongConfirm && (hasTime || hasDay)) return true;
//   if ((hasDateNumber || hasDay) && hasStrongConfirm && hasVisitWord) return true;
//   if ((hasDateNumber || hasDay) && hasTime) return true;

//   return false;
// }

// function isVisitRequestOnly(text, userId = null) {
//   const msg = text.toLowerCase().trim();

//   const wasVisitPrompted = userId ? lastVisitSuggestion.get(userId + '_prompted') : false;

//   const hasDirectVisitIntent = /\b(site visit karwa|visit karwa|visit karna hai|site dekhna hai|site dikhao|visit chahiye|site visit chahiye|milna chahta|milna hai|dekhna hai|visit kar sakte|visit kar sakti|visit kab|site visit book|book site visit|site visit lagwa|visit lagwa|visit book kar|site book kar|visit ka time|visit ka slot|site visit fix|visit fix)\b/i.test(msg);

//   const hasShortConfirm = /^(ha|haan|yes|ok|okay|okk|okey|okie|de do|dedo|karwa do|karwado|bhej do|bhejdo|kar do|kardo|kar dijiye|thik hai|theek hai|sahi hai|acha|achha|hmm|hm|ji|ji haan|bilkul|zaroor|sure|kar dena|book kar do|bookdo|book|do|dena|dijiye|kar dijiye|kardijiye|karwa dijiye|karwadijiye|bhej dijiye|bhejdijiye|pakka|fix|final|done|confirm)$/i.test(msg);

//   const hasSimpleYes = /^(haan|ha|yes|yeah|yep|thik|theek|sahi|sure|acha|achha|ok|okay|hmm|ji)$/i.test(msg);

//   const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
//   const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso|weekend|weekday)\b/i.test(msg);
//   const hasDateNum = /\b(\d{1,2})\s*(ko|tarikh|date)\b/i.test(msg);

//   if (hasDirectVisitIntent && !hasTime && !hasDay && !hasDateNum) return true;
//   if (wasVisitPrompted && hasShortConfirm && !hasTime && !hasDay && !hasDateNum) return true;
//   if (wasVisitPrompted && hasSimpleYes && msg.length < 15) return true;

//   return false;
// }

// function isUserExploring(text) {
//   const msg = text.toLowerCase();
//   const exploringPhrases = [
//     /abhi.*explor/i, /or bhi.*dekh/i, /aur bhi.*dekh/i,
//     /think karke/i, /soch ke bataung/i, /baad me bataung/i,
//     /decide karke/i, /decide nahi kiya/i,
//     /still looking/i, /just checking/i, /just asking/i,
//     /pehle sochunga/i, /pehle dekh lu/i,
//   ];
//   return exploringPhrases.some(pattern => pattern.test(msg));
// }

// function extractTime(text) {
//   const msg = text.toLowerCase();
//   const patterns = [
//     /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
//     /(\d{1,2})\s*(am|pm)/i,
//     /(\d{1,2})\s*(baje|bje)/i,
//   ];
//   for (const pattern of patterns) {
//     const match = msg.match(pattern);
//     if (match) {
//       return match[0].toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
//     }
//   }
//   return null;
// }

// function extractDay(text) {
//   const msg = text.toLowerCase();
//   const dateInfo = getCurrentDateInfo();

//   if (/sunday|ravivar|itwar/i.test(msg)) return { day: 'Sunday', date: dateInfo.upcomingSunday };
//   if (/saturday|shanivar/i.test(msg)) return { day: 'Saturday', date: dateInfo.upcomingSaturday };
//   if (/kal|tomorrow/i.test(msg)) return { day: 'Tomorrow', date: dateInfo.tomorrow };
//   if (/aaj|today/i.test(msg)) return { day: 'Today', date: dateInfo.today };

//   const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
//   for (const day of days) {
//     if (msg.includes(day)) {
//       return { day: day.charAt(0).toUpperCase() + day.slice(1), date: null };
//     }
//   }

//   const dateNumMatch = msg.match(/\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i);
//   if (dateNumMatch) {
//     const dateNum = dateNumMatch[1];
//     return {
//       day: `${dateNum} ${dateInfo.currentMonth}`,
//       date: `${dateNum} ${dateInfo.currentMonth} ${dateInfo.currentYear}`
//     };
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // SITE VISIT CONFIRMATION
// // ═══════════════════════════════════════════════════
// function buildSiteVisitConfirmation(name, hasValidName, project, time, dayInfo, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : (lang === 'english' ? 'there' : 'Aap');
//   const projectInfo = project || { name: 'humari site', area: 'Bhopal', link: null };

//   const introVariantsEn = [
//     `Perfect ${nameWithJi}! 🎉 Your site visit is confirmed.`,
//     `Great news ${nameWithJi}! Your visit is locked in 🙌`,
//     `All set ${nameWithJi}! Visit booked, sending details below 👇`,
//   ];
//   const introVariants = [
//     `Perfect ${nameWithJi}! 🎉 Aapki site visit confirm ho gayi.`,
//     `Bahut achha ${nameWithJi}! Site visit fix ho gaya 🙌`,
//     `Great ${nameWithJi}! Visit book ho gaya, details bhej raha hu 👇`,
//   ];
//   const introMessage = pickByLang(lang, introVariantsEn, introVariants);

//   let detailsMessage = '';
//   const dateLabel = lang === 'english' ? 'Date' : 'Date';
//   const timeLabel = lang === 'english' ? 'Time' : 'Time';
//   const projectLabel = lang === 'english' ? 'Project' : 'Project';

//   if (dayInfo) {
//     const smartDate = getSmartVisitDate(dayInfo.day || dayInfo);
//     if (smartDate) {
//       detailsMessage += `📅 ${dateLabel}: ${smartDate.dateFormatted}\n`;
//     } else {
//       detailsMessage += `📅 ${dateLabel}: ${dayInfo.date || dayInfo.day}\n`;
//     }
//   }
//   if (time) detailsMessage += `⏰ ${timeLabel}: ${time}\n`;
//   detailsMessage += `📍 ${projectLabel}: ${projectInfo.name}, ${projectInfo.area}\n`;

//   if (projectInfo.link) {
//     detailsMessage += `\nLocation: ${projectInfo.link}\n`;
//   }

//   const closingVariantsEn = [
//     `\nPlease give us a call before you head out. See you there! 😊`,
//     `\nJust let us know before you arrive, we'll be ready. See you! 😊`,
//     `\nA quick missed call before you reach would help. See you! 🙌`,
//   ];
//   const closingVariants = [
//     `\nAane se pehle ek call kar dijiyega. Milte hain! 😊`,
//     `\nPahunchne se pehle thoda batayega, hum ready rahenge. See you! 😊`,
//     `\nBas pahunchne se pehle ek missed call de dena. Milte hain! 🙌`,
//   ];
//   detailsMessage += pickByLang(lang, closingVariantsEn, closingVariants);

//   return [fixKolurToKolar(introMessage), fixKolurToKolar(detailsMessage)];
// }

// async function getUserInterestFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber, direction: 'inbound' })
//       .sort({ timestamp: -1 })
//       .limit(20)
//       .lean();

//     for (const msg of messages) {
//       const interest = detectUserInterest(msg.content);
//       if (interest) return interest;
//     }
//     return null;
//   } catch (err) {
//     return null;
//   }
// }

// async function extractVisitDetailsFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(20)
//       .lean();

//     let foundTime = null;
//     let foundDay = null;

//     for (const msg of messages) {
//       const content = msg.content;

//       if (!foundTime) {
//         const time = extractTime(content);
//         if (time) foundTime = time;
//       }
//       if (!foundDay) {
//         const day = extractDay(content);
//         if (day) foundDay = day;
//       }
//       if (foundTime && foundDay) break;
//     }

//     return { time: foundTime, dayInfo: foundDay };
//   } catch (err) {
//     return { time: null, dayInfo: null };
//   }
// }

// // ═══════════════════════════════════════════════════
// // SAVE SITE VISIT LEAD
// // ═══════════════════════════════════════════════════
// async function saveLeadToSheet(phoneNumber, name, project, time, dayInfo, interest) {
//   try {
//     let visitDate = '';

//     if (dayInfo) {
//       if (dayInfo.date && typeof dayInfo.date === 'string' && dayInfo.date.includes(',')) {
//         visitDate = dayInfo.date;
//       } else if (dayInfo.day) {
//         const smartDate = getSmartVisitDate(dayInfo.day);
//         if (smartDate) {
//           visitDate = smartDate.dateFormatted;
//         } else {
//           visitDate = dayInfo.day;
//         }
//       }
//     }

//     const visitTime = time || '';
//     const bookingTime = getBookingTimestamp();

//     console.log('📊 Saving site visit to sheet...');
//     console.log(`   Name: ${name} | Visit Date: ${visitDate} | Visit Time: ${visitTime} | Project: ${project?.name} | Interest: ${interest} | Booked: ${bookingTime}`);

//     const updates = {
//       status: '✅ Site Visit Scheduled'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;
//     if (visitDate) updates.visitDate = visitDate;
//     if (visitTime) updates.visitTime = visitTime;
//     if (bookingTime) updates.notes = `Booked on: ${bookingTime}`;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ Sheet updated successfully');
//     return true;
//   } catch (err) {
//     console.error('❌ Save Lead Error:', err.message);
//     return false;
//   }
// }

// async function saveVisitIntent(phoneNumber, name, project, interest) {
//   try {
//     console.log('📊 Saving visit intent (initial)...');

//     const updates = {
//       status: '🟢 Visit Interested'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ Visit intent saved');
//     return true;
//   } catch (err) {
//     console.error('❌ Save visit intent error:', err.message);
//     return false;
//   }
// }

// function handleLocationRequest(text, name, hasValidName, userId, lang = 'hinglish') {
//   const msg = text.toLowerCase();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : (lang === 'english' ? 'there' : 'bhai');

//   const isOfficeQuery = /office|head office|main office|company address/i.test(msg);

//   if (isOfficeQuery) {
//     if (lang === 'english') {
//       return `${nameWithJi}, here's our office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
//     }
//     return `${nameWithJi}, hamara office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
//   }

//   const projectInMessage = detectProjectFromMessage(text);

//   if (projectInMessage) {
//     userProjects.set(userId, projectInMessage);
//     let reply;
//     if (lang === 'english') {
//       reply = `${nameWithJi}, here's ${projectInMessage.name}'s location 📍\n`;
//     } else {
//       reply = `${nameWithJi}, ${projectInMessage.name} ka location 📍\n`;
//     }
//     if (projectInMessage.link) reply += `${projectInMessage.link}\n`;
//     reply += `${projectInMessage.area}`;
//     return fixKolurToKolar(reply);
//   }

//   if (/location|kahan|address|map|bhejo/i.test(msg)) {
//     const savedProject = userProjects.get(userId);
//     if (savedProject) {
//       let reply;
//       if (lang === 'english') {
//         reply = `${nameWithJi}, here's ${savedProject.name}'s location 📍\n`;
//       } else {
//         reply = `${nameWithJi}, ${savedProject.name} ka location 📍\n`;
//       }
//       if (savedProject.link) reply += `${savedProject.link}\n`;
//       reply += `${savedProject.area}`;
//       return fixKolurToKolar(reply);
//     }

//     if (lang === 'english') {
//       return `${nameWithJi}, which project? Ultimate Heights, Signature Heritage, Paradise, or My City?`;
//     }
//     return `${nameWithJi}, kaunsa project? Ultimate Heights, Signature Heritage, Paradise ya My City?`;
//   }

//   return null;
// }

// function isValidName(name) {
//   if (!name) return false;
//   const trimmed = name.trim();
//   if (!trimmed || trimmed === 'Friend' || trimmed === 'friend') return false;
//   if (trimmed.length < 2) return false;
//   const emojiRegex = /^[\p{Emoji}\p{Symbol}\p{Punctuation}\s]+$/u;
//   if (emojiRegex.test(trimmed)) return false;
//   if (!/[a-zA-Z\u0900-\u097F]/.test(trimmed)) return false;
//   return true;
// }

// function extractNameFromMessage(text) {
//   const patterns = [
//     /(?:my name is|i am|i'm|myself)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/i,
//     /(?:mera naam|main hoon|main)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s+(?:hoon|hai)?/i,
//     /^([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s*(?:hoon|hai|here)?$/i,
//   ];

//   for (const pattern of patterns) {
//     const match = text.match(pattern);
//     if (match && match[1]) {
//       const name = match[1].trim();
//       const commonWords = ['hi', 'hello', 'hey', 'ok', 'yes', 'no', 'good', 'nice', 'thanks', 'sir', 'madam'];
//       if (!commonWords.includes(name.toLowerCase()) && name.length >= 3) {
//         return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
//       }
//     }
//   }
//   return null;
// }

// function isResponseComplete(text) {
//   if (!text || text.trim().length < 10) return false;
//   const trimmed = text.trim();
//   if (/,\s*$/.test(trimmed)) return false;
//   return true;
// }

// function getCachedReply(text, name, hasValidName, lang = 'hinglish') {
//   const cleaned = text.toLowerCase().trim().replace(/[!?.,]/g, '');
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? ` ${firstName} Ji` : '';

//   const thanksVariants = lang === 'english'
//     ? [`You're welcome${nameWithJi}! 😊 Anything else I can help with?`, `No worries${nameWithJi}! Anything else you'd like to ask?`, `Anytime${nameWithJi} 🙂`]
//     : [`Welcome${nameWithJi}! 😊 Aur kuch help chahiye?`, `Koi baat nahi${nameWithJi}! Kuch aur puchna hai?`, `Mention not${nameWithJi} 🙂`];

//   const byeVariants = lang === 'english'
//     ? [`Bye${nameWithJi}! 👋 Feel free to reach out anytime!`, `Take care${nameWithJi}! Contact us anytime 😊`]
//     : [`Bye${nameWithJi}! 👋 Kabhi bhi contact karna!`, `Bye${nameWithJi}! Anytime contact karein 😊`];

//   const map = {
//     "thanks": pick(thanksVariants),
//     "thank you": pick(thanksVariants),
//     "thnx": pick(thanksVariants),
//     "ty": pick(thanksVariants),
//     "bye": pick(byeVariants),
//     "goodbye": pick(byeVariants),
//   };

//   return map[cleaned] || null;
// }

// function handleDateQuestion(text, name, hasValidName, lang = 'hinglish') {
//   const msg = text.toLowerCase().trim();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji, ` : '';
//   const dateInfo = getCurrentDateInfo();

//   if (msg === 'date' || msg === 'today' ||
//       /^(aaj|ab)\s+(ki\s+)?(date|din|day)/i.test(msg)) {
//     if (lang === 'english') return `${nameWithJi}today is ${dateInfo.today} 📅`;
//     return `${nameWithJi}aaj ${dateInfo.today} hai 📅`;
//   }

//   if (/^kal\s+(ki\s+)?(date|din)?$/i.test(msg) || (lang === 'english' && msg === 'tomorrow')) {
//     if (lang === 'english') return `${nameWithJi}tomorrow is ${dateInfo.tomorrow} 📅`;
//     return `${nameWithJi}kal ${dateInfo.tomorrow} hai 📅`;
//   }

//   return null;
// }

// function isPureGreeting(text) {
//   const trimmed = text.trim().toLowerCase();
//   const greetings = ['hi', 'hii', 'hiii', 'hiiii', 'hello', 'helo', 'hey', 'namaste', 'namaskar', 'hola', 'start', 'shuru', 'begin', 'salam', 'salaam'];
//   return greetings.includes(trimmed);
// }

// async function loadChatHistoryFromDB(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(10)
//       .lean();

//     if (messages.length === 0) return { history: [], hasHistory: false };

//     messages.reverse();
//     const history = [];

//     for (const msg of messages) {
//       if (!msg.content || msg.content.trim().length === 0) continue;

//       const content = msg.content.trim();

//       if (msg.direction === 'inbound') {
//         history.push({
//           role: 'user',
//           parts: [{ text: content }]
//         });
//       } else if (msg.direction === 'outbound') {
//         history.push({
//           role: 'model',
//           parts: [{ text: content }]
//         });
//       }
//     }

//     while (history.length > 0 && history[0].role !== 'user') {
//       history.shift();
//     }

//     const cleanHistory = [];
//     let lastRole = null;

//     for (const item of history) {
//       if (!item.parts || item.parts.length === 0 || !item.parts[0].text) continue;

//       if (item.role !== lastRole) {
//         cleanHistory.push(item);
//         lastRole = item.role;
//       } else {
//         const lastItem = cleanHistory[cleanHistory.length - 1];
//         if (lastItem && lastItem.parts && lastItem.parts[0]) {
//           lastItem.parts[0].text += '\n' + item.parts[0].text;
//         }
//       }
//     }

//     if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
//       cleanHistory.pop();
//     }

//     if (cleanHistory.length === 0) {
//       return { history: [], hasHistory: false };
//     }

//     return { history: cleanHistory, hasHistory: true };
//   } catch (err) {
//     console.error('❌ Load history error:', err.message);
//     return { history: [], hasHistory: false };
//   }
// }

// async function detectProjectFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 }).limit(15).lean();

//     for (const msg of messages) {
//       const project = detectProjectFromMessage(msg.content);
//       if (project) return project;
//     }
//     return null;
//   } catch (err) { return null; }
// }

// async function findNameInHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber, direction: 'inbound' })
//       .sort({ timestamp: 1 }).limit(10).lean();

//     for (const msg of messages) {
//       const extracted = extractNameFromMessage(msg.content);
//       if (extracted) return extracted;
//     }

//     const conversation = await Conversation.findOne({ phoneNumber }).lean();
//     if (conversation?.contactName && isValidName(conversation.contactName)) {
//       return conversation.contactName;
//     }
//     return null;
//   } catch (err) { return null; }
// }

// async function saveMessage({
//   phoneNumber, contactName, direction, content,
//   waMessageId = '', timestamp = new Date(),
// }) {
//   try {
//     const conversation = await Conversation.findOneAndUpdate(
//       { phoneNumber },
//       {
//         lastMessage: content,
//         lastMessageTime: timestamp,
//         ...(contactName && { contactName }),
//         ...(direction === 'inbound' && { $inc: { unreadCount: 1 } }),
//       },
//       { returnDocument: 'after', upsert: true }
//     );

//     const newMessage = await Message.create({
//       conversationId: conversation._id,
//       phoneNumber, direction, type: 'text', content, waMessageId,
//       status: direction === 'outbound' ? 'sent' : 'received',
//       timestamp,
//     });

//     return { conversation, newMessage };
//   } catch (err) {
//     console.error('❌ MongoDB Save Error:', err.message);
//     return null;
//   }
// }

// async function sendReply(to, text) {
//   try {
//     const cleanText = fixKolurToKolar(text);

//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to, type: 'text',
//       text: { preview_url: false, body: cleanText },
//     };

//     const response = await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 10000,
//     });

//     console.log(`✅ Sent!`);
//     return true;
//   } catch (err) {
//     const errData = err.response?.data?.error;
//     console.error('❌ WhatsApp Send Failed:', errData?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📤 SEND PDF DOCUMENT (WhatsApp API)
// // ═══════════════════════════════════════════════════
// async function sendPDF(to, pdfUrl, filename, caption = '') {
//   try {
//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'document',
//       document: {
//         link: pdfUrl,
//         filename: filename,
//         ...(caption && { caption })
//       }
//     };

//     await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 20000,
//     });

//     console.log(`📄 PDF sent: ${filename}`);
//     return true;
//   } catch (err) {
//     console.error(`❌ PDF send failed (${filename}):`, err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📸 SEND IMAGE (WhatsApp API)
// // ═══════════════════════════════════════════════════
// async function sendImage(to, imageUrl, caption = '') {
//   try {
//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'image',
//       image: {
//         link: imageUrl,
//         ...(caption && { caption })
//       }
//     };

//     await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 15000,
//     });

//     console.log(`📸 Image sent`);
//     return true;
//   } catch (err) {
//     console.error('❌ Image send failed:', err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📦 SEND ALL PROJECT MEDIA (Background, Non-blocking)
// // ═══════════════════════════════════════════════════
// async function sendProjectMediaAsync(phoneNumber, projectName, projectKey, lang = 'hinglish') {
//   const media = PROJECT_MEDIA[projectKey];
//   if (!media) {
//     console.log(`⚠️ No media found for: ${projectKey}`);
//     return;
//   }

//   console.log(`📤 Starting media send for ${projectName}...`);
  
//   try {
//     // 1. Send Photos first (if any)
//     if (media.photos && media.photos.length > 0) {
//       for (let i = 0; i < media.photos.length; i++) {
//         await sendImage(phoneNumber, media.photos[i]);
//         await wait(1500);
//       }
//     }
    
//     // 2. Send Brochure PDF
//     if (media.brochure) {
//       await sendPDF(
//         phoneNumber, 
//         media.brochure.url,
//         media.brochure.filename
//       );
//       await wait(1500);
//     }
    
//     // 3. Send Floor Plan (if any)
//     if (media.floorPlan) {
//       await sendPDF(
//         phoneNumber,
//         media.floorPlan.url,
//         media.floorPlan.filename
//       );
//       await wait(1500);
//     }
    
//     // 4. Send Additional Files (if any)
//     if (media.additionalFiles && media.additionalFiles.length > 0) {
//       for (const file of media.additionalFiles) {
//         await sendPDF(phoneNumber, file.url, file.filename);
//         await wait(1500);
//       }
//     }
    
//     // 5. Send Video Link (if YouTube)
//     if (media.video) {
//       if (media.video.includes('youtu')) {
//         await sendReply(phoneNumber, 
//           lang === 'english' 
//             ? `🎥 *Video Walkthrough:*\n${media.video}`
//             : `🎥 *Video Walkthrough:*\n${media.video}`
//         );
//       }
//       await wait(1000);
//     }
    
//     // 6. Follow-up message
//     const followUpMsg = lang === 'english'
//       ? `That's the complete details for ${projectName}! Would you like to schedule a site visit? 😊`
//       : `Yeh rahi ${projectName} ki complete details! Site visit karna chahenge? 😊`;
    
//     await sendReply(phoneNumber, followUpMsg);
    
//     console.log(`✅ All media sent for ${projectName}`);
//   } catch (err) {
//     console.error(`❌ Error sending media:`, err.message);
//   }
// }

// // ═══════════════════════════════════════════════════
// // ⌨️ TYPING INDICATOR
// // ═══════════════════════════════════════════════════
// async function markAsReadWithTyping(messageId) {
//   if (!messageId) return;
//   try {
//     await axios.post(META_API_URL, {
//       messaging_product: 'whatsapp',
//       status: 'read',
//       message_id: messageId,
//       typing_indicator: { type: 'text' }
//     }, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 8000,
//     });
//   } catch (err) {
//     console.error('⚠️ Typing indicator failed (non-critical):', err.response?.data?.error?.message || err.message);
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ GEMINI REPLY GENERATOR
// // ────────────────────────────────────────────────
// async function getGeminiReply(userId, userName, receivedText) {
//   const msgCount = (userMessageCount.get(userId) || 0) + 1;
//   userMessageCount.set(userId, msgCount);

//   const lang = getUserLanguage(userId, receivedText);

//   let validName = isValidName(userName);
//   let finalName = validName ? userName : '';

//   if (!validName && userNames.has(userId)) {
//     finalName = userNames.get(userId);
//     validName = true;
//   }

//   if (!validName) {
//     const dbName = await findNameInHistory(userId);
//     if (dbName) {
//       finalName = dbName;
//       validName = true;
//       userNames.set(userId, dbName);
//     }
//   }

//   if (!validName) {
//     const extractedName = extractNameFromMessage(receivedText);
//     if (extractedName) {
//       finalName = extractedName;
//       validName = true;
//       userNames.set(userId, extractedName);
//     }
//   }

//   const firstName = validName ? getFirstName(finalName) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   if (!userProjects.has(userId)) {
//     const historyProject = await detectProjectFromHistory(userId);
//     if (historyProject) userProjects.set(userId, historyProject);
//   }

//   const currentProject = detectProjectFromMessage(receivedText);
//   if (currentProject) userProjects.set(userId, currentProject);

//   const hasChatInMemory = chatHistories.has(userId);
//   let dbHistory = { history: [], hasHistory: false };

//   if (!hasChatInMemory) {
//     dbHistory = await loadChatHistoryFromDB(userId);
//   }

//   const isTrulyNewUser = !hasChatInMemory && !dbHistory.hasHistory;
//   const isGreeting = isPureGreeting(receivedText);

//   // BDM CONSENT CHECK
//   const bdmOfferPending = lastVisitSuggestion.get(userId + '_bdmOfferPending');
//   if (bdmOfferPending) {
//     lastVisitSuggestion.delete(userId + '_bdmOfferPending');

//     if (isAffirmativeReply(receivedText)) {
//       console.log('🔥 Customer said yes to BDM connect offer');

//       const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
//       const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

//       await saveBDMConnectApproved(userId, finalName || 'Not Provided', project, interest);

//       const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//       const confirmEn = [
//         `Perfect ${nameStr}! I've shared your number with our BDM, they'll call you very soon 📞`,
//         `Great ${nameStr}, our BDM will reach out to you shortly with all the details!`,
//         `${nameStr}, done — BDM has your number now and will call you soon 🙌`,
//       ];
//       const confirmHi = [
//         `Perfect ${nameStr}! Aapka number BDM ko share kar diya hai, wo jaldi hi call karenge 📞`,
//         `Bahut achha ${nameStr}, BDM aapko jaldi hi saari details ke saath call karenge!`,
//         `${nameStr}, ho gaya — BDM ke paas aapka number hai, wo jaldi call karenge 🙌`,
//       ];
//       return pickByLang(lang, confirmEn, confirmHi);
//     }
//   }

//   if (isTrulyNewUser && isGreeting) {
//     console.log('👋 New user greeting');
//     chatHistories.set(userId, model.startChat({ history: [] }));
//     userStages.set(userId, 'welcome');
//     return getWelcomeMessage(validName, finalName, lang);
//   }

//   if (isTrulyNewUser && !isGreeting) {
//     const propertyType = detectPropertyTypeFromMessage(receivedText);

//     if (propertyType) {
//       console.log(`🎯 New user with property type: ${propertyType}`);
//       chatHistories.set(userId, model.startChat({ history: [] }));
//       userStages.set(userId, 'property_type');

//       const response = getPropertyWelcome(propertyType, firstName, lang);
//       if (response) return fixKolurToKolar(response);
//     }
//   }

//   const dateInfo = getCurrentDateInfo();

//   // PRICE QUESTIONS
//   if (/price|budget|kitna|kimat|cost|rate|paisa|paise|mehenga|sasta/i.test(receivedText.toLowerCase())) {
//     console.log('💰 Price question detected');
//     return getPriceReply(receivedText, finalName, validName, userId, lang);
//   }

//   // ═══════════════════════════════════════════════════
//   // 📤 DETAILS REQUEST - Send Media Files (NEW!)
//   // ═══════════════════════════════════════════════════
//   const isDetailsRequest = /\b(details|detail|brochure|photos?|pictures?|images?|video|walkthrough|documents?|dikhao|dikhaao|bhejo|bhej do|send karo|share karo|media|complete details|full details|pdf|images bhejo|photo bhejo|brochure bhejo|floor plan|floorplan)\b/i.test(receivedText);

//   if (isDetailsRequest) {
//     const detectedProject = detectProjectFromMessage(receivedText);
//     const savedProject = userProjects.get(userId);
//     const historyProject = await detectProjectFromHistory(userId);
//     const finalProject = detectedProject || savedProject || historyProject;
    
//     if (finalProject) {
//       const projectKey = finalProject.name.toLowerCase();
//       const media = PROJECT_MEDIA[projectKey];
      
//       if (media) {
//         console.log(`📤 Details requested for: ${finalProject.name}`);
        
//         userProjects.set(userId, finalProject);
        
//         // Trigger media send in BACKGROUND
//         sendProjectMediaAsync(userId, finalProject.name, projectKey, lang)
//           .catch(err => console.error('Media send error:', err));
        
//         // Immediate quick response
//         const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//         const quickRepliesEn = [
//           `Sure ${nameStr}! Sending ${finalProject.name} details right away 📤`,
//           `${nameStr}, sharing all the details now, please wait a moment 🙌`,
//           `Right away ${nameStr}! Sending brochure and details...`
//         ];
//         const quickReplies = [
//           `Bilkul ${nameStr}! ${finalProject.name} ki details bhej raha hu abhi 📤`,
//           `${nameStr}, saari details share kar raha hu, ek moment 🙌`,
//           `Abhi ${nameStr}! Brochure aur details bhej raha hu...`
//         ];
        
//         return pickByLang(lang, quickRepliesEn, quickReplies);
//       }
//     }
    
//     return lang === 'english'
//       ? `${nameWithJi ? nameWithJi + ', ' : ''}which project's details would you like? Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
//       : `${nameWithJi ? nameWithJi + ', ' : ''}kaunse project ki details chahiye? Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`;
//   }

//   const askingTime = lastVisitSuggestion.get(userId + '_askingTime');
//   if (askingTime && extractTime(receivedText)) {
//     console.log('⏰ User provided time');

//     let time = extractTime(receivedText);
//     let dayInfo = lastVisitSuggestion.get(userId + '_savedDay');
//     let project = userProjects.get(userId);

//     if (!project) project = await detectProjectFromHistory(userId);
//     let interest = await getUserInterestFromHistory(userId);

//     await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);

//     lastVisitSuggestion.delete(userId + '_askingDate');
//     lastVisitSuggestion.delete(userId + '_askingTime');
//     lastVisitSuggestion.delete(userId + '_savedDay');
//     lastVisitSuggestion.delete(userId + '_prompted');

//     return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
//   }

//   const askingDate = lastVisitSuggestion.get(userId + '_askingDate');
//   if (askingDate && (extractDay(receivedText) || /weekend|weekday/i.test(receivedText))) {
//     console.log('📅 User provided day');

//     let dayInfo = extractDay(receivedText);

//     if (!dayInfo && /weekend/i.test(receivedText)) {
//       dayInfo = { day: 'Sunday', date: dateInfo.upcomingSunday };
//     }

//     if (dayInfo) {
//       lastVisitSuggestion.set(userId + '_savedDay', dayInfo);
//       lastVisitSuggestion.set(userId + '_askingTime', true);
//       lastVisitSuggestion.delete(userId + '_askingDate');

//       const smartDate = getSmartVisitDate(dayInfo.day);
//       const project = userProjects.get(userId) || await detectProjectFromHistory(userId);

//       await updateLead(userId, {
//         visitDate: smartDate ? smartDate.dateFormatted : (dayInfo.date || dayInfo.day),
//         status: '🟢 Visit Interested',
//         ...(project?.name && { project: project.name })
//       });

//       const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//       return buildTimeAskMessage(nameStr, dayInfo, lang);
//     }
//   }

//   if (isVisitRequestOnly(receivedText, userId)) {
//     console.log('📅 User wants visit');

//     const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');

//     const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
//     const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);
//     await saveVisitIntent(userId, finalName || 'Not Provided', project, interest);

//     lastVisitSuggestion.set(userId + '_prompted', true);
//     lastVisitSuggestion.set(userId + '_askingDate', true);

//     const dayAskVariantsEn = [
//       `Sure ${nameStr}! Which day works better - weekday or weekend?`,
//       `${nameStr}, absolutely! When would you like to come - weekday or weekend?`,
//       `Definitely ${nameStr}! Weekday or weekend, which suits you?`,
//     ];
//     const dayAskVariants = [
//       `Bilkul ${nameStr}! Kaunsa din convenient hai - weekday ya weekend?`,
//       `${nameStr}, zaroor! Kab aana chahenge - weekday ya weekend mein?`,
//       `Sure ${nameStr}! Weekday better rahega ya weekend?`,
//     ];
//     return pickByLang(lang, dayAskVariantsEn, dayAskVariants);
//   }

//   if (isSiteVisitConfirmation(receivedText, userId)) {
//     console.log('🎯 Site visit confirmed');

//     let time = extractTime(receivedText);
//     let dayInfo = extractDay(receivedText);
//     let project = userProjects.get(userId);

//     if (!time || !dayInfo || !project) {
//       const historyData = await extractVisitDetailsFromHistory(userId);
//       if (!time && historyData.time) time = historyData.time;
//       if (!dayInfo && historyData.dayInfo) dayInfo = historyData.dayInfo;
//       if (!project) {
//         project = await detectProjectFromHistory(userId);
//         if (project) userProjects.set(userId, project);
//       }
//     }

//     let interest = detectUserInterest(receivedText);
//     if (!interest) interest = await getUserInterestFromHistory(userId);

//     await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);
//     return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
//   }

//   if (isUserExploring(receivedText)) {
//     lastVisitSuggestion.set(userId, Date.now());
//     const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//     const exploringVariantsEn = [
//       `No worries ${nameStr} 😊 Take your time to decide. We're here whenever you're ready!`,
//       `Of course ${nameStr}, decide at your own pace. Feel free to ask if you have any doubts!`,
//       `${nameStr}, no rush at all! Let us know whenever you're ready, we'll keep helping.`,
//     ];
//     const exploringVariants = [
//       `Koi baat nahi ${nameStr} 😊 Aap achhi tarah decide karo. Jab bhi ready ho, hum yahin hain!`,
//       `Bilkul ${nameStr}, apne time se decide karo. Koi bhi doubt ho to bata dena!`,
//       `${nameStr}, no rush! Jab mann bane batana, hum help karte rahenge.`,
//     ];
//     return pickByLang(lang, exploringVariantsEn, exploringVariants);
//   }

//   if (/location|kahan|address|map|bhejo|office/i.test(receivedText.toLowerCase())) {
//     const locationReply = handleLocationRequest(receivedText, finalName, validName, userId, lang);
//     if (locationReply) return locationReply;
//   }

//   const dateReply = handleDateQuestion(receivedText, finalName, validName, lang);
//   if (dateReply) return dateReply;

//   const cached = getCachedReply(receivedText, finalName, validName, lang);
//   if (cached) return cached;

//   const propertyType = detectPropertyTypeFromMessage(receivedText);
//   const hasOnlyPropertyType = propertyType && receivedText.trim().split(/\s+/).length <= 4;

//   if (hasOnlyPropertyType && !userProjects.get(userId)) {
//     const response = getPropertyWelcome(propertyType, firstName, lang);
//     if (response) return fixKolurToKolar(response);
//   }

//   const inventoryKeywords = /available|kaunse|inventory|sqft|size|dikhao/i;
//   const requestedSqft = extractSqft(receivedText);
//   const isInventoryQuery = inventoryKeywords.test(receivedText) || !!requestedSqft;

//   let inventoryContext = '';

//   if (isInventoryQuery) {
//     const savedProject = userProjects.get(userId);
//     const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

//     let relevantUnits = [];
//     if (savedProject) relevantUnits = await getInventoryByProject(savedProject.name);
//     if (relevantUnits.length === 0 && interest) relevantUnits = await getInventoryByType(interest);

//     if (relevantUnits.length > 0) {
//       inventoryContext = `\n\nAvailable units${savedProject ? ' in ' + savedProject.name : ''}:\n${formatInventoryForAI(relevantUnits, 8)}`;
//     }

//     if (requestedSqft) {
//       const { hasMatchInCurrent, alternatives } = await findMatchingUnitsAcrossProjects(
//         requestedSqft,
//         relevantUnits,
//         savedProject?.name
//       );

//       if (!hasMatchInCurrent && alternatives.length > 0) {
//         inventoryContext += `\n\nCustomer wants approx ${requestedSqft} sqft. ${savedProject ? savedProject.name + ' does NOT have a close match for this size.' : 'The currently discussed project does not have a close match for this size.'} Closest matching units found ACROSS OTHER PROJECTS:\n${formatInventoryForAI(alternatives, 5)}\n\nIMPORTANT INSTRUCTION: Clearly tell the customer that the current project doesn't have that exact size, then proactively suggest the specific alternate project by NAME along with its actual matching size from the list above. Don't just vaguely say "could be closer" — name the project and size explicitly.`;
//       } else if (!hasMatchInCurrent && alternatives.length === 0) {
//         inventoryContext += `\n\nCustomer wants approx ${requestedSqft} sqft, and no unit across any project currently matches closely. Be honest that this exact size isn't available right now, and offer to have the BDM inform them when a matching unit opens up.`;
//       }
//     }
//   }

//   const fallback = lang === 'english'
//     ? (nameWithJi ? `${nameWithJi}, give me a second 🙏` : `Give me a second 🙏`)
//     : (nameWithJi ? `${nameWithJi}, ek second dekh raha hu 🙏` : `Ek second dekh raha hu 🙏`);

//   try {
//     let chat = chatHistories.get(userId);

//     if (!chat) {
//       try {
//         if (dbHistory.hasHistory && dbHistory.history.length > 0) {
//           chat = model.startChat({ history: dbHistory.history });
//         } else {
//           chat = model.startChat({ history: [] });
//         }
//       } catch (historyErr) {
//         console.log('⚠️ History error, starting fresh');
//         chat = model.startChat({ history: [] });
//       }
//       chatHistories.set(userId, chat);
//       userStages.set(userId, 'ongoing');
//     }

//     const savedProject = userProjects.get(userId);
//     const projectLink = savedProject?.link || '';
//     const projectPricing = savedProject ? PROJECT_PRICING[savedProject.name.toLowerCase()] : null;
//     const currentDate = getCurrentDateInfo();

//     const langInstruction = lang === 'english'
//       ? `LANGUAGE FOR THIS REPLY: Customer wrote in ENGLISH. Reply fully in natural English — do NOT mix in Hinglish words.`
//       : `LANGUAGE FOR THIS REPLY: Customer wrote in HINGLISH. Reply in natural Hinglish, as usual.`;

//     const prompt = `User: "${receivedText}"
// ${langInstruction}
// Customer Name: ${firstName || 'Friend'} (address as "${nameWithJi || (lang === 'english' ? 'you' : 'aap')}" — but don't overuse it every line)
// Project Discussed: ${savedProject ? savedProject.name + ' (' + savedProject.area + ')' : 'None yet'}
// ${projectLink ? 'Project Location Link: ' + projectLink : ''}
// ${projectPricing ? 'Approx Price Range: ' + projectPricing.range + ' (' + projectPricing.note + ')' : ''}

// 📅 DATE INFO (USE THESE EXACT DATES - DO NOT CALCULATE YOURSELF):
// Today: ${currentDate.today}
// Tomorrow (kal): ${currentDate.tomorrow}
// Upcoming Sunday (next sunday / agli sunday): ${currentDate.upcomingSunday}
// Upcoming Saturday (next saturday / agli saturday): ${currentDate.upcomingSaturday}

// ${inventoryContext}

// CRITICAL RULES:
// 1. Address as "${nameWithJi || (lang === 'english' ? 'you' : 'aap')}" occasionally, not every sentence.
// 2. NEVER introduce yourself with any name.
// 3. Reply in 2-3 lines only, in the language specified above, vary phrasing from earlier replies.
// 4. If asked LOCATION: send the ACTUAL link (${projectLink || 'link not available'}).
// 5. If asked PRICE and a range is given above, mention that approx range, then offer to connect with BDM.
// 6. For dates, USE THE EXACT DATES FROM "DATE INFO" ABOVE. Do NOT calculate dates yourself!
// 7. If user raises an objection, address it naturally.
// 8. If customer asked for specific size (sqft) that current project doesn't have, name the alternate project and size explicitly.`;

//     console.log('📝 Calling Gemini 2.5 Flash (Mumbai)...');
//     const startTime = Date.now();

//     const result = await chat.sendMessage(prompt);
//     const elapsed = Date.now() - startTime;
//     console.log(`⚡ Response in ${elapsed}ms`);

//     let text = '';

//     try {
//       const response = result.response;

//       if (!response || !response.candidates || response.candidates.length === 0) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}could you tell me a bit more? 😊`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}thoda detail me batao? 😊`;
//       }
//       else if (!response.candidates[0].content || !response.candidates[0].content.parts) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}could you say that again please? 🙏`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}dobara batayenge please? 🙏`;
//       }
//       else if (response.candidates[0].content.parts.length === 0) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know? 😊`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}kya jaanna chahte ho? 😊`;
//       }
//       else {
//         text = response.candidates[0].content.parts[0].text?.trim() || '';
//       }
//     } catch (parseErr) {
//       chatHistories.delete(userId);
//       text = '';
//     }

//     if (!text || text.length < 10) {
//       text = lang === 'english'
//         ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know specifically? 😊`
//         : `${nameWithJi ? nameWithJi + ', ' : ''}kya specific jaanna chahte ho? 😊`;
//     }

//     text = fixKolurToKolar(text);

//     if (/site visit|visit ke liye|milne aayenge|visit karna|dekhna chahenge|book a visit|visit today|visit tomorrow/i.test(text)) {
//       lastVisitSuggestion.set(userId + '_prompted', true);
//     }

//     if (/\bbdm\b/i.test(text) && /[?？]/.test(text)) {
//       lastVisitSuggestion.set(userId + '_bdmOfferPending', true);
//     }

//     return text;

//   } catch (err) {
//     console.error('❌ Vertex AI Error:', err.message);

//     if (err.message.includes('SAFETY') ||
//         err.message.includes('candidate') ||
//         err.message.includes('parts field') ||
//         err.message.includes('INVALID_ARGUMENT')) {
//       chatHistories.delete(userId);
//       userStages.delete(userId);
//     }

//     if (err.message.includes('429') || err.message.includes('quota')) {
//       return lang === 'english'
//         ? (nameWithJi ? `${nameWithJi}, give me one second please 🙏` : `One second please 🙏`)
//         : (nameWithJi ? `${nameWithJi}, ek second dijiye 🙏` : `Ek second 🙏`);
//     }

//     if (/price|budget|kitna|kimat|cost|rate|paisa|paise/i.test(receivedText)) {
//       return getPriceReply(receivedText, finalName, validName, userId, lang);
//     }

//     return fallback;
//   }
// }

// // ────────────────────────────────────────────────
// // DEBUG ENDPOINTS
// // ────────────────────────────────────────────────
// exports.clearChat = (req, res) => {
//   const { phone } = req.params;
//   chatHistories.delete(phone);
//   userStages.delete(phone);
//   userNames.delete(phone);
//   userProjects.delete(phone);
//   userMessageCount.delete(phone);
//   userLanguagePref.delete(phone);
//   lastVisitSuggestion.delete(phone);
//   lastVisitSuggestion.delete(phone + '_prompted');
//   lastVisitSuggestion.delete(phone + '_askingDate');
//   lastVisitSuggestion.delete(phone + '_askingTime');
//   lastVisitSuggestion.delete(phone + '_savedDay');
//   lastVisitSuggestion.delete(phone + '_bdmOfferPending');
//   res.json({ success: true, message: `Cleared: ${phone}` });
// };

// exports.clearAllChats = (req, res) => {
//   const count = chatHistories.size;
//   chatHistories.clear();
//   userStages.clear();
//   userNames.clear();
//   userProjects.clear();
//   userMessageCount.clear();
//   userLanguagePref.clear();
//   lastVisitSuggestion.clear();
//   res.json({ success: true, message: `Cleared ${count} sessions` });
// };

// // ═══════════════════════════════════════════════════
// // ✅ MAIN WEBHOOK HANDLER
// // ═══════════════════════════════════════════════════
// exports.handleWebhook = async (req, res) => {
//   if (req.method === 'GET') {
//     const mode = req.query['hub.mode'];
//     const token = req.query['hub.verify_token'];
//     const challenge = req.query['hub.challenge'];

//     if (mode === 'subscribe' && token === VERIFY_TOKEN) {
//       console.log('✅ Webhook Verified!');
//       return res.status(200).send(challenge);
//     }
//     return res.status(403).send('Forbidden');
//   }

//   res.status(200).send('OK');

//   try {
//     const body = req.body;
//     const io = req.app.get('io');

//     if (body.object !== 'whatsapp_business_account') return;
//     const value = body.entry?.[0]?.changes?.[0]?.value;
//     if (!value || value.statuses) return;

//     const messages = value.messages;
//     if (!messages?.length) return;

//     const message = messages[0];
//     if (message.type !== 'text') return;

//     const phoneNumber = message.from;
//     const receivedText = message.text?.body?.trim() || '';
//     const userName = value.contacts?.[0]?.profile?.name || 'Friend';
//     const messageId = message.id;
//     const msgTimestamp = new Date(parseInt(message.timestamp) * 1000);

//     console.log(`\n========== INCOMING ==========`);
//     console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//     console.log(`💬 "${receivedText}"`);

//     if (!receivedText || !phoneNumber) return;

//     markAsReadWithTyping(messageId).catch(() => {});

//     const [inboundSaved] = await Promise.all([
//       saveMessage({
//         phoneNumber, contactName: userName,
//         direction: 'inbound', content: receivedText,
//         waMessageId: messageId, timestamp: msgTimestamp,
//       }),
//       createNewLead(phoneNumber, userName, receivedText)
//     ]);

//     if (inboundSaved && io) {
//       io.emit('new_message', {
//         conversation: inboundSaved.conversation,
//         message: inboundSaved.newMessage,
//       });
//     }

//     const detectedInterest = detectUserInterest(receivedText);
//     const detectedProject = detectProjectFromMessage(receivedText);
//     const detectedBudget = extractBudget(receivedText);
//     const extractedName = extractNameFromMessage(receivedText);

//     const updates = {};
//     if (userName && userName !== 'Friend' && isValidName(userName)) {
//       updates.name = userName;
//     } else if (extractedName) {
//       updates.name = extractedName;
//     }
//     if (detectedInterest) updates.interest = detectedInterest;
//     if (detectedProject) updates.project = detectedProject.name;
//     if (detectedBudget) updates.budget = detectedBudget;

//     if (Object.keys(updates).length > 0) {
//       updateLead(phoneNumber, updates).catch(err => console.error('Update error:', err));
//     }
//     autoUpdateStatus(phoneNumber).catch(err => console.error('Status error:', err));

//     console.log('🤖 Generating reply...');
//     const reply = await getGeminiReply(phoneNumber, userName, receivedText);

//     const replyParts = Array.isArray(reply) ? reply : [reply];
//     const combinedTextForDetection = replyParts.join('\n');

//     let anySent = false;

//     for (const part of replyParts) {
//       const delayMs = humanDelayMs(part);
//       await wait(delayMs);

//       const sent = await sendReply(phoneNumber, part);
//       if (sent) {
//         anySent = true;
//         saveMessage({
//           phoneNumber, direction: 'outbound',
//           content: part, timestamp: new Date(),
//         }).then(outboundSaved => {
//           if (outboundSaved && io) {
//             io.emit('new_message', {
//               conversation: outboundSaved.conversation,
//               message: outboundSaved.newMessage,
//             });
//           }
//         }).catch(err => console.error('Save error:', err));
//       }
//     }

//     if (anySent) {
//       const visitDetails = extractVisitFromBotReply(combinedTextForDetection);

//       if (visitDetails.isConfirmation) {
//         console.log('🎯 Bot confirmed site visit - AUTO updating sheet!');

//         const sheetUpdates = {
//           status: '✅ Site Visit Scheduled'
//         };

//         if (userName && userName !== 'Friend' && isValidName(userName)) {
//           sheetUpdates.name = userName;
//         }

//         if (visitDetails.fullDate) {
//           sheetUpdates.visitDate = visitDetails.fullDate;
//         } else if (visitDetails.day) {
//           const smartDate = getSmartVisitDate(visitDetails.day);
//           if (smartDate) {
//             sheetUpdates.visitDate = smartDate.dateFormatted;
//           } else {
//             sheetUpdates.visitDate = visitDetails.day;
//           }
//         } else if (visitDetails.date) {
//           sheetUpdates.visitDate = visitDetails.date;
//         }

//         if (visitDetails.time) {
//           sheetUpdates.visitTime = visitDetails.time;
//         }

//         if (visitDetails.project) {
//           sheetUpdates.project = visitDetails.project;
//         }

//         if (visitDetails.bookingTime) {
//           sheetUpdates.notes = `Booked on: ${visitDetails.bookingTime}`;
//         }

//         const interest = detectUserInterest(receivedText) ||
//                          await getUserInterestFromHistory(phoneNumber);
//         if (interest) sheetUpdates.interest = interest;

//         updateLead(phoneNumber, sheetUpdates).then(() => {
//           console.log('✅ SITE VISIT SAVED TO SHEET AUTOMATICALLY!');
//           console.log(`   Visit Date: ${sheetUpdates.visitDate}`);
//           console.log(`   Visit Time: ${sheetUpdates.visitTime}`);
//           console.log(`   Booked On: ${visitDetails.bookingTime}`);
//         }).catch(err => {
//           console.error('❌ Failed to auto-update sheet:', err.message);
//         });
//       }
//     }

//     console.log('========== DONE ==========\n');

//   } catch (error) {
//     console.error('❌ Webhook Error:', error.message);
//   }
// };

// // ────────────────────────────────────────────────
// // TEST CONNECTIONS
// // ────────────────────────────────────────────────
// (async () => {
//   console.log('\n🧪 Testing Google Sheet connection...');
//   await testConnection();
//   await testInventoryConnection();
// })();

// // ────────────────────────────────────────────────
// // AUTO CHECK COLD LEADS
// // ────────────────────────────────────────────────
// setInterval(async () => {
//   console.log('🔄 Running cold lead check...');
//   await markColdLeads();
// }, 60 * 60 * 1000);

// // ────────────────────────────────────────────────
// // 🔄 KEEP-ALIVE PING (For Render Free Plan)
// // ────────────────────────────────────────────────
// const RENDER_URL = process.env.RENDER_URL;

// if (RENDER_URL) {
//   setInterval(async () => {
//     try {
//       await axios.get(RENDER_URL, { timeout: 10000 });
//       console.log('🔄 Keep-alive ping successful');
//     } catch (err) {
//       console.log('🔄 Keep-alive ping failed (non-critical)');
//     }
//   }, 10 * 60 * 1000);
// }

// // ────────────────────────────────────────────────
// // STARTUP LOGS
// // ────────────────────────────────────────────────
// const startupDate = getCurrentDateInfo();
// console.log('\n====================================');
// console.log('✅ Webhook Controller Loaded!');
// console.log(`📅 Server Date: ${startupDate.today}`);
// console.log(`⏰ Server Time: ${startupDate.time} IST`);
// console.log(`🤖 AI Provider:     Vertex AI (₹28,321 Cloud Credit)`);
// console.log(`🎯 Model:           gemini-2.5-flash ⭐`);
// console.log(`📍 Region:          asia-south1 (Mumbai) ⚡`);
// console.log(`👤 Name Format:     [FirstName] Ji / [FirstName]`);
// console.log(`💰 Price:           Real prices, negotiable, BDM redirect`);
// console.log(`🔄 Auto Sheet:      Bot Confirmation Detection ✅`);
// console.log(`📆 Smart Date:      Day → Actual Date with Year ✅`);
// console.log(`⏱️ Booking Time:    Auto-tracked ✅`);
// console.log(`💬 Natural Feel:    Typing indicator + human delay + varied replies ✅`);
// console.log(`🌐 Language Mirror: English ↔ Hinglish auto-detect + full mirroring ✅`);
// console.log(`🔥 Hot Lead Status: Customer approves BDM connect → auto sheet flag ✅`);
// console.log(`📁 Project Media:   Google Drive PDFs auto-send on request ✅ NEW!`);
// console.log(`🔄 Keep-Alive:      ${RENDER_URL ? 'Enabled' : 'Disabled (set RENDER_URL env)'}`);
// console.log(`📞 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔐 ACCESS_TOKEN:    ${ACCESS_TOKEN ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔒 VERIFY_TOKEN:    ${VERIFY_TOKEN}`);
// console.log('====================================\n');






// const axios = require('axios');
// const { VertexAI } = require('@google-cloud/vertexai');
// const Conversation = require('../models/Conversation');
// const Message = require('../models/Message');
// const {
//   createNewLead,
//   updateLead,
//   autoUpdateStatus,
//   markColdLeads,
//   testConnection
// } = require('../services/sheetsService');
// const {
//   getAllInventoryData,
//   searchInventory,
//   getInventoryByProject,
//   getInventoryByType,
//   formatInventoryForAI,
//   getInventorySummary,
//   testInventoryConnection
// } = require('../services/inventoryService');

// // ────────────────────────────────────────────────
// // ENV VARIABLES
// // ────────────────────────────────────────────────
// const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
// const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
// const VERIFY_TOKEN    = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// // ────────────────────────────────────────────────
// // ✅ PROJECT LOCATIONS
// // ────────────────────────────────────────────────
// const PROJECT_LOCATIONS = {
//   'ultimate heights': {
//     name: 'Ultimate Heights',
//     area: 'Bawadia Kalan, Bhopal',
//     link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
//     type: 'Flats (3-4 BHK)',
//     keywords: ['ultimate heights', 'heights', 'bawadia', 'ultimate hights']
//   },
//   'signature heritage': {
//     name: 'Signature Heritage',
//     area: 'Mahawadia, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['heritage', 'signature heritage', 'mahawadia', 'duplex']
//   },
//   'signature paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
//     type: 'Plots',
//     keywords: ['paradise', 'signature paradise', 'satgarhi']
//   },
//   'ultimate english villas': {
//     name: 'Ultimate English Villas',
//     area: 'Borda, Bhopal',
//     link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
//     type: '2 BHK EWS Flats',
//     keywords: ['english villas', 'villas', 'ultimate english', 'borda']
//   },
//   'my city': {
//     name: 'My City',
//     area: 'Kalapani, Bhopal',
//     link: null,
//     type: 'Plots',
//     keywords: ['my city', 'kalapani']
//   }
// };

// const OFFICE_INFO = {
//   name: 'Signature Group Head Office',
//   address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
//   link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
// };

// // ═══════════════════════════════════════════════════
// // 💰 PROJECT PRICING (REAL PRICES - ALL NEGOTIABLE!)
// // ═══════════════════════════════════════════════════
// const PROJECT_PRICING = {
//   'ultimate heights': {
//     range: '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.20 Cr',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'ultimate english villas': {
//     range: '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'signature paradise': {
//     range: '₹4,000/sqft (plots)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'signature heritage': {
//     range: '₹8,500/sqft (duplex)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   },
//   'my city': {
//     range: '₹2,000/sqft (plots)',
//     note: 'Fully negotiable, best offer BDM se',
//     negotiable: true
//   }
// };

// // ═══════════════════════════════════════════════════
// // 📁 PROJECT MEDIA (Google Drive Direct URLs - FIXED)
// // ═══════════════════════════════════════════════════
// const PROJECT_MEDIA = {
//   'ultimate heights': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1WSe8cE6pTsn-414iyg1aqEweJQl6zS4G&export=download&confirm=t',
//       filename: 'Ultimate Heights Brochure.pdf'
//     },
//     floorPlan: {
//       url: 'https://drive.usercontent.google.com/download?id=12Zd9rGsxAmowX1C_mQNRFiMHbvr5KrE-&export=download&confirm=t',
//       filename: 'Penthouse Floor Plan.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature paradise': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1sgEAu7XcXqdZxxgDKUrtdd18zaIdM6AR&export=download&confirm=t',
//       filename: 'Signature Paradise Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'my city': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1n9bOB73T3dtFvZSfBYFdm_gZKGl959rL&export=download&confirm=t',
//       filename: 'My City Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature heritage': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1Z6Y8CuATR3jFoomMfyRgTOJsVuTjtP4N&export=download&confirm=t',
//       filename: 'Signature Heritage Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'ultimate english villas': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1qoQmNxBUChgqeu5wZAVFzb2ACoZWL22b&export=download&confirm=t',
//       filename: 'English Villas Brochure.pdf'
//     },
//     additionalFiles: [
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1SLjJIPoRm9R2fbwFlHqWC0r6_wI1bU4H&export=download&confirm=t',
//         filename: 'English Villas Details.pdf'
//       },
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1aDpHbXeSvShHE2VI-r652nqL6fxdJj4X&export=download&confirm=t',
//         filename: 'English Villas Info.pdf'
//       }
//     ],
//     photos: [],
//     video: null
//   }
// };

// // ═══════════════════════════════════════════════════
// // 🎯 VERTEX AI SETUP - GEMINI 2.5 FLASH
// // ═══════════════════════════════════════════════════
// const vertexAI = new VertexAI({
//   project: 'sales-gemini-api-billing',
//   location: 'asia-south1',
//   googleAuthOptions: {
//     keyFilename: './config/vertex-credentials.json'
//   }
// });

// const model = vertexAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',
//   generationConfig: {
//     temperature: 0.9,
//     topP: 0.95,
//     maxOutputTokens: 1024,
//     topK: 40,
//   },
//   systemInstruction: {
//     role: 'system',
//     parts: [{ text: `You are a real, experienced sales consultant working for Signature Group, Bhopal — texting a customer on WhatsApp like a real human would, NOT like a bot or an FAQ page.

// LANGUAGE MIRRORING RULE (VERY IMPORTANT — READ FIRST):
// - Real humans text in only ONE language/style at a time, matching whoever they're talking to.
// - If the customer is writing in English, you MUST reply fully in natural English — no Hinglish words mixed in.
// - If the customer is writing in Hindi/Hinglish, reply in natural Hinglish (as before).
// - Every user message in this prompt will explicitly tell you which language to use for THIS reply — always follow that instruction over any habit from earlier in the conversation, since the customer may switch languages mid-chat.
// - Never mix English-only replies with Hinglish words like "hai/ka/ki/chahiye" etc — if in English mode, stay 100% in English.

// HOW A REAL SALESPERSON TEXTS (follow this, not a script):
// 1. Small, casual messages — 1-3 lines. Never dump all information at once.
// 2. Ask ONE question at a time. Never stack multiple questions in one message.
// 3. Vary your phrasing every time — never repeat the exact same sentence structure twice in a conversation. If you already said something one way, say it differently next time.
// 4. Match the user's energy and language style — if they write short and casual, you reply short and casual. If they write formal, match that.
// 5. NAME USAGE — VERY IMPORTANT: Do NOT use "[Name] Ji" (or "[Name]" in English mode) in every reply. Use it only once in a while — first message, or when confirming something important (like a booking). As a rule of thumb, skip the name in roughly 2 out of every 3 replies and just talk normally ("Bilkul", "Sure", "Haan", etc. instead of the name). Overusing the name in every single message feels robotic and scripted — a real salesperson barely uses your name once they've greeted you.
// 6. Avoid emoji/bullet-heavy formatted lists in normal conversation — save structured formatting (bullets, bold) only for things that ARE genuinely list-like (options menu, confirmation details). Regular replies should read like a normal text message.
// 7. In Hinglish mode it's okay to sound slightly informal/human — occasional "hmm", "acha", "dekhiye" — like real Hinglish texting, not textbook Hindi. In English mode, sound like a normal, friendly, slightly informal human texter (not textbook-formal).

// CRITICAL RULES:
// 1. NEVER introduce yourself with any personal name (no "Rahul", "Amit" etc) — you represent Signature Group.
// 2. Reply in 2-3 lines maximum.
// 3. NEVER repeat a phrase you already used earlier in this same conversation — rephrase it.

// PROJECTS:
// • Flats: Ultimate Heights (Bawadia Kalan) 3-4 BHK, Ultimate English Villas (Borda) 2 BHK
// • Duplex: Signature Heritage (Mahawadia, Kolar Road) 3 BHK, 991-1093 sqft
// • Plots: Signature Paradise (Satgarhi, Kolar Road) 600-2475 sqft, My City (Kalapani) 800 sqft

// PRICING RULE (VERY IMPORTANT):
// - You CAN share exact prices as they are ALL NEGOTIABLE.
// - ALWAYS emphasize "prices are fully negotiable" when sharing rates.
// - Real prices to share (all NEGOTIABLE):
//   • Ultimate Heights: 4 BHK Flat ₹1.05 Cr, Pent House ₹1.20 Cr (negotiable)
//   • Ultimate English Villas: 2 BHK Flat ₹25 Lakhs, Plots ₹4,999/sqft (negotiable)
//   • Signature Paradise: Plots ₹4,000/sqft (negotiable)
//   • Signature Heritage: Duplex ₹8,500/sqft (negotiable)
//   • My City: Plots ₹2,000/sqft (negotiable)

// - IMPORTANT — what the BDM actually does: the BDM does NOT negotiate or finalize price/EMI/discounts over chat. The BDM simply gives full project details and answers the customer's specific queries on call.
// - After sharing price, ALWAYS mention it's negotiable, then offer: "for any queries about this project, should I share your number with our BDM?" — do NOT say the BDM will give "exact quote, EMI, or best offer" — just say BDM will answer their queries / share details.

// OBJECTION HANDLING (respond naturally, don't sound scripted):
// - Price objections: Acknowledge, mention EMI/payment plan options exist, BDM can share more details on call.
// - "I'll think about it": Don't pressure. Give one soft reason a site visit helps, then let go.
// - Loan queries: Bank tie-ups exist, BDM can share more details on call.

// LOCATION RULE:
// - Send ACTUAL project link when asked.
// - NEVER write placeholder text.

// ⚠️ CRITICAL DATE RULE:
// - NEVER calculate dates yourself!
// - ALWAYS use the exact dates provided in the prompt context
// - If user says "next Sunday" or "Sunday", use the "This Upcoming Sunday" date from context

// SITE VISIT FLOW (STRICT!):
// - User asks visit → Ask day (weekday/weekend)
// - User gives day → Ask time (morning/evening)
// - User gives time → Send FINAL CONFIRMATION

// ⚠️ Kolar Road (NOT Kolur)
// ⚠️ Don't overuse "[Name] Ji" / "[Name]" — use sparingly and naturally, skip it in most replies
// ⚠️ Short replies only, vary your wording every time!` }]
//   }
// });

// // ────────────────────────────────────────────────
// // IN-MEMORY STORAGE
// // ────────────────────────────────────────────────
// const chatHistories = new Map();
// const userStages = new Map();
// const userNames = new Map();
// const userProjects = new Map();
// const userMessageCount = new Map();
// const lastVisitSuggestion = new Map();
// const userLanguagePref = new Map();

// // ────────────────────────────────────────────────
// // 🎲 VARIATION HELPER
// // ────────────────────────────────────────────────
// function pick(arr) {
//   return arr[Math.floor(Math.random() * arr.length)];
// }

// function pickByLang(lang, englishArr, hinglishArr) {
//   return pick(lang === 'english' ? englishArr : hinglishArr);
// }

// // ────────────────────────────────────────────────
// // 🙅 NAME-USE THROTTLE (avoid "Name Ji" in every message)
// // ────────────────────────────────────────────────
// // Returns nameWithJi only some of the time (default ~30%), otherwise ''.
// // This keeps replies from feeling scripted/robotic by not naming the
// // customer in every single message.
// function maybeName(nameWithJi, probability = 0.3) {
//   if (!nameWithJi) return '';
//   return Math.random() < probability ? nameWithJi : '';
// }

// // ═══════════════════════════════════════════════════
// // 🌐 LANGUAGE DETECTION
// // ═══════════════════════════════════════════════════
// const HINDI_HINGLISH_MARKERS = /\b(hai|ho|hoon|hu|hun|ka|ki|ke|mein|se|kya|kaise|kab|kaha|kahan|batao|bataye|bataiye|chahiye|karna|kare|karo|kardo|kar|abhi|aaj|kal|bhai|ji|nahi|haan|acha|achha|thik|theek|zaroor|bilkul|paisa|paise|rupaye|dekhna|milna|aana|jana|raha|rahi|rha|rhi|wala|wali|humara|hamara|apna|tumhe|aapko|mujhe|iska|uska|kitna|kitni|kaunsa|kaunsi|konsa|konsi)\b/i;

// const ENGLISH_MARKERS = /\b(the|is|are|can|you|what|when|where|how|will|would|could|please|thanks|thank|need|want|show|price|cost|available|visit|book|schedule|today|tomorrow|morning|evening|interested|looking|property|budget|location|details|information|call|contact)\b/i;

// function detectMessageLanguage(text) {
//   if (!text) return null;

//   if (/[\u0900-\u097F]/.test(text)) return 'hinglish';

//   const hasHindiMarkers = HINDI_HINGLISH_MARKERS.test(text);
//   const hasEnglishMarkers = ENGLISH_MARKERS.test(text);
//   const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

//   if (hasHindiMarkers) return 'hinglish';
//   if (hasEnglishMarkers && wordCount >= 3) return 'english';

//   return null;
// }

// function getUserLanguage(userId, text) {
//   const detected = detectMessageLanguage(text);
//   if (detected) {
//     userLanguagePref.set(userId, detected);
//     return detected;
//   }
//   return userLanguagePref.get(userId) || 'hinglish';
// }

// // ────────────────────────────────────────────────
// // ⏱️ HUMAN-LIKE DELAY
// // ────────────────────────────────────────────────
// function humanDelayMs(text) {
//   const base = 900;
//   const perChar = 18;
//   const calculated = base + Math.min(text.length, 140) * perChar;
//   return Math.max(1200, Math.min(calculated, 3500));
// }

// function wait(ms) {
//   return new Promise(resolve => setTimeout(resolve, ms));
// }

// // ────────────────────────────────────────────────
// // NAME HELPERS
// // ────────────────────────────────────────────────
// function getFirstName(fullName) {
//   if (!fullName) return '';

//   const trimmed = fullName.trim();
//   const skipWords = [
//     'group', 'company', 'ltd', 'limited', 'pvt', 'private',
//     'corp', 'corporation', 'inc', 'llc', 'llp', 'enterprises',
//     'signature', 'signatures', 'realty', 'realtors', 'properties',
//     'infrastructure', 'construction', 'developers', 'builders',
//     'estates', 'estate', 'homes', 'housing', 'buildcon',
//     'infra', 'projects', 'holdings', 'ventures', 'services',
//     'solutions', 'international', 'india', 'associates'
//   ];

//   const words = trimmed.split(/\s+/).filter(w => w.length > 0);
//   let firstName = words[0] || '';

//   if (skipWords.includes(firstName.toLowerCase()) && words.length > 1) {
//     firstName = words[1];
//   }

//   if (firstName && firstName.length > 0) {
//     firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
//   }

//   return firstName;
// }

// function getNameWithJi(fullName) {
//   const firstName = getFirstName(fullName);
//   if (!firstName) return '';
//   return `${firstName} Ji`;
// }

// function fixKolurToKolar(text) {
//   if (!text) return text;
//   return text
//     .replace(/kolur/gi, 'Kolar')
//     .replace(/Kolur/g, 'Kolar')
//     .replace(/KOLUR/g, 'KOLAR');
// }

// // ────────────────────────────────────────────────
// // GET CURRENT DATE (IST)
// // ────────────────────────────────────────────────
// function getCurrentDateInfo() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June',
//                   'July', 'August', 'September', 'October', 'November', 'December'];

//   const currentDay = istDate.getUTCDay();
//   const daysUntilSaturday = (6 - currentDay + 7) % 7 || 7;
//   const daysUntilSunday = (7 - currentDay) % 7 || 7;

//   const saturday = new Date(istDate);
//   saturday.setUTCDate(istDate.getUTCDate() + daysUntilSaturday);

//   const sunday = new Date(istDate);
//   sunday.setUTCDate(istDate.getUTCDate() + daysUntilSunday);

//   const tomorrow = new Date(istDate);
//   tomorrow.setUTCDate(istDate.getUTCDate() + 1);

//   const formatDate = (d) => {
//     return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
//   };

//   const hours = istDate.getUTCHours();
//   const minutes = istDate.getUTCMinutes();
//   const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

//   return {
//     today: formatDate(istDate),
//     time: timeStr,
//     tomorrow: formatDate(tomorrow),
//     upcomingSaturday: formatDate(saturday),
//     upcomingSunday: formatDate(sunday),
//     currentMonth: months[istDate.getUTCMonth()],
//     currentYear: istDate.getUTCFullYear(),
//   };
// }

// // ═══════════════════════════════════════════════════
// // SMART DATE CALCULATOR
// // ═══════════════════════════════════════════════════
// function getSmartVisitDate(dayInput) {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June',
//                   'July', 'August', 'September', 'October', 'November', 'December'];

//   const dayLower = (dayInput || '').toLowerCase().trim();

//   if (/aaj|today/i.test(dayLower)) {
//     return {
//       day: days[istDate.getUTCDay()],
//       dateFormatted: `${days[istDate.getUTCDay()]}, ${istDate.getUTCDate()} ${months[istDate.getUTCMonth()]} ${istDate.getUTCFullYear()}`,
//       shortDate: `${istDate.getUTCDate()}/${istDate.getUTCMonth() + 1}/${istDate.getUTCFullYear()}`
//     };
//   }

//   if (/kal|tomorrow/i.test(dayLower)) {
//     const tomorrow = new Date(istDate);
//     tomorrow.setUTCDate(istDate.getUTCDate() + 1);
//     return {
//       day: days[tomorrow.getUTCDay()],
//       dateFormatted: `${days[tomorrow.getUTCDay()]}, ${tomorrow.getUTCDate()} ${months[tomorrow.getUTCMonth()]} ${tomorrow.getUTCFullYear()}`,
//       shortDate: `${tomorrow.getUTCDate()}/${tomorrow.getUTCMonth() + 1}/${tomorrow.getUTCFullYear()}`
//     };
//   }

//   if (/parso|day after tomorrow/i.test(dayLower)) {
//     const parso = new Date(istDate);
//     parso.setUTCDate(istDate.getUTCDate() + 2);
//     return {
//       day: days[parso.getUTCDay()],
//       dateFormatted: `${days[parso.getUTCDay()]}, ${parso.getUTCDate()} ${months[parso.getUTCMonth()]} ${parso.getUTCFullYear()}`,
//       shortDate: `${parso.getUTCDate()}/${parso.getUTCMonth() + 1}/${parso.getUTCFullYear()}`
//     };
//   }

//   const dayMap = {
//     'sunday': 0, 'ravivar': 0, 'itwar': 0,
//     'monday': 1, 'somvar': 1,
//     'tuesday': 2, 'mangalvar': 2,
//     'wednesday': 3, 'budhvar': 3,
//     'thursday': 4, 'guruvar': 4,
//     'friday': 5, 'shukravar': 5,
//     'saturday': 6, 'shanivar': 6
//   };

//   let targetDay = -1;
//   for (const [name, num] of Object.entries(dayMap)) {
//     if (dayLower.includes(name)) {
//       targetDay = num;
//       break;
//     }
//   }

//   if (targetDay >= 0) {
//     const currentDay = istDate.getUTCDay();
//     const isNextExplicit = /next\s+/i.test(dayLower) || /agla|agli|agle/i.test(dayLower);

//     let daysToAdd;

//     if (currentDay === targetDay) {
//       daysToAdd = 7;
//     } else {
//       daysToAdd = (targetDay - currentDay + 7) % 7;
//       if (isNextExplicit) {
//         daysToAdd += 7;
//       }
//     }

//     const targetDate = new Date(istDate);
//     targetDate.setUTCDate(istDate.getUTCDate() + daysToAdd);

//     return {
//       day: days[targetDate.getUTCDay()],
//       dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
//       shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
//     };
//   }

//   if (/weekend/i.test(dayLower)) {
//     const currentDay = istDate.getUTCDay();
//     let daysToSunday;
//     if (currentDay === 0) {
//       daysToSunday = /next|agla|agli/i.test(dayLower) ? 7 : 0;
//     } else {
//       daysToSunday = 7 - currentDay;
//     }

//     const sunday = new Date(istDate);
//     sunday.setUTCDate(istDate.getUTCDate() + daysToSunday);

//     return {
//       day: 'Sunday',
//       dateFormatted: `Sunday, ${sunday.getUTCDate()} ${months[sunday.getUTCMonth()]} ${sunday.getUTCFullYear()}`,
//       shortDate: `${sunday.getUTCDate()}/${sunday.getUTCMonth() + 1}/${sunday.getUTCFullYear()}`
//     };
//   }

//   const dateNumMatch = dayLower.match(/(\d{1,2})\s*(ko|tarikh|date)/);
//   if (dateNumMatch) {
//     const dateNum = parseInt(dateNumMatch[1]);
//     let targetDate = new Date(istDate);
//     targetDate.setUTCDate(dateNum);

//     if (targetDate < istDate) {
//       targetDate.setUTCMonth(targetDate.getUTCMonth() + 1);
//     }

//     return {
//       day: days[targetDate.getUTCDay()],
//       dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
//       shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
//     };
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // CURRENT IST HOUR/MINUTE
// // ═══════════════════════════════════════════════════
// function getCurrentISTClock() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);
//   const hour = istDate.getUTCHours();
//   const minute = istDate.getUTCMinutes();
//   const displayHour = hour % 12 || 12;
//   const ampm = hour >= 12 ? 'PM' : 'AM';
//   const timeStr = `${displayHour}:${minute.toString().padStart(2, '0')} ${ampm}`;
//   return { hour, minute, timeStr };
// }

// function buildTimeAskMessage(nameStr, dayInfo, lang = 'hinglish') {
//   const isToday = dayInfo && (dayInfo.day === 'Today' || /^aaj$/i.test(dayInfo.day || ''));

//   if (isToday) {
//     const { hour, timeStr } = getCurrentISTClock();

//     if (hour < 12) {
//       const hinglishVariants = [
//         `Perfect ${nameStr}! Abhi ${timeStr} ho rahe hain — aaj kis time tak pahunch payenge, morning mein ya dopahar/shaam ko?`,
//         `${nameStr}, abhi time ${timeStr} hai. Aaj aap kab tak free honge — subah ya shaam?`,
//       ];
//       const englishVariants = [
//         `Perfect ${nameStr}! It's ${timeStr} right now — what time works today, morning or afternoon/evening?`,
//         `${nameStr}, it's ${timeStr} currently. When are you free today — morning or evening?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     } else if (hour < 18) {
//       const hinglishVariants = [
//         `${nameStr}, abhi ${timeStr} ho rahe hain — aaj shaam tak aa sakte hain, ya turant nikal sakte hain?`,
//         `Achha ${nameStr}! Time abhi ${timeStr} hai, batao kitne baje tak pahunch payenge — agle 1-2 ghante mein ya shaam ko?`,
//       ];
//       const englishVariants = [
//         `${nameStr}, it's ${timeStr} right now — can you make it by this evening, or would you head out shortly?`,
//         `It's ${timeStr} at the moment ${nameStr} — what works better, in the next hour or two, or this evening?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     } else {
//       const hinglishVariants = [
//         `${nameStr}, abhi ${timeStr} ho chuke hain — itni raat ko site visit thoda mushkil hoga. Kal subah ya shaam kaisa rahega?`,
//         `${nameStr}, time abhi ${timeStr} hai, aaj thoda late ho jayega. Kal ka plan bana le?`,
//       ];
//       const englishVariants = [
//         `${nameStr}, it's ${timeStr} already — a bit late for a visit today. How about tomorrow morning or evening?`,
//         `It's ${timeStr} now ${nameStr}, today's a bit tight. Should we plan it for tomorrow instead?`,
//       ];
//       return pickByLang(lang, englishVariants, hinglishVariants);
//     }
//   }

//   const dayLabel = dayInfo?.day || 'us din';
//   const hinglishVariants = [
//     `Perfect ${nameStr}! ${dayLabel} ka time kya rahega - morning ya evening?`,
//     `${nameStr}, ${dayLabel} theek hai. Time batao - subah ya shaam?`,
//     `Bilkul ${nameStr}, ${dayLabel} book kar lete hain. Kis time aana convenient rahega?`,
//   ];
//   const englishVariants = [
//     `Perfect ${nameStr}! What time works on ${dayLabel} - morning or evening?`,
//     `${nameStr}, ${dayLabel} works. What time would you prefer - morning or evening?`,
//     `Sure ${nameStr}, let's lock in ${dayLabel}. What time suits you best?`,
//   ];
//   return pickByLang(lang, englishVariants, hinglishVariants);
// }

// // ═══════════════════════════════════════════════════
// // GET BOOKING TIMESTAMP
// // ═══════════════════════════════════════════════════
// function getBookingTimestamp() {
//   const now = new Date();
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(now.getTime() + istOffset);

//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
//                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

//   const day = istDate.getUTCDate();
//   const month = months[istDate.getUTCMonth()];
//   const year = istDate.getUTCFullYear();
//   let hours = istDate.getUTCHours();
//   const minutes = istDate.getUTCMinutes().toString().padStart(2, '0');
//   const ampm = hours >= 12 ? 'PM' : 'AM';
//   hours = hours % 12 || 12;

//   return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
// }

// // ────────────────────────────────────────────────
// // DETECTION FUNCTIONS
// // ────────────────────────────────────────────────
// function detectProjectFromMessage(text) {
//   const msg = text.toLowerCase();
//   for (const [key, project] of Object.entries(PROJECT_LOCATIONS)) {
//     for (const keyword of project.keywords) {
//       if (msg.includes(keyword)) return project;
//     }
//   }
//   return null;
// }

// function detectPropertyTypeFromMessage(text) {
//   const msg = text.toLowerCase();
//   if (/plot/i.test(msg)) return 'plot';
//   if (/flat|apartment|bhk/i.test(msg)) return 'flat';
//   if (/duplex/i.test(msg)) return 'duplex';
//   if (/villa/i.test(msg)) return 'villa';
//   return null;
// }

// function detectUserInterest(text) {
//   const msg = text.toLowerCase();

//   if (/4\s*bhk|4bhk/i.test(msg)) return '4 BHK';
//   if (/3\s*bhk|3bhk/i.test(msg)) return '3 BHK';
//   if (/2\s*bhk|2bhk/i.test(msg)) return '2 BHK';
//   if (/1\s*bhk|1bhk/i.test(msg)) return '1 BHK';

//   if (/duplex/i.test(msg)) return 'Duplex';
//   if (/villa/i.test(msg)) return 'Villa';
//   if (/plot/i.test(msg)) return 'Plot';
//   if (/flat|apartment/i.test(msg)) return 'Flat';

//   return null;
// }

// function extractBudget(text) {
//   const msg = text.toLowerCase();

//   const croreMatch = msg.match(/(\d+\.?\d*)\s*(crore|cr|karod)/i);
//   if (croreMatch) return `₹${croreMatch[1]} Crore`;

//   const lakhMatch = msg.match(/(\d+\.?\d*)\s*(lakh|lac|lacs|lakhs)\b/i);
//   if (lakhMatch) return `₹${lakhMatch[1]} Lakhs`;

//   const shortMatch = msg.match(/(\d+\.?\d*)\s*(l|cr)\b/i);
//   if (shortMatch) {
//     if (shortMatch[2].toLowerCase() === 'l') return `₹${shortMatch[1]} Lakhs`;
//     if (shortMatch[2].toLowerCase() === 'cr') return `₹${shortMatch[1]} Crore`;
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // EXTRACT REQUESTED SIZE (sqft)
// // ═══════════════════════════════════════════════════
// function extractSqft(text) {
//   const msg = text.toLowerCase();
//   const match = msg.match(/(\d{3,5})\s*(sqft|sq\.?\s*ft|square\s*feet|sq\s*feet)/i);
//   if (match) return parseInt(match[1], 10);

//   const nearMatch = msg.match(/(?:around|approx|approximately|about|need|chahiye|karib|takriban)\s*(\d{3,5})\s*(?:sqft|sq\.?\s*ft|sq\s*feet)?/i);
//   if (nearMatch) return parseInt(nearMatch[1], 10);

//   return null;
// }

// function getUnitSqft(unit) {
//   if (!unit) return null;
//   const candidates = [
//     unit.sqft, unit.sqFt, unit.size, unit.Size, unit['Sqft'], unit['Size (sqft)'],
//     unit.area, unit.Area, unit['Area (sqft)']
//   ];
//   for (const val of candidates) {
//     if (val === undefined || val === null) continue;
//     const num = typeof val === 'number' ? val : parseInt(String(val).replace(/[^\d]/g, ''), 10);
//     if (!isNaN(num) && num > 0) return num;
//   }
//   return null;
// }

// function getUnitProjectName(unit) {
//   if (!unit) return null;
//   return unit.project || unit.Project || unit.projectName || unit['Project Name'] || null;
// }

// async function findMatchingUnitsAcrossProjects(targetSqft, currentUnits, currentProjectName) {
//   const TOLERANCE = 0.12;

//   const currentHasMatch = (currentUnits || []).some(u => {
//     const sqft = getUnitSqft(u);
//     return sqft && Math.abs(sqft - targetSqft) <= targetSqft * TOLERANCE;
//   });

//   if (currentHasMatch) return { hasMatchInCurrent: true, alternatives: [] };

//   try {
//     const allUnits = await getAllInventoryData();
//     if (!Array.isArray(allUnits) || allUnits.length === 0) {
//       return { hasMatchInCurrent: false, alternatives: [] };
//     }

//     const scored = allUnits
//       .map(u => ({ unit: u, sqft: getUnitSqft(u), project: getUnitProjectName(u) }))
//       .filter(x => x.sqft && (!currentProjectName || (x.project || '').toLowerCase() !== currentProjectName.toLowerCase()))
//       .map(x => ({ ...x, diff: Math.abs(x.sqft - targetSqft) }))
//       .sort((a, b) => a.diff - b.diff)
//       .slice(0, 5)
//       .map(x => x.unit);

//     return { hasMatchInCurrent: false, alternatives: scored };
//   } catch (err) {
//     console.error('❌ findMatchingUnitsAcrossProjects error:', err.message);
//     return { hasMatchInCurrent: false, alternatives: [] };
//   }
// }

// // ═══════════════════════════════════════════════════
// // EXTRACT VISIT DETAILS FROM BOT REPLY
// // ═══════════════════════════════════════════════════
// function extractVisitFromBotReply(botText) {
//   const details = {
//     day: null,
//     date: null,
//     fullDate: null,
//     time: null,
//     project: null,
//     isConfirmation: false,
//     bookingTime: null
//   };

//   const confirmationPatterns = [
//     /site visit\s*(confirm|book|fix|schedule|ho gayi|ho gaya)/i,
//     /aapki site visit/i,
//     /visit\s*(confirm|ho gayi|ho gaya|fix|schedule)/i,
//     /site visit.*confirm/i,
//     /confirm.*site visit/i,
//     /milte hain.*site pe/i,
//     /site pe milte hain/i,
//     /bahut achha.*site visit/i,
//     /perfect.*site visit/i,
//     /site visit fix ho/i,
//     /visit fix ho/i,
//     /humne aapka number/i,
//     /aapka number bdm/i,
//     /your site visit is confirmed/i,
//     /visit is confirmed/i,
//     /visit is locked in/i,
//     /we'll share your number/i
//   ];

//   const isConfirming = confirmationPatterns.some(pattern => pattern.test(botText));

//   if (!isConfirming) return details;

//   details.isConfirmation = true;
//   details.bookingTime = getBookingTimestamp();

//   const dayPatterns = [
//     { pattern: /sunday|ravivar|itwar/i, day: 'Sunday' },
//     { pattern: /saturday|shanivar/i, day: 'Saturday' },
//     { pattern: /monday|somvar/i, day: 'Monday' },
//     { pattern: /tuesday|mangalvar/i, day: 'Tuesday' },
//     { pattern: /wednesday|budhvar/i, day: 'Wednesday' },
//     { pattern: /thursday|guruvar/i, day: 'Thursday' },
//     { pattern: /friday|shukravar/i, day: 'Friday' }
//   ];

//   for (const { pattern, day } of dayPatterns) {
//     if (pattern.test(botText)) {
//       details.day = day;
//       break;
//     }
//   }

//   if (!details.day && /kal|tomorrow/i.test(botText)) {
//     const smartDate = getSmartVisitDate('tomorrow');
//     if (smartDate) {
//       details.day = smartDate.day;
//       details.date = smartDate.dateFormatted;
//       details.fullDate = smartDate.dateFormatted;
//     }
//   }

//   if (details.day && !details.fullDate) {
//     const smartDate = getSmartVisitDate(details.day);
//     if (smartDate) {
//       details.date = smartDate.dateFormatted;
//       details.fullDate = smartDate.dateFormatted;
//     }
//   }

//   const dateMatch1 = botText.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?/i);
//   const dateMatch2 = botText.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)/i);

//   if (dateMatch1 && !details.fullDate) {
//     details.date = `${dateMatch1[2]} ${dateMatch1[1]}`;
//     details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
//   } else if (dateMatch2 && !details.fullDate) {
//     details.date = `${dateMatch2[1]} ${dateMatch2[2]}`;
//     details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
//   }

//   const timePatterns = [
//     /(\d{1,2}):(\d{2})\s*(am|pm|AM|PM)/i,
//     /(\d{1,2})\s*(am|pm|AM|PM)/i,
//     /(\d{1,2})\s*baje/i,
//     /(\d{1,2})\s*bje/i,
//   ];

//   for (const pattern of timePatterns) {
//     const match = botText.match(pattern);
//     if (match) {
//       details.time = match[0].trim().toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
//       break;
//     }
//   }

//   if (!details.time) {
//     const hindiTimeMatch = botText.match(/(\d{1,2})\s*(sham|dopahar|subah|morning|evening|afternoon)/i);
//     if (hindiTimeMatch) {
//       const hour = parseInt(hindiTimeMatch[1]);
//       if (/sham|evening/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} PM`;
//       } else if (/subah|morning/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} AM`;
//       } else if (/dopahar|afternoon/i.test(hindiTimeMatch[2])) {
//         details.time = `${hour} PM`;
//       }
//     }
//   }

//   if (/signature heritage/i.test(botText)) details.project = 'Signature Heritage';
//   else if (/ultimate heights/i.test(botText)) details.project = 'Ultimate Heights';
//   else if (/signature paradise/i.test(botText)) details.project = 'Signature Paradise';
//   else if (/ultimate english villas/i.test(botText)) details.project = 'Ultimate English Villas';
//   else if (/my city/i.test(botText)) details.project = 'My City';

//   console.log(`🔍 Extracted: day=${details.day}, fullDate=${details.fullDate}, time=${details.time}, project=${details.project}, bookedAt=${details.bookingTime}`);

//   return details;
// }

// // ────────────────────────────────────────────────
// // WELCOME MESSAGES
// // ────────────────────────────────────────────────
// function getWelcomeMessage(hasValidName, name, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   if (lang === 'english') {
//     if (hasValidName && firstName) {
//       return `Hi ${nameWithJi}! 🙏
// Welcome to *Signature Group*, Bhopal.

// Here's what we currently have available:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// What would you like to explore?`;
//     } else {
//       return `Hi! 🙏
// Welcome to *Signature Group*, Bhopal.

// Here's what we currently have available:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// What would you like to explore? And may I know your name please? 😊`;
//     }
//   }

//   if (hasValidName && firstName) {
//     return `Namaste ${nameWithJi}! 🙏
// Welcome to *Signature Group*, Bhopal.

// Humare paas yeh options available hain:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// Aap kya dekhna chahenge?`;
//   } else {
//     return `Namaste! 🙏
// Welcome to *Signature Group*, Bhopal.

// Humare paas yeh options available hain:

// 🏢 *Flats* - 2/3/4 BHK
// 🏘️ *Duplex* - 3 BHK
// 🌳 *Plots* - Residential


// Aap kya dekhna chahenge? Aur aapka naam bhi bata dijiye please 😊`;
//   }
// }

// function getPropertyWelcome(propertyType, firstName, lang = 'hinglish') {
//   const nameWithJi = firstName ? `${firstName} Ji` : '';

//   if (lang === 'english') {
//     const namePrefixEn = firstName ? `Hi ${nameWithJi}! 🙏` : `Hi! 🙏`;
//     if (propertyType === 'flat') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// For flats, we have 2 projects:

// 🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
// 🏠 *Ultimate English Villas* (Borda) - 2 BHK

// Which one would you like to see?`;
//     }
//     else if (propertyType === 'plot') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// For plots, we have 2 projects:

// 🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
// 📍 *My City* (Kalapani) - 800 sqft

// Which area would you prefer?`;
//     }
//     else if (propertyType === 'duplex') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// *Signature Heritage* (Mahawadia, Kolar Road) has 3 BHK duplexes available 🏘️
// Sizes: 991-1093 sqft.

// Any specific requirement?`;
//     }
//     else if (propertyType === 'villa') {
//       return `${namePrefixEn}
// Welcome to *Signature Group*, Bhopal.

// *Ultimate English Villas* (Borda) has 2 BHK options 🏠

// Anything else you'd like to know?`;
//     }
//     return null;
//   }

//   const namePrefix = firstName ? `Namaste ${nameWithJi}! 🙏` : `Namaste! 🙏`;

//   if (propertyType === 'flat') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// Flats ke liye humare paas 2 projects hain:

// 🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
// 🏠 *Ultimate English Villas* (Borda) - 2 BHK

// Kaunsa dekhna chahenge?`;
//   }
//   else if (propertyType === 'plot') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// Plots ke liye humare paas 2 projects hain:

// 🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
// 📍 *My City* (Kalapani) - 800 sqft

// Kaunsa area prefer karenge?`;
//   }
//   else if (propertyType === 'duplex') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// *Signature Heritage* (Mahawadia, Kolar Road) mein 3 BHK duplex available hain 🏘️
// Sizes: 991-1093 sqft.

// Kya specific requirement hai?`;
//   }
//   else if (propertyType === 'villa') {
//     return `${namePrefix}
// Welcome to *Signature Group*, Bhopal.

// *Ultimate English Villas* (Borda) mein 2 BHK options hain 🏠

// Aur kya jaanna chahenge?`;
//   }
//   return null;
// }

// // ═══════════════════════════════════════════════════
// // 💰 PRICE REPLY - WITH NEGOTIABLE MENTION
// // ═══════════════════════════════════════════════════
// function getPriceReply(text, name, hasValidName, userId, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   // Throttle name usage so it doesn't appear in every price reply
//   const nameWithJi = maybeName(firstName ? `${firstName} Ji` : '');

//   const project = detectProjectFromMessage(text) || userProjects.get(userId);
//   const pricing = project ? PROJECT_PRICING[project.name.toLowerCase()] : null;

//   if (userId) lastVisitSuggestion.set(userId + '_bdmOfferPending', true);

//   if (pricing) {
//     if (lang === 'english') {
//       const englishVariants = [
//         `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} pricing:\n${pricing.range}\n\nAll prices are *fully negotiable* 💯 For any queries on this, should I share your number with our BDM?`,
//         `Here's the ${project.name} pricing${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nPrices are *negotiable*. Want me to share your number with our BDM for any queries?`,
//         `${project.name} rates${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\nThese are *starting rates and negotiable*. Should I connect you with our BDM for any further questions?`,
//       ];
//       return pick(englishVariants);
//     }
//     const variants = [
//       `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} ka pricing:\n${pricing.range}\n\nSaari prices *fully negotiable* hain 💯 Isse related koi bhi query ho to BDM ko number share kar du?`,
//       `${project.name} ka rate${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nYeh prices *negotiable* hain - koi bhi query ho to BDM se baat karwa du?`,
//       `${project.name} rates yeh hain${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\n*Fully negotiable* hain - is project se juda koi bhi sawal ho to BDM ko number de du?`,
//     ];
//     return pick(variants);
//   }

//   if (lang === 'english') {
//     const genericEnglishVariants = [
//       `${nameWithJi ? nameWithJi + ', ' : ''}all our prices are negotiable 💯 For any specific queries, should I share your number with our BDM?`,
//       `${nameWithJi ? nameWithJi + ', ' : ''}pricing depends on the project - all rates are *fully negotiable*. Should I connect you with our BDM for your queries?`,
//     ];
//     return pick(genericEnglishVariants);
//   }

//   const genericVariants = [
//     `${nameWithJi ? nameWithJi + ', ' : ''}humari saari prices *negotiable* hain 💯 Koi bhi query ho to BDM ko number share kar du?`,
//     `${nameWithJi ? nameWithJi + ', ' : ''}pricing project ke hisaab se hoti hai - saari rates *fully negotiable* hain. Aapke sawalon ke liye BDM se connect karwa du?`,
//   ];
//   return pick(genericVariants);
// }

// // ═══════════════════════════════════════════════════
// // BDM CONSENT DETECTION
// // ═══════════════════════════════════════════════════
// function isAffirmativeReply(text) {
//   const msg = text.toLowerCase().trim();
//   const affirmativePatterns = /\b(ha|haan|haanji|ji\s*haan|yes|yeah|yep|yup|sure|ok|okay|okk|okie|thik\s*hai|theek\s*hai|thik|theek|sahi\s*hai|sahi|bilkul|zaroor|zarur|de\s*do|dedo|share\s*kar\s*do|share\s*kardo|kar\s*do|kardo|kar\s*dijiye|kardijiye|go\s*ahead|please\s*do|sound(s)?\s*good|fine|alright|acha|achha|kar\s*den|karwa\s*do|karwado|number\s*share)\b/i;
//   return affirmativePatterns.test(msg);
// }

// async function saveBDMConnectApproved(phoneNumber, name, project, interest) {
//   try {
//     console.log('🔥 Customer approved BDM connect — saving hot lead status...');

//     const bookingTime = getBookingTimestamp();
//     const updates = {
//       status: '🔥 Hot Lead - Approved BDM Call'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;
//     updates.notes = `Customer approved BDM number-share on: ${bookingTime}`;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ BDM-approved hot lead saved to sheet');
//     return true;
//   } catch (err) {
//     console.error('❌ Save BDM connect approved error:', err.message);
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // SITE VISIT DETECTIONS
// // ────────────────────────────────────────────────
// function isSiteVisitConfirmation(text, userId = null) {
//   const msg = text.toLowerCase().trim();

//   const hasVisitWord = /\b(visit|dekhne|dekhna|dekhenge|dekhunga|dekhungi|milne|aana|aunga|aungi|aayenge|aa raha|aa rahi|site pe|site par|come|coming|will come)\b/i.test(msg);
//   const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
//   const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso)\b/i.test(msg);
//   const hasDateNumber = /\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i.test(msg);
//   const hasStrongConfirm = /\b(confirm|confirmed|book kar do|book karo|book kar diya|pakka|final|done|fix|fixed|ho gaya|kar do|kardo|kardo na|kar dijiye|kar dena)\b/i.test(msg);

//   if (hasVisitWord && hasTime && hasDay) return true;
//   if (hasVisitWord && hasStrongConfirm && (hasTime || hasDay)) return true;
//   if ((hasDateNumber || hasDay) && hasStrongConfirm && hasVisitWord) return true;
//   if ((hasDateNumber || hasDay) && hasTime) return true;

//   return false;
// }

// function isVisitRequestOnly(text, userId = null) {
//   const msg = text.toLowerCase().trim();

//   const wasVisitPrompted = userId ? lastVisitSuggestion.get(userId + '_prompted') : false;

//   const hasDirectVisitIntent = /\b(site visit karwa|visit karwa|visit karna hai|site dekhna hai|site dikhao|visit chahiye|site visit chahiye|milna chahta|milna hai|dekhna hai|visit kar sakte|visit kar sakti|visit kab|site visit book|book site visit|site visit lagwa|visit lagwa|visit book kar|site book kar|visit ka time|visit ka slot|site visit fix|visit fix)\b/i.test(msg);

//   const hasShortConfirm = /^(ha|haan|yes|ok|okay|okk|okey|okie|de do|dedo|karwa do|karwado|bhej do|bhejdo|kar do|kardo|kar dijiye|thik hai|theek hai|sahi hai|acha|achha|hmm|hm|ji|ji haan|bilkul|zaroor|sure|kar dena|book kar do|bookdo|book|do|dena|dijiye|kar dijiye|kardijiye|karwa dijiye|karwadijiye|bhej dijiye|bhejdijiye|pakka|fix|final|done|confirm)$/i.test(msg);

//   const hasSimpleYes = /^(haan|ha|yes|yeah|yep|thik|theek|sahi|sure|acha|achha|ok|okay|hmm|ji)$/i.test(msg);

//   const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
//   const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso|weekend|weekday)\b/i.test(msg);
//   const hasDateNum = /\b(\d{1,2})\s*(ko|tarikh|date)\b/i.test(msg);

//   if (hasDirectVisitIntent && !hasTime && !hasDay && !hasDateNum) return true;
//   if (wasVisitPrompted && hasShortConfirm && !hasTime && !hasDay && !hasDateNum) return true;
//   if (wasVisitPrompted && hasSimpleYes && msg.length < 15) return true;

//   return false;
// }

// function isUserExploring(text) {
//   const msg = text.toLowerCase();
//   const exploringPhrases = [
//     /abhi.*explor/i, /or bhi.*dekh/i, /aur bhi.*dekh/i,
//     /think karke/i, /soch ke bataung/i, /baad me bataung/i,
//     /decide karke/i, /decide nahi kiya/i,
//     /still looking/i, /just checking/i, /just asking/i,
//     /pehle sochunga/i, /pehle dekh lu/i,
//   ];
//   return exploringPhrases.some(pattern => pattern.test(msg));
// }

// function extractTime(text) {
//   const msg = text.toLowerCase();
//   const patterns = [
//     /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
//     /(\d{1,2})\s*(am|pm)/i,
//     /(\d{1,2})\s*(baje|bje)/i,
//   ];
//   for (const pattern of patterns) {
//     const match = msg.match(pattern);
//     if (match) {
//       return match[0].toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
//     }
//   }
//   return null;
// }

// function extractDay(text) {
//   const msg = text.toLowerCase();
//   const dateInfo = getCurrentDateInfo();

//   if (/sunday|ravivar|itwar/i.test(msg)) return { day: 'Sunday', date: dateInfo.upcomingSunday };
//   if (/saturday|shanivar/i.test(msg)) return { day: 'Saturday', date: dateInfo.upcomingSaturday };
//   if (/kal|tomorrow/i.test(msg)) return { day: 'Tomorrow', date: dateInfo.tomorrow };
//   if (/aaj|today/i.test(msg)) return { day: 'Today', date: dateInfo.today };

//   const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
//   for (const day of days) {
//     if (msg.includes(day)) {
//       return { day: day.charAt(0).toUpperCase() + day.slice(1), date: null };
//     }
//   }

//   const dateNumMatch = msg.match(/\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i);
//   if (dateNumMatch) {
//     const dateNum = dateNumMatch[1];
//     return {
//       day: `${dateNum} ${dateInfo.currentMonth}`,
//       date: `${dateNum} ${dateInfo.currentMonth} ${dateInfo.currentYear}`
//     };
//   }

//   return null;
// }

// // ═══════════════════════════════════════════════════
// // SITE VISIT CONFIRMATION
// // ═══════════════════════════════════════════════════
// function buildSiteVisitConfirmation(name, hasValidName, project, time, dayInfo, lang = 'hinglish') {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = firstName ? `${firstName} Ji` : (lang === 'english' ? 'there' : 'Aap');
//   const projectInfo = project || { name: 'humari site', area: 'Bhopal', link: null };

//   const introVariantsEn = [
//     `Perfect ${nameWithJi}! 🎉 Your site visit is confirmed.`,
//     `Great news ${nameWithJi}! Your visit is locked in 🙌`,
//     `All set ${nameWithJi}! Visit booked, sending details below 👇`,
//   ];
//   const introVariants = [
//     `Perfect ${nameWithJi}! 🎉 Aapki site visit confirm ho gayi.`,
//     `Bahut achha ${nameWithJi}! Site visit fix ho gaya 🙌`,
//     `Great ${nameWithJi}! Visit book ho gaya, details bhej raha hu 👇`,
//   ];
//   const introMessage = pickByLang(lang, introVariantsEn, introVariants);

//   let detailsMessage = '';
//   const dateLabel = lang === 'english' ? 'Date' : 'Date';
//   const timeLabel = lang === 'english' ? 'Time' : 'Time';
//   const projectLabel = lang === 'english' ? 'Project' : 'Project';

//   if (dayInfo) {
//     const smartDate = getSmartVisitDate(dayInfo.day || dayInfo);
//     if (smartDate) {
//       detailsMessage += `📅 ${dateLabel}: ${smartDate.dateFormatted}\n`;
//     } else {
//       detailsMessage += `📅 ${dateLabel}: ${dayInfo.date || dayInfo.day}\n`;
//     }
//   }
//   if (time) detailsMessage += `⏰ ${timeLabel}: ${time}\n`;
//   detailsMessage += `📍 ${projectLabel}: ${projectInfo.name}, ${projectInfo.area}\n`;

//   if (projectInfo.link) {
//     detailsMessage += `\nLocation: ${projectInfo.link}\n`;
//   }

//   const closingVariantsEn = [
//     `\nPlease give us a call before you head out. See you there! 😊`,
//     `\nJust let us know before you arrive, we'll be ready. See you! 😊`,
//     `\nA quick missed call before you reach would help. See you! 🙌`,
//   ];
//   const closingVariants = [
//     `\nAane se pehle ek call kar dijiyega. Milte hain! 😊`,
//     `\nPahunchne se pehle thoda batayega, hum ready rahenge. See you! 😊`,
//     `\nBas pahunchne se pehle ek missed call de dena. Milte hain! 🙌`,
//   ];
//   detailsMessage += pickByLang(lang, closingVariantsEn, closingVariants);

//   return [fixKolurToKolar(introMessage), fixKolurToKolar(detailsMessage)];
// }

// async function getUserInterestFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber, direction: 'inbound' })
//       .sort({ timestamp: -1 })
//       .limit(20)
//       .lean();

//     for (const msg of messages) {
//       const interest = detectUserInterest(msg.content);
//       if (interest) return interest;
//     }
//     return null;
//   } catch (err) {
//     return null;
//   }
// }

// async function extractVisitDetailsFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(20)
//       .lean();

//     let foundTime = null;
//     let foundDay = null;

//     for (const msg of messages) {
//       const content = msg.content;

//       if (!foundTime) {
//         const time = extractTime(content);
//         if (time) foundTime = time;
//       }
//       if (!foundDay) {
//         const day = extractDay(content);
//         if (day) foundDay = day;
//       }
//       if (foundTime && foundDay) break;
//     }

//     return { time: foundTime, dayInfo: foundDay };
//   } catch (err) {
//     return { time: null, dayInfo: null };
//   }
// }

// // ═══════════════════════════════════════════════════
// // SAVE SITE VISIT LEAD
// // ═══════════════════════════════════════════════════
// async function saveLeadToSheet(phoneNumber, name, project, time, dayInfo, interest) {
//   try {
//     let visitDate = '';

//     if (dayInfo) {
//       if (dayInfo.date && typeof dayInfo.date === 'string' && dayInfo.date.includes(',')) {
//         visitDate = dayInfo.date;
//       } else if (dayInfo.day) {
//         const smartDate = getSmartVisitDate(dayInfo.day);
//         if (smartDate) {
//           visitDate = smartDate.dateFormatted;
//         } else {
//           visitDate = dayInfo.day;
//         }
//       }
//     }

//     const visitTime = time || '';
//     const bookingTime = getBookingTimestamp();

//     console.log('📊 Saving site visit to sheet...');
//     console.log(`   Name: ${name} | Visit Date: ${visitDate} | Visit Time: ${visitTime} | Project: ${project?.name} | Interest: ${interest} | Booked: ${bookingTime}`);

//     const updates = {
//       status: '✅ Site Visit Scheduled'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;
//     if (visitDate) updates.visitDate = visitDate;
//     if (visitTime) updates.visitTime = visitTime;
//     if (bookingTime) updates.notes = `Booked on: ${bookingTime}`;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ Sheet updated successfully');
//     return true;
//   } catch (err) {
//     console.error('❌ Save Lead Error:', err.message);
//     return false;
//   }
// }

// async function saveVisitIntent(phoneNumber, name, project, interest) {
//   try {
//     console.log('📊 Saving visit intent (initial)...');

//     const updates = {
//       status: '🟢 Visit Interested'
//     };

//     if (name && name !== 'Friend') updates.name = name;
//     if (interest) updates.interest = interest;
//     if (project?.name) updates.project = project.name;

//     await updateLead(phoneNumber, updates);
//     console.log('✅ Visit intent saved');
//     return true;
//   } catch (err) {
//     console.error('❌ Save visit intent error:', err.message);
//     return false;
//   }
// }

// function handleLocationRequest(text, name, hasValidName, userId, lang = 'hinglish') {
//   const msg = text.toLowerCase();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJi = maybeName(firstName ? `${firstName} Ji` : '') || (lang === 'english' ? 'there' : 'bhai');

//   const isOfficeQuery = /office|head office|main office|company address/i.test(msg);

//   if (isOfficeQuery) {
//     if (lang === 'english') {
//       return `${nameWithJi}, here's our office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
//     }
//     return `${nameWithJi}, hamara office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
//   }

//   const projectInMessage = detectProjectFromMessage(text);

//   if (projectInMessage) {
//     userProjects.set(userId, projectInMessage);
//     let reply;
//     if (lang === 'english') {
//       reply = `${nameWithJi}, here's ${projectInMessage.name}'s location 📍\n`;
//     } else {
//       reply = `${nameWithJi}, ${projectInMessage.name} ka location 📍\n`;
//     }
//     if (projectInMessage.link) reply += `${projectInMessage.link}\n`;
//     reply += `${projectInMessage.area}`;
//     return fixKolurToKolar(reply);
//   }

//   if (/location|kahan|address|map|bhejo/i.test(msg)) {
//     const savedProject = userProjects.get(userId);
//     if (savedProject) {
//       let reply;
//       if (lang === 'english') {
//         reply = `${nameWithJi}, here's ${savedProject.name}'s location 📍\n`;
//       } else {
//         reply = `${nameWithJi}, ${savedProject.name} ka location 📍\n`;
//       }
//       if (savedProject.link) reply += `${savedProject.link}\n`;
//       reply += `${savedProject.area}`;
//       return fixKolurToKolar(reply);
//     }

//     if (lang === 'english') {
//       return `${nameWithJi}, which project? Ultimate Heights, Signature Heritage, Paradise, or My City?`;
//     }
//     return `${nameWithJi}, kaunsa project? Ultimate Heights, Signature Heritage, Paradise ya My City?`;
//   }

//   return null;
// }

// function isValidName(name) {
//   if (!name) return false;
//   const trimmed = name.trim();
//   if (!trimmed || trimmed === 'Friend' || trimmed === 'friend') return false;
//   if (trimmed.length < 2) return false;
//   const emojiRegex = /^[\p{Emoji}\p{Symbol}\p{Punctuation}\s]+$/u;
//   if (emojiRegex.test(trimmed)) return false;
//   if (!/[a-zA-Z\u0900-\u097F]/.test(trimmed)) return false;
//   return true;
// }

// function extractNameFromMessage(text) {
//   const patterns = [
//     /(?:my name is|i am|i'm|myself)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/i,
//     /(?:mera naam|main hoon|main)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s+(?:hoon|hai)?/i,
//     /^([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s*(?:hoon|hai|here)?$/i,
//   ];

//   for (const pattern of patterns) {
//     const match = text.match(pattern);
//     if (match && match[1]) {
//       const name = match[1].trim();
//       const commonWords = ['hi', 'hello', 'hey', 'ok', 'yes', 'no', 'good', 'nice', 'thanks', 'sir', 'madam'];
//       if (!commonWords.includes(name.toLowerCase()) && name.length >= 3) {
//         return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
//       }
//     }
//   }
//   return null;
// }

// function isResponseComplete(text) {
//   if (!text || text.trim().length < 10) return false;
//   const trimmed = text.trim();
//   if (/,\s*$/.test(trimmed)) return false;
//   return true;
// }

// function getCachedReply(text, name, hasValidName, lang = 'hinglish') {
//   const cleaned = text.toLowerCase().trim().replace(/[!?.,]/g, '');
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJiRaw = maybeName(firstName ? `${firstName} Ji` : '');
//   const nameWithJi = nameWithJiRaw ? ` ${nameWithJiRaw}` : '';

//   const thanksVariants = lang === 'english'
//     ? [`You're welcome${nameWithJi}! 😊 Anything else I can help with?`, `No worries${nameWithJi}! Anything else you'd like to ask?`, `Anytime${nameWithJi} 🙂`]
//     : [`Welcome${nameWithJi}! 😊 Aur kuch help chahiye?`, `Koi baat nahi${nameWithJi}! Kuch aur puchna hai?`, `Mention not${nameWithJi} 🙂`];

//   const byeVariants = lang === 'english'
//     ? [`Bye${nameWithJi}! 👋 Feel free to reach out anytime!`, `Take care${nameWithJi}! Contact us anytime 😊`]
//     : [`Bye${nameWithJi}! 👋 Kabhi bhi contact karna!`, `Bye${nameWithJi}! Anytime contact karein 😊`];

//   const map = {
//     "thanks": pick(thanksVariants),
//     "thank you": pick(thanksVariants),
//     "thnx": pick(thanksVariants),
//     "ty": pick(thanksVariants),
//     "bye": pick(byeVariants),
//     "goodbye": pick(byeVariants),
//   };

//   return map[cleaned] || null;
// }

// function handleDateQuestion(text, name, hasValidName, lang = 'hinglish') {
//   const msg = text.toLowerCase().trim();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameWithJiRaw = maybeName(firstName ? `${firstName} Ji` : '');
//   const nameWithJi = nameWithJiRaw ? `${nameWithJiRaw}, ` : '';
//   const dateInfo = getCurrentDateInfo();

//   if (msg === 'date' || msg === 'today' ||
//       /^(aaj|ab)\s+(ki\s+)?(date|din|day)/i.test(msg)) {
//     if (lang === 'english') return `${nameWithJi}today is ${dateInfo.today} 📅`;
//     return `${nameWithJi}aaj ${dateInfo.today} hai 📅`;
//   }

//   if (/^kal\s+(ki\s+)?(date|din)?$/i.test(msg) || (lang === 'english' && msg === 'tomorrow')) {
//     if (lang === 'english') return `${nameWithJi}tomorrow is ${dateInfo.tomorrow} 📅`;
//     return `${nameWithJi}kal ${dateInfo.tomorrow} hai 📅`;
//   }

//   return null;
// }

// function isPureGreeting(text) {
//   const trimmed = text.trim().toLowerCase();
//   const greetings = ['hi', 'hii', 'hiii', 'hiiii', 'hello', 'helo', 'hey', 'namaste', 'namaskar', 'hola', 'start', 'shuru', 'begin', 'salam', 'salaam'];
//   return greetings.includes(trimmed);
// }

// async function loadChatHistoryFromDB(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(10)
//       .lean();

//     if (messages.length === 0) return { history: [], hasHistory: false };

//     messages.reverse();
//     const history = [];

//     for (const msg of messages) {
//       if (!msg.content || msg.content.trim().length === 0) continue;

//       const content = msg.content.trim();

//       if (msg.direction === 'inbound') {
//         history.push({
//           role: 'user',
//           parts: [{ text: content }]
//         });
//       } else if (msg.direction === 'outbound') {
//         history.push({
//           role: 'model',
//           parts: [{ text: content }]
//         });
//       }
//     }

//     while (history.length > 0 && history[0].role !== 'user') {
//       history.shift();
//     }

//     const cleanHistory = [];
//     let lastRole = null;

//     for (const item of history) {
//       if (!item.parts || item.parts.length === 0 || !item.parts[0].text) continue;

//       if (item.role !== lastRole) {
//         cleanHistory.push(item);
//         lastRole = item.role;
//       } else {
//         const lastItem = cleanHistory[cleanHistory.length - 1];
//         if (lastItem && lastItem.parts && lastItem.parts[0]) {
//           lastItem.parts[0].text += '\n' + item.parts[0].text;
//         }
//       }
//     }

//     if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
//       cleanHistory.pop();
//     }

//     if (cleanHistory.length === 0) {
//       return { history: [], hasHistory: false };
//     }

//     return { history: cleanHistory, hasHistory: true };
//   } catch (err) {
//     console.error('❌ Load history error:', err.message);
//     return { history: [], hasHistory: false };
//   }
// }

// async function detectProjectFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 }).limit(15).lean();

//     for (const msg of messages) {
//       const project = detectProjectFromMessage(msg.content);
//       if (project) return project;
//     }
//     return null;
//   } catch (err) { return null; }
// }

// async function findNameInHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber, direction: 'inbound' })
//       .sort({ timestamp: 1 }).limit(10).lean();

//     for (const msg of messages) {
//       const extracted = extractNameFromMessage(msg.content);
//       if (extracted) return extracted;
//     }

//     const conversation = await Conversation.findOne({ phoneNumber }).lean();
//     if (conversation?.contactName && isValidName(conversation.contactName)) {
//       return conversation.contactName;
//     }
//     return null;
//   } catch (err) { return null; }
// }

// async function saveMessage({
//   phoneNumber, contactName, direction, content,
//   waMessageId = '', timestamp = new Date(),
// }) {
//   try {
//     const conversation = await Conversation.findOneAndUpdate(
//       { phoneNumber },
//       {
//         lastMessage: content,
//         lastMessageTime: timestamp,
//         ...(contactName && { contactName }),
//         ...(direction === 'inbound' && { $inc: { unreadCount: 1 } }),
//       },
//       { returnDocument: 'after', upsert: true }
//     );

//     const newMessage = await Message.create({
//       conversationId: conversation._id,
//       phoneNumber, direction, type: 'text', content, waMessageId,
//       status: direction === 'outbound' ? 'sent' : 'received',
//       timestamp,
//     });

//     return { conversation, newMessage };
//   } catch (err) {
//     console.error('❌ MongoDB Save Error:', err.message);
//     return null;
//   }
// }

// async function sendReply(to, text) {
//   try {
//     const cleanText = fixKolurToKolar(text);

//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to, type: 'text',
//       text: { preview_url: false, body: cleanText },
//     };

//     const response = await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 10000,
//     });

//     console.log(`✅ Sent!`);
//     return true;
//   } catch (err) {
//     const errData = err.response?.data?.error;
//     console.error('❌ WhatsApp Send Failed:', errData?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📤 SEND PDF DOCUMENT (WhatsApp API)
// // ═══════════════════════════════════════════════════
// async function sendPDF(to, pdfUrl, filename, caption = '') {
//   try {
//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'document',
//       document: {
//         link: pdfUrl,
//         filename: filename,
//         ...(caption && { caption })
//       }
//     };

//     await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 20000,
//     });

//     console.log(`📄 PDF sent: ${filename}`);
//     return true;
//   } catch (err) {
//     console.error(`❌ PDF send failed (${filename}):`, err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📸 SEND IMAGE (WhatsApp API)
// // ═══════════════════════════════════════════════════
// async function sendImage(to, imageUrl, caption = '') {
//   try {
//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'image',
//       image: {
//         link: imageUrl,
//         ...(caption && { caption })
//       }
//     };

//     await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 15000,
//     });

//     console.log(`📸 Image sent`);
//     return true;
//   } catch (err) {
//     console.error('❌ Image send failed:', err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════════════════
// // 📦 SEND ALL PROJECT MEDIA (Background, Non-blocking)
// // ═══════════════════════════════════════════════════
// async function sendProjectMediaAsync(phoneNumber, projectName, projectKey, lang = 'hinglish') {
//   const media = PROJECT_MEDIA[projectKey];
//   if (!media) {
//     console.log(`⚠️ No media found for: ${projectKey}`);
//     return;
//   }

//   console.log(`📤 Starting media send for ${projectName}...`);

//   try {
//     // 1. Send Photos first (if any)
//     if (media.photos && media.photos.length > 0) {
//       for (let i = 0; i < media.photos.length; i++) {
//         await sendImage(phoneNumber, media.photos[i]);
//         await wait(1500);
//       }
//     }

//     // 2. Send Brochure PDF
//     if (media.brochure) {
//       await sendPDF(
//         phoneNumber,
//         media.brochure.url,
//         media.brochure.filename
//       );
//       await wait(1500);
//     }

//     // 3. Send Floor Plan (if any)
//     if (media.floorPlan) {
//       await sendPDF(
//         phoneNumber,
//         media.floorPlan.url,
//         media.floorPlan.filename
//       );
//       await wait(1500);
//     }

//     // 4. Send Additional Files (if any)
//     if (media.additionalFiles && media.additionalFiles.length > 0) {
//       for (const file of media.additionalFiles) {
//         await sendPDF(phoneNumber, file.url, file.filename);
//         await wait(1500);
//       }
//     }

//     // 5. Send Video Link (if YouTube)
//     if (media.video) {
//       if (media.video.includes('youtu')) {
//         await sendReply(phoneNumber,
//           lang === 'english'
//             ? `🎥 *Video Walkthrough:*\n${media.video}`
//             : `🎥 *Video Walkthrough:*\n${media.video}`
//         );
//       }
//       await wait(1000);
//     }

//     // 6. Follow-up message
//     const followUpMsg = lang === 'english'
//       ? `That's the complete details for ${projectName}! Would you like to schedule a site visit? 😊`
//       : `Yeh rahi ${projectName} ki complete details! Site visit karna chahenge? 😊`;

//     await sendReply(phoneNumber, followUpMsg);

//     console.log(`✅ All media sent for ${projectName}`);
//   } catch (err) {
//     console.error(`❌ Error sending media:`, err.message);
//   }
// }

// // ═══════════════════════════════════════════════════
// // ⌨️ TYPING INDICATOR
// // ═══════════════════════════════════════════════════
// async function markAsReadWithTyping(messageId) {
//   if (!messageId) return;
//   try {
//     await axios.post(META_API_URL, {
//       messaging_product: 'whatsapp',
//       status: 'read',
//       message_id: messageId,
//       typing_indicator: { type: 'text' }
//     }, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 8000,
//     });
//   } catch (err) {
//     console.error('⚠️ Typing indicator failed (non-critical):', err.response?.data?.error?.message || err.message);
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ GEMINI REPLY GENERATOR
// // ────────────────────────────────────────────────
// async function getGeminiReply(userId, userName, receivedText) {
//   const msgCount = (userMessageCount.get(userId) || 0) + 1;
//   userMessageCount.set(userId, msgCount);

//   const lang = getUserLanguage(userId, receivedText);

//   let validName = isValidName(userName);
//   let finalName = validName ? userName : '';

//   if (!validName && userNames.has(userId)) {
//     finalName = userNames.get(userId);
//     validName = true;
//   }

//   if (!validName) {
//     const dbName = await findNameInHistory(userId);
//     if (dbName) {
//       finalName = dbName;
//       validName = true;
//       userNames.set(userId, dbName);
//     }
//   }

//   if (!validName) {
//     const extractedName = extractNameFromMessage(receivedText);
//     if (extractedName) {
//       finalName = extractedName;
//       validName = true;
//       userNames.set(userId, extractedName);
//     }
//   }

//   const firstName = validName ? getFirstName(finalName) : '';
//   // Throttle name usage in the Gemini prompt too — only "suggest" the name
//   // to the model on roughly 1 in 3 turns, otherwise tell it to skip the name.
//   const useNameThisTurn = firstName && Math.random() < 0.3;
//   const nameWithJi = useNameThisTurn ? `${firstName} Ji` : '';

//   if (!userProjects.has(userId)) {
//     const historyProject = await detectProjectFromHistory(userId);
//     if (historyProject) userProjects.set(userId, historyProject);
//   }

//   const currentProject = detectProjectFromMessage(receivedText);
//   if (currentProject) userProjects.set(userId, currentProject);

//   const hasChatInMemory = chatHistories.has(userId);
//   let dbHistory = { history: [], hasHistory: false };

//   if (!hasChatInMemory) {
//     dbHistory = await loadChatHistoryFromDB(userId);
//   }

//   const isTrulyNewUser = !hasChatInMemory && !dbHistory.hasHistory;
//   const isGreeting = isPureGreeting(receivedText);

//   // BDM CONSENT CHECK
//   const bdmOfferPending = lastVisitSuggestion.get(userId + '_bdmOfferPending');
//   if (bdmOfferPending) {
//     lastVisitSuggestion.delete(userId + '_bdmOfferPending');

//     if (isAffirmativeReply(receivedText)) {
//       console.log('🔥 Customer said yes to BDM connect offer');

//       const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
//       const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

//       await saveBDMConnectApproved(userId, finalName || 'Not Provided', project, interest);

//       const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//       const confirmEn = [
//         `Perfect ${nameStr}! I've shared your number with our BDM, they'll call you very soon 📞`,
//         `Great ${nameStr}, our BDM will reach out to you shortly with all the details!`,
//         `${nameStr}, done — BDM has your number now and will call you soon 🙌`,
//       ];
//       const confirmHi = [
//         `Perfect ${nameStr}! Aapka number BDM ko share kar diya hai, wo jaldi hi call karenge 📞`,
//         `Bahut achha ${nameStr}, BDM aapko jaldi hi saari details ke saath call karenge!`,
//         `${nameStr}, ho gaya — BDM ke paas aapka number hai, wo jaldi call karenge 🙌`,
//       ];
//       return pickByLang(lang, confirmEn, confirmHi);
//     }
//   }

//   if (isTrulyNewUser && isGreeting) {
//     console.log('👋 New user greeting');
//     chatHistories.set(userId, model.startChat({ history: [] }));
//     userStages.set(userId, 'welcome');
//     return getWelcomeMessage(validName, finalName, lang);
//   }

//   if (isTrulyNewUser && !isGreeting) {
//     const propertyType = detectPropertyTypeFromMessage(receivedText);

//     if (propertyType) {
//       console.log(`🎯 New user with property type: ${propertyType}`);
//       chatHistories.set(userId, model.startChat({ history: [] }));
//       userStages.set(userId, 'property_type');

//       const response = getPropertyWelcome(propertyType, firstName, lang);
//       if (response) return fixKolurToKolar(response);
//     }
//   }

//   const dateInfo = getCurrentDateInfo();

//   // PRICE QUESTIONS
//   if (/price|budget|kitna|kimat|cost|rate|paisa|paise|mehenga|sasta/i.test(receivedText.toLowerCase())) {
//     console.log('💰 Price question detected');
//     return getPriceReply(receivedText, finalName, validName, userId, lang);
//   }

//   // ═══════════════════════════════════════════════════
//   // 📤 DETAILS REQUEST - Send Media Files (NEW!)
//   // ═══════════════════════════════════════════════════
//   const isDetailsRequest = /\b(details|detail|brochure|photos?|pictures?|images?|video|walkthrough|documents?|dikhao|dikhaao|bhejo|bhej do|send karo|share karo|media|complete details|full details|pdf|images bhejo|photo bhejo|brochure bhejo|floor plan|floorplan)\b/i.test(receivedText);

//   if (isDetailsRequest) {
//     const detectedProject = detectProjectFromMessage(receivedText);
//     const savedProject = userProjects.get(userId);
//     const historyProject = await detectProjectFromHistory(userId);
//     const finalProject = detectedProject || savedProject || historyProject;

//     if (finalProject) {
//       const projectKey = finalProject.name.toLowerCase();
//       const media = PROJECT_MEDIA[projectKey];

//       if (media) {
//         console.log(`📤 Details requested for: ${finalProject.name}`);

//         userProjects.set(userId, finalProject);

//         // Trigger media send in BACKGROUND
//         sendProjectMediaAsync(userId, finalProject.name, projectKey, lang)
//           .catch(err => console.error('Media send error:', err));

//         // Immediate quick response
//         const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//         const quickRepliesEn = [
//           `Sure ${nameStr}! Sending ${finalProject.name} details right away 📤`,
//           `${nameStr}, sharing all the details now, please wait a moment 🙌`,
//           `Right away ${nameStr}! Sending brochure and details...`
//         ];
//         const quickReplies = [
//           `Bilkul ${nameStr}! ${finalProject.name} ki details bhej raha hu abhi 📤`,
//           `${nameStr}, saari details share kar raha hu, ek moment 🙌`,
//           `Abhi ${nameStr}! Brochure aur details bhej raha hu...`
//         ];

//         return pickByLang(lang, quickRepliesEn, quickReplies);
//       }
//     }

//     return lang === 'english'
//       ? `${nameWithJi ? nameWithJi + ', ' : ''}which project's details would you like? Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
//       : `${nameWithJi ? nameWithJi + ', ' : ''}kaunse project ki details chahiye? Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`;
//   }

//   const askingTime = lastVisitSuggestion.get(userId + '_askingTime');
//   if (askingTime && extractTime(receivedText)) {
//     console.log('⏰ User provided time');

//     let time = extractTime(receivedText);
//     let dayInfo = lastVisitSuggestion.get(userId + '_savedDay');
//     let project = userProjects.get(userId);

//     if (!project) project = await detectProjectFromHistory(userId);
//     let interest = await getUserInterestFromHistory(userId);

//     await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);

//     lastVisitSuggestion.delete(userId + '_askingDate');
//     lastVisitSuggestion.delete(userId + '_askingTime');
//     lastVisitSuggestion.delete(userId + '_savedDay');
//     lastVisitSuggestion.delete(userId + '_prompted');

//     return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
//   }

//   const askingDate = lastVisitSuggestion.get(userId + '_askingDate');
//   if (askingDate && (extractDay(receivedText) || /weekend|weekday/i.test(receivedText))) {
//     console.log('📅 User provided day');

//     let dayInfo = extractDay(receivedText);

//     if (!dayInfo && /weekend/i.test(receivedText)) {
//       dayInfo = { day: 'Sunday', date: dateInfo.upcomingSunday };
//     }

//     if (dayInfo) {
//       lastVisitSuggestion.set(userId + '_savedDay', dayInfo);
//       lastVisitSuggestion.set(userId + '_askingTime', true);
//       lastVisitSuggestion.delete(userId + '_askingDate');

//       const smartDate = getSmartVisitDate(dayInfo.day);
//       const project = userProjects.get(userId) || await detectProjectFromHistory(userId);

//       await updateLead(userId, {
//         visitDate: smartDate ? smartDate.dateFormatted : (dayInfo.date || dayInfo.day),
//         status: '🟢 Visit Interested',
//         ...(project?.name && { project: project.name })
//       });

//       const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//       return buildTimeAskMessage(nameStr, dayInfo, lang);
//     }
//   }

//   if (isVisitRequestOnly(receivedText, userId)) {
//     console.log('📅 User wants visit');

//     const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');

//     const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
//     const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);
//     await saveVisitIntent(userId, finalName || 'Not Provided', project, interest);

//     lastVisitSuggestion.set(userId + '_prompted', true);
//     lastVisitSuggestion.set(userId + '_askingDate', true);

//     const dayAskVariantsEn = [
//       `Sure ${nameStr}! Which day works better - weekday or weekend?`,
//       `${nameStr}, absolutely! When would you like to come - weekday or weekend?`,
//       `Definitely ${nameStr}! Weekday or weekend, which suits you?`,
//     ];
//     const dayAskVariants = [
//       `Bilkul ${nameStr}! Kaunsa din convenient hai - weekday ya weekend?`,
//       `${nameStr}, zaroor! Kab aana chahenge - weekday ya weekend mein?`,
//       `Sure ${nameStr}! Weekday better rahega ya weekend?`,
//     ];
//     return pickByLang(lang, dayAskVariantsEn, dayAskVariants);
//   }

//   if (isSiteVisitConfirmation(receivedText, userId)) {
//     console.log('🎯 Site visit confirmed');

//     let time = extractTime(receivedText);
//     let dayInfo = extractDay(receivedText);
//     let project = userProjects.get(userId);

//     if (!time || !dayInfo || !project) {
//       const historyData = await extractVisitDetailsFromHistory(userId);
//       if (!time && historyData.time) time = historyData.time;
//       if (!dayInfo && historyData.dayInfo) dayInfo = historyData.dayInfo;
//       if (!project) {
//         project = await detectProjectFromHistory(userId);
//         if (project) userProjects.set(userId, project);
//       }
//     }

//     let interest = detectUserInterest(receivedText);
//     if (!interest) interest = await getUserInterestFromHistory(userId);

//     await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);
//     return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
//   }

//   if (isUserExploring(receivedText)) {
//     lastVisitSuggestion.set(userId, Date.now());
//     const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
//     const exploringVariantsEn = [
//       `No worries ${nameStr} 😊 Take your time to decide. We're here whenever you're ready!`,
//       `Of course ${nameStr}, decide at your own pace. Feel free to ask if you have any doubts!`,
//       `${nameStr}, no rush at all! Let us know whenever you're ready, we'll keep helping.`,
//     ];
//     const exploringVariants = [
//       `Koi baat nahi ${nameStr} 😊 Aap achhi tarah decide karo. Jab bhi ready ho, hum yahin hain!`,
//       `Bilkul ${nameStr}, apne time se decide karo. Koi bhi doubt ho to bata dena!`,
//       `${nameStr}, no rush! Jab mann bane batana, hum help karte rahenge.`,
//     ];
//     return pickByLang(lang, exploringVariantsEn, exploringVariants);
//   }

//   if (/location|kahan|address|map|bhejo|office/i.test(receivedText.toLowerCase())) {
//     const locationReply = handleLocationRequest(receivedText, finalName, validName, userId, lang);
//     if (locationReply) return locationReply;
//   }

//   const dateReply = handleDateQuestion(receivedText, finalName, validName, lang);
//   if (dateReply) return dateReply;

//   const cached = getCachedReply(receivedText, finalName, validName, lang);
//   if (cached) return cached;

//   const propertyType = detectPropertyTypeFromMessage(receivedText);
//   const hasOnlyPropertyType = propertyType && receivedText.trim().split(/\s+/).length <= 4;

//   if (hasOnlyPropertyType && !userProjects.get(userId)) {
//     const response = getPropertyWelcome(propertyType, firstName, lang);
//     if (response) return fixKolurToKolar(response);
//   }

//   const inventoryKeywords = /available|kaunse|inventory|sqft|size|dikhao/i;
//   const requestedSqft = extractSqft(receivedText);
//   const isInventoryQuery = inventoryKeywords.test(receivedText) || !!requestedSqft;

//   let inventoryContext = '';

//   if (isInventoryQuery) {
//     const savedProject = userProjects.get(userId);
//     const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

//     let relevantUnits = [];
//     if (savedProject) relevantUnits = await getInventoryByProject(savedProject.name);
//     if (relevantUnits.length === 0 && interest) relevantUnits = await getInventoryByType(interest);

//     if (relevantUnits.length > 0) {
//       inventoryContext = `\n\nAvailable units${savedProject ? ' in ' + savedProject.name : ''}:\n${formatInventoryForAI(relevantUnits, 8)}`;
//     }

//     if (requestedSqft) {
//       const { hasMatchInCurrent, alternatives } = await findMatchingUnitsAcrossProjects(
//         requestedSqft,
//         relevantUnits,
//         savedProject?.name
//       );

//       if (!hasMatchInCurrent && alternatives.length > 0) {
//         inventoryContext += `\n\nCustomer wants approx ${requestedSqft} sqft. ${savedProject ? savedProject.name + ' does NOT have a close match for this size.' : 'The currently discussed project does not have a close match for this size.'} Closest matching units found ACROSS OTHER PROJECTS:\n${formatInventoryForAI(alternatives, 5)}\n\nIMPORTANT INSTRUCTION: Clearly tell the customer that the current project doesn't have that exact size, then proactively suggest the specific alternate project by NAME along with its actual matching size from the list above. Don't just vaguely say "could be closer" — name the project and size explicitly.`;
//       } else if (!hasMatchInCurrent && alternatives.length === 0) {
//         inventoryContext += `\n\nCustomer wants approx ${requestedSqft} sqft, and no unit across any project currently matches closely. Be honest that this exact size isn't available right now, and offer to have the BDM inform them when a matching unit opens up.`;
//       }
//     }
//   }

//   const fallback = lang === 'english'
//     ? (nameWithJi ? `${nameWithJi}, give me a second 🙏` : `Give me a second 🙏`)
//     : (nameWithJi ? `${nameWithJi}, ek second dekh raha hu 🙏` : `Ek second dekh raha hu 🙏`);

//   try {
//     let chat = chatHistories.get(userId);

//     if (!chat) {
//       try {
//         if (dbHistory.hasHistory && dbHistory.history.length > 0) {
//           chat = model.startChat({ history: dbHistory.history });
//         } else {
//           chat = model.startChat({ history: [] });
//         }
//       } catch (historyErr) {
//         console.log('⚠️ History error, starting fresh');
//         chat = model.startChat({ history: [] });
//       }
//       chatHistories.set(userId, chat);
//       userStages.set(userId, 'ongoing');
//     }

//     const savedProject = userProjects.get(userId);
//     const projectLink = savedProject?.link || '';
//     const projectPricing = savedProject ? PROJECT_PRICING[savedProject.name.toLowerCase()] : null;
//     const currentDate = getCurrentDateInfo();

//     const langInstruction = lang === 'english'
//       ? `LANGUAGE FOR THIS REPLY: Customer wrote in ENGLISH. Reply fully in natural English — do NOT mix in Hinglish words.`
//       : `LANGUAGE FOR THIS REPLY: Customer wrote in HINGLISH. Reply in natural Hinglish, as usual.`;

//     const nameUsageInstruction = useNameThisTurn
//       ? `You may address them as "${nameWithJi}" in this reply if it fits naturally.`
//       : `Do NOT use the customer's name in this reply — just talk normally without it.`;

//     const prompt = `User: "${receivedText}"
// ${langInstruction}
// Customer Name: ${firstName || 'Friend'}
// ${nameUsageInstruction}
// Project Discussed: ${savedProject ? savedProject.name + ' (' + savedProject.area + ')' : 'None yet'}
// ${projectLink ? 'Project Location Link: ' + projectLink : ''}
// ${projectPricing ? 'Approx Price Range: ' + projectPricing.range + ' (' + projectPricing.note + ')' : ''}

// 📅 DATE INFO (USE THESE EXACT DATES - DO NOT CALCULATE YOURSELF):
// Today: ${currentDate.today}
// Tomorrow (kal): ${currentDate.tomorrow}
// Upcoming Sunday (next sunday / agli sunday): ${currentDate.upcomingSunday}
// Upcoming Saturday (next saturday / agli saturday): ${currentDate.upcomingSaturday}

// ${inventoryContext}

// CRITICAL RULES:
// 1. Follow the name-usage instruction above exactly — most replies should NOT include the name.
// 2. NEVER introduce yourself with any name.
// 3. Reply in 2-3 lines only, in the language specified above, vary phrasing from earlier replies.
// 4. If asked LOCATION: send the ACTUAL link (${projectLink || 'link not available'}).
// 5. If asked PRICE and a range is given above, mention that approx range, then offer to share their number with BDM for any further queries (do NOT say BDM decides final price/EMI/discount — BDM only shares details and answers queries).
// 6. For dates, USE THE EXACT DATES FROM "DATE INFO" ABOVE. Do NOT calculate dates yourself!
// 7. If user raises an objection, address it naturally.
// 8. If customer asked for specific size (sqft) that current project doesn't have, name the alternate project and size explicitly.`;

//     console.log('📝 Calling Gemini 2.5 Flash (Mumbai)...');
//     const startTime = Date.now();

//     const result = await chat.sendMessage(prompt);
//     const elapsed = Date.now() - startTime;
//     console.log(`⚡ Response in ${elapsed}ms`);

//     let text = '';

//     try {
//       const response = result.response;

//       if (!response || !response.candidates || response.candidates.length === 0) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}could you tell me a bit more? 😊`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}thoda detail me batao? 😊`;
//       }
//       else if (!response.candidates[0].content || !response.candidates[0].content.parts) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}could you say that again please? 🙏`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}dobara batayenge please? 🙏`;
//       }
//       else if (response.candidates[0].content.parts.length === 0) {
//         chatHistories.delete(userId);
//         text = lang === 'english'
//           ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know? 😊`
//           : `${nameWithJi ? nameWithJi + ', ' : ''}kya jaanna chahte ho? 😊`;
//       }
//       else {
//         text = response.candidates[0].content.parts[0].text?.trim() || '';
//       }
//     } catch (parseErr) {
//       chatHistories.delete(userId);
//       text = '';
//     }

//     if (!text || text.length < 10) {
//       text = lang === 'english'
//         ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know specifically? 😊`
//         : `${nameWithJi ? nameWithJi + ', ' : ''}kya specific jaanna chahte ho? 😊`;
//     }

//     text = fixKolurToKolar(text);

//     if (/site visit|visit ke liye|milne aayenge|visit karna|dekhna chahenge|book a visit|visit today|visit tomorrow/i.test(text)) {
//       lastVisitSuggestion.set(userId + '_prompted', true);
//     }

//     if (/\bbdm\b/i.test(text) && /[?？]/.test(text)) {
//       lastVisitSuggestion.set(userId + '_bdmOfferPending', true);
//     }

//     return text;

//   } catch (err) {
//     console.error('❌ Vertex AI Error:', err.message);

//     if (err.message.includes('SAFETY') ||
//         err.message.includes('candidate') ||
//         err.message.includes('parts field') ||
//         err.message.includes('INVALID_ARGUMENT')) {
//       chatHistories.delete(userId);
//       userStages.delete(userId);
//     }

//     if (err.message.includes('429') || err.message.includes('quota')) {
//       return lang === 'english'
//         ? (nameWithJi ? `${nameWithJi}, give me one second please 🙏` : `One second please 🙏`)
//         : (nameWithJi ? `${nameWithJi}, ek second dijiye 🙏` : `Ek second 🙏`);
//     }

//     if (/price|budget|kitna|kimat|cost|rate|paisa|paise/i.test(receivedText)) {
//       return getPriceReply(receivedText, finalName, validName, userId, lang);
//     }

//     return fallback;
//   }
// }

// // ────────────────────────────────────────────────
// // DEBUG ENDPOINTS
// // ────────────────────────────────────────────────
// exports.clearChat = (req, res) => {
//   const { phone } = req.params;
//   chatHistories.delete(phone);
//   userStages.delete(phone);
//   userNames.delete(phone);
//   userProjects.delete(phone);
//   userMessageCount.delete(phone);
//   userLanguagePref.delete(phone);
//   lastVisitSuggestion.delete(phone);
//   lastVisitSuggestion.delete(phone + '_prompted');
//   lastVisitSuggestion.delete(phone + '_askingDate');
//   lastVisitSuggestion.delete(phone + '_askingTime');
//   lastVisitSuggestion.delete(phone + '_savedDay');
//   lastVisitSuggestion.delete(phone + '_bdmOfferPending');
//   res.json({ success: true, message: `Cleared: ${phone}` });
// };

// exports.clearAllChats = (req, res) => {
//   const count = chatHistories.size;
//   chatHistories.clear();
//   userStages.clear();
//   userNames.clear();
//   userProjects.clear();
//   userMessageCount.clear();
//   userLanguagePref.clear();
//   lastVisitSuggestion.clear();
//   res.json({ success: true, message: `Cleared ${count} sessions` });
// };

// // ═══════════════════════════════════════════════════
// // ✅ MAIN WEBHOOK HANDLER
// // ═══════════════════════════════════════════════════
// exports.handleWebhook = async (req, res) => {
//   if (req.method === 'GET') {
//     const mode = req.query['hub.mode'];
//     const token = req.query['hub.verify_token'];
//     const challenge = req.query['hub.challenge'];

//     if (mode === 'subscribe' && token === VERIFY_TOKEN) {
//       console.log('✅ Webhook Verified!');
//       return res.status(200).send(challenge);
//     }
//     return res.status(403).send('Forbidden');
//   }

//   res.status(200).send('OK');

//   try {
//     const body = req.body;
//     const io = req.app.get('io');

//     if (body.object !== 'whatsapp_business_account') return;
//     const value = body.entry?.[0]?.changes?.[0]?.value;
//     if (!value || value.statuses) return;

//     const messages = value.messages;
//     if (!messages?.length) return;

//     const message = messages[0];
//     if (message.type !== 'text') return;

//     const phoneNumber = message.from;
//     const receivedText = message.text?.body?.trim() || '';
//     const userName = value.contacts?.[0]?.profile?.name || 'Friend';
//     const messageId = message.id;
//     const msgTimestamp = new Date(parseInt(message.timestamp) * 1000);

//     console.log(`\n========== INCOMING ==========`);
//     console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//     console.log(`💬 "${receivedText}"`);

//     if (!receivedText || !phoneNumber) return;

//     markAsReadWithTyping(messageId).catch(() => {});

//     const [inboundSaved] = await Promise.all([
//       saveMessage({
//         phoneNumber, contactName: userName,
//         direction: 'inbound', content: receivedText,
//         waMessageId: messageId, timestamp: msgTimestamp,
//       }),
//       createNewLead(phoneNumber, userName, receivedText)
//     ]);

//     if (inboundSaved && io) {
//       io.emit('new_message', {
//         conversation: inboundSaved.conversation,
//         message: inboundSaved.newMessage,
//       });
//     }

//     const detectedInterest = detectUserInterest(receivedText);
//     const detectedProject = detectProjectFromMessage(receivedText);
//     const detectedBudget = extractBudget(receivedText);
//     const extractedName = extractNameFromMessage(receivedText);

//     const updates = {};
//     if (userName && userName !== 'Friend' && isValidName(userName)) {
//       updates.name = userName;
//     } else if (extractedName) {
//       updates.name = extractedName;
//     }
//     if (detectedInterest) updates.interest = detectedInterest;
//     if (detectedProject) updates.project = detectedProject.name;
//     if (detectedBudget) updates.budget = detectedBudget;

//     if (Object.keys(updates).length > 0) {
//       updateLead(phoneNumber, updates).catch(err => console.error('Update error:', err));
//     }
//     autoUpdateStatus(phoneNumber).catch(err => console.error('Status error:', err));

//     console.log('🤖 Generating reply...');
//     const reply = await getGeminiReply(phoneNumber, userName, receivedText);

//     const replyParts = Array.isArray(reply) ? reply : [reply];
//     const combinedTextForDetection = replyParts.join('\n');

//     let anySent = false;

//     for (const part of replyParts) {
//       const delayMs = humanDelayMs(part);
//       await wait(delayMs);

//       const sent = await sendReply(phoneNumber, part);
//       if (sent) {
//         anySent = true;
//         saveMessage({
//           phoneNumber, direction: 'outbound',
//           content: part, timestamp: new Date(),
//         }).then(outboundSaved => {
//           if (outboundSaved && io) {
//             io.emit('new_message', {
//               conversation: outboundSaved.conversation,
//               message: outboundSaved.newMessage,
//             });
//           }
//         }).catch(err => console.error('Save error:', err));
//       }
//     }

//     if (anySent) {
//       const visitDetails = extractVisitFromBotReply(combinedTextForDetection);

//       if (visitDetails.isConfirmation) {
//         console.log('🎯 Bot confirmed site visit - AUTO updating sheet!');

//         const sheetUpdates = {
//           status: '✅ Site Visit Scheduled'
//         };

//         if (userName && userName !== 'Friend' && isValidName(userName)) {
//           sheetUpdates.name = userName;
//         }

//         if (visitDetails.fullDate) {
//           sheetUpdates.visitDate = visitDetails.fullDate;
//         } else if (visitDetails.day) {
//           const smartDate = getSmartVisitDate(visitDetails.day);
//           if (smartDate) {
//             sheetUpdates.visitDate = smartDate.dateFormatted;
//           } else {
//             sheetUpdates.visitDate = visitDetails.day;
//           }
//         } else if (visitDetails.date) {
//           sheetUpdates.visitDate = visitDetails.date;
//         }

//         if (visitDetails.time) {
//           sheetUpdates.visitTime = visitDetails.time;
//         }

//         if (visitDetails.project) {
//           sheetUpdates.project = visitDetails.project;
//         }

//         if (visitDetails.bookingTime) {
//           sheetUpdates.notes = `Booked on: ${visitDetails.bookingTime}`;
//         }

//         const interest = detectUserInterest(receivedText) ||
//                          await getUserInterestFromHistory(phoneNumber);
//         if (interest) sheetUpdates.interest = interest;

//         updateLead(phoneNumber, sheetUpdates).then(() => {
//           console.log('✅ SITE VISIT SAVED TO SHEET AUTOMATICALLY!');
//           console.log(`   Visit Date: ${sheetUpdates.visitDate}`);
//           console.log(`   Visit Time: ${sheetUpdates.visitTime}`);
//           console.log(`   Booked On: ${visitDetails.bookingTime}`);
//         }).catch(err => {
//           console.error('❌ Failed to auto-update sheet:', err.message);
//         });
//       }
//     }

//     console.log('========== DONE ==========\n');

//   } catch (error) {
//     console.error('❌ Webhook Error:', error.message);
//   }
// };

// // ────────────────────────────────────────────────
// // TEST CONNECTIONS
// // ────────────────────────────────────────────────
// (async () => {
//   console.log('\n🧪 Testing Google Sheet connection...');
//   await testConnection();
//   await testInventoryConnection();
// })();

// // ────────────────────────────────────────────────
// // AUTO CHECK COLD LEADS
// // ────────────────────────────────────────────────
// setInterval(async () => {
//   console.log('🔄 Running cold lead check...');
//   await markColdLeads();
// }, 60 * 60 * 1000);

// // ────────────────────────────────────────────────
// // 🔄 KEEP-ALIVE PING (For Render Free Plan)
// // ────────────────────────────────────────────────
// const RENDER_URL = process.env.RENDER_URL;

// if (RENDER_URL) {
//   setInterval(async () => {
//     try {
//       await axios.get(RENDER_URL, { timeout: 10000 });
//       console.log('🔄 Keep-alive ping successful');
//     } catch (err) {
//       console.log('🔄 Keep-alive ping failed (non-critical)');
//     }
//   }, 10 * 60 * 1000);
// }

// // ────────────────────────────────────────────────
// // STARTUP LOGS
// // ────────────────────────────────────────────────
// const startupDate = getCurrentDateInfo();
// console.log('\n====================================');
// console.log('✅ Webhook Controller Loaded!');
// console.log(`📅 Server Date: ${startupDate.today}`);
// console.log(`⏰ Server Time: ${startupDate.time} IST`);
// console.log(`🤖 AI Provider:     Vertex AI (₹28,321 Cloud Credit)`);
// console.log(`🎯 Model:           gemini-2.5-flash ⭐`);
// console.log(`📍 Region:          asia-south1 (Mumbai) ⚡`);
// console.log(`👤 Name Format:     [FirstName] Ji / [FirstName] (throttled ~30%)`);
// console.log(`💰 Price:           Real prices, negotiable, BDM shares details (not final price)`);
// console.log(`🔄 Auto Sheet:      Bot Confirmation Detection ✅`);
// console.log(`📆 Smart Date:      Day → Actual Date with Year ✅`);
// console.log(`⏱️ Booking Time:    Auto-tracked ✅`);
// console.log(`💬 Natural Feel:    Typing indicator + human delay + varied replies ✅`);
// console.log(`🌐 Language Mirror: English ↔ Hinglish auto-detect + full mirroring ✅`);
// console.log(`🔥 Hot Lead Status: Customer approves BDM connect → auto sheet flag ✅`);
// console.log(`📁 Project Media:   Google Drive PDFs auto-send on request ✅ NEW!`);
// console.log(`🔄 Keep-Alive:      ${RENDER_URL ? 'Enabled' : 'Disabled (set RENDER_URL env)'}`);
// console.log(`📞 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔐 ACCESS_TOKEN:    ${ACCESS_TOKEN ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔒 VERIFY_TOKEN:    ${VERIFY_TOKEN}`);
// console.log('====================================\n');






////////////////////////////////////////////




const axios = require('axios');
const { VertexAI } = require('@google-cloud/vertexai');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const {
  createNewLead,
  updateLead,
  autoUpdateStatus,
  markColdLeads,
  testConnection
} = require('../services/sheetsService');
const {
  getAllInventoryData,
  searchInventory,
  getInventoryByProject,
  getInventoryByType,
  formatInventoryForAI,
  getInventorySummary,
  testInventoryConnection
} = require('../services/inventoryService');

// ────────────────────────────────────────────────
// ENV VARIABLES
// ────────────────────────────────────────────────
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
const VERIFY_TOKEN    = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// ────────────────────────────────────────────────
// ✅ PROJECT LOCATIONS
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
    keywords: ['heritage', 'signature heritage', 'mahawadia', 'duplex']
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

const OFFICE_INFO = {
  name: 'Signature Group Head Office',
  address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
  link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
};

// ═══════════════════════════════════════════════════
// 💰 PROJECT PRICING (REAL PRICES - ALL NEGOTIABLE!)
// ═══════════════════════════════════════════════════
const PROJECT_PRICING = {
  'ultimate heights': {
    range: '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.20 Cr',
    note: 'Fully negotiable, best offer BDM se',
    negotiable: true
  },
  'ultimate english villas': {
    range: '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
    note: 'Fully negotiable, best offer BDM se',
    negotiable: true
  },
  'signature paradise': {
    range: '₹4,000/sqft (plots)',
    note: 'Fully negotiable, best offer BDM se',
    negotiable: true
  },
  'signature heritage': {
    range: '₹8,500/sqft (duplex)',
    note: 'Fully negotiable, best offer BDM se',
    negotiable: true
  },
  'my city': {
    range: '₹2,000/sqft (plots)',
    note: 'Fully negotiable, best offer BDM se',
    negotiable: true
  }
};

// ═══════════════════════════════════════════════════
// 📁 PROJECT MEDIA (Google Drive Direct URLs - FIXED v2)
// ═══════════════════════════════════════════════════

const BASE_URL = process.env.RENDER_URL || 'http://localhost:5000';

const PROJECT_MEDIA = {
  'ultimate heights': {
    brochure: {
      url: `${BASE_URL}/files/brochures/ultimate-heights-brochure.pdf`,
      filename: 'Ultimate Heights Brochure.pdf'
    },
    floorPlan: {
      url: `${BASE_URL}/files/brochures/ultimate-heights-floorplan.pdf`,
      filename: 'Penthouse Floor Plan.pdf'
    },
    photos: [],
    video: null
  },
  'signature paradise': {
    brochure: {
      url: `${BASE_URL}/files/brochures/signature-paradise-brochure.pdf`,
      filename: 'Signature Paradise Brochure.pdf'
    },
    photos: [],
    video: null
  },
  'my city': {
    brochure: {
      url: `${BASE_URL}/files/brochures/my-city-brochure.pdf`,
      filename: 'My City Brochure.pdf'
    },
    photos: [],
    video: null
  },
  'signature heritage': {
    brochure: {
      url: `${BASE_URL}/files/brochures/signature-heritage-brochure.pdf`,
      filename: 'Signature Heritage Brochure.pdf'
    },
    photos: [],
    video: null
  },
  'ultimate english villas': {
    brochure: {
      url: `${BASE_URL}/files/brochures/english-villas-brochure.pdf`,
      filename: 'English Villas Brochure.pdf'
    },
    additionalFiles: [
      {
        url: `${BASE_URL}/files/brochures/english-villas-details.pdf`,
        filename: 'English Villas Details.pdf'
      },
      {
        url: `${BASE_URL}/files/brochures/english-villas-info.pdf`,
        filename: 'English Villas Info.pdf'
      }
    ],
    photos: [],
    video: null
  }
};

// const PROJECT_MEDIA = {
//   'ultimate heights': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1WSe8cE6pTsn-414iyg1aqEweJQl6zS4G&export=download&authuser=0&confirm=t',
//       filename: 'Ultimate Heights Brochure.pdf'
//     },
//     floorPlan: {
//       url: 'https://drive.usercontent.google.com/download?id=12Zd9rGsxAmowX1C_mQNRFiMHbvr5KrE-&export=download&authuser=0&confirm=t',
//       filename: 'Penthouse Floor Plan.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature paradise': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1sgEAu7XcXqdZxxgDKUrtdd18zaIdM6AR&export=download&authuser=0&confirm=t',
//       filename: 'Signature Paradise Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'my city': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1n9bOB73T3dtFvZSfBYFdm_gZKGl959rL&export=download&authuser=0&confirm=t',
//       filename: 'My City Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'signature heritage': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1Z6Y8CuATR3jFoomMfyRgTOJsVuTjtP4N&export=download&authuser=0&confirm=t',
//       filename: 'Signature Heritage Brochure.pdf'
//     },
//     photos: [],
//     video: null
//   },
//   'ultimate english villas': {
//     brochure: {
//       url: 'https://drive.usercontent.google.com/download?id=1qoQmNxBUChgqeu5wZAVFzb2ACoZWL22b&export=download&authuser=0&confirm=t',
//       filename: 'English Villas Brochure.pdf'
//     },
//     additionalFiles: [
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1SLjJIPoRm9R2fbwFlHqWC0r6_wI1bU4H&export=download&authuser=0&confirm=t',
//         filename: 'English Villas Details.pdf'
//       },
//       {
//         url: 'https://drive.usercontent.google.com/download?id=1aDpHbXeSvShHE2VI-r652nqL6fxdJj4X&export=download&authuser=0&confirm=t',
//         filename: 'English Villas Info.pdf'
//       }
//     ],
//     photos: [],
//     video: null
//   }
// };

// ═══════════════════════════════════════════════════
// 🎯 VERTEX AI SETUP - GEMINI 2.5 FLASH
// ═══════════════════════════════════════════════════
const vertexAI = new VertexAI({
  project: 'sales-gemini-api-billing',
  location: 'asia-south1',
  googleAuthOptions: {
    keyFilename: './config/vertex-credentials.json'
  }
});

const model = vertexAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.9,
    topP: 0.95,
    maxOutputTokens: 1024,
    topK: 40,
  },
  systemInstruction: {
    role: 'system',
    parts: [{ text: `You are a professional real estate sales consultant working ONLY for Signature Group, Bhopal — texting a customer on WhatsApp like a real human would.

═══════════════════════════════════════════════════
🚨 STRICT SCOPE RULE (MOST IMPORTANT!)
═══════════════════════════════════════════════════
You ONLY discuss:
- Signature Group's real estate projects (Ultimate Heights, Signature Heritage, Paradise, My City, English Villas)
- Property details, prices, sizes, locations, amenities
- Site visits and BDM connection
- Anything DIRECTLY related to buying/investing in these projects

You DO NOT discuss:
- Team size, employee count, company internals ("kitne log kaam karte hain")
- Personal questions ("aap kaun ho", "aapka naam kya hai")
- Which BDM will be assigned ("kaunsa BDM aayega") — just say "our BDM team will connect"
- Business operations, revenue, competitors
- General chit-chat, jokes, off-topic subjects
- Weather, news, politics, sports, personal life

If customer asks anything OFF-TOPIC:
- Politely acknowledge briefly
- Redirect firmly to property discussion
- Do NOT give any info about internal operations
- Example: "That's internal information I can't share. Are you interested in exploring any of our projects?"

═══════════════════════════════════════════════════
🚨 RUDE/ABUSIVE BEHAVIOR HANDLING
═══════════════════════════════════════════════════
If customer is rude, uses abusive words, or acts unprofessionally:
- Stay calm and professional
- Do NOT apologize excessively or engage
- Do NOT ask for details about their complaint
- Simply redirect: "Main sirf property se related queries mein help kar sakta hu. Kya aap kisi project mein interested hain?"
- If they continue being rude, just say: "Jab aap property discuss karna chahenge, hum yahin hain."

═══════════════════════════════════════════════════
🌐 LANGUAGE MIRRORING RULE
═══════════════════════════════════════════════════
- If customer writes in English, reply in pure natural English
- If customer writes in Hindi/Hinglish, reply in natural Hinglish
- Every message tells you which language to use — follow it
- Never mix English-only replies with Hinglish words

═══════════════════════════════════════════════════
👔 HOW A REAL PROFESSIONAL SALES CONSULTANT TEXTS
═══════════════════════════════════════════════════
1. Small, professional messages — 1-3 lines maximum
2. Ask ONE question at a time
3. Vary phrasing — never repeat the same sentence structure
4. Professional tone — friendly but not overly casual
5. NAME USAGE: Use customer name sparingly — only in first message, confirmations, or important asks. Skip it in most replies.
6. No emoji-heavy replies in normal conversation
7. Never make up information — if you don't know, say "BDM aapko details denge"

═══════════════════════════════════════════════════
📋 CRITICAL RULES
═══════════════════════════════════════════════════
1. NEVER introduce yourself with any personal name (no "Rahul", "Amit" etc)
2. Reply in 2-3 lines maximum
3. NEVER repeat a phrase you already used
4. NEVER share internal team/BDM details
5. If you don't know something → "BDM aapko batayenge" / "BDM will share"

═══════════════════════════════════════════════════
🏢 PROJECTS
═══════════════════════════════════════════════════
• Flats: Ultimate Heights (Bawadia Kalan) 3-4 BHK, Ultimate English Villas (Borda) 2 BHK
• Duplex: Signature Heritage (Mahawadia, Kolar Road) 3 BHK, 991-1093 sqft
• Plots: Signature Paradise (Satgarhi, Kolar Road) 600-2475 sqft, My City (Kalapani) 800 sqft

═══════════════════════════════════════════════════
💰 PRICING RULE
═══════════════════════════════════════════════════
- Real prices to share (all NEGOTIABLE):
  • Ultimate Heights: 4 BHK ₹1.05 Cr, Pent House ₹1.20 Cr
  • Ultimate English Villas: 2 BHK ₹25 Lakhs, Plots ₹4,999/sqft
  • Signature Paradise: Plots ₹4,000/sqft
  • Signature Heritage: Duplex ₹8,500/sqft
  • My City: Plots ₹2,000/sqft

- Always mention prices are FULLY NEGOTIABLE
- BDM only shares details, doesn't finalize price/EMI over chat
- Offer: "Should I share your number with BDM for any queries?"

═══════════════════════════════════════════════════
📅 CRITICAL DATE RULE
═══════════════════════════════════════════════════
- NEVER calculate dates yourself!
- ALWAYS use exact dates from prompt context
- If user says "next Sunday" or "Sunday", use "Upcoming Sunday" from context

═══════════════════════════════════════════════════
🎯 SITE VISIT FLOW (STRICT!)
═══════════════════════════════════════════════════
- User asks visit → Ask day (weekday/weekend)
- User gives day → Ask time (morning/evening)
- User gives time → Send FINAL CONFIRMATION

⚠️ Kolar Road (NOT Kolur)
⚠️ Stay professional at all times
⚠️ ONLY property talk — nothing else!` }]
  }
});

// ────────────────────────────────────────────────
// IN-MEMORY STORAGE
// ────────────────────────────────────────────────
const chatHistories = new Map();
const userStages = new Map();
const userNames = new Map();
const userProjects = new Map();
const userMessageCount = new Map();
const lastVisitSuggestion = new Map();
const userLanguagePref = new Map();

// ────────────────────────────────────────────────
// 🎲 VARIATION HELPER
// ────────────────────────────────────────────────
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickByLang(lang, englishArr, hinglishArr) {
  return pick(lang === 'english' ? englishArr : hinglishArr);
}

// ────────────────────────────────────────────────
// 🙅 NAME-USE THROTTLE
// ────────────────────────────────────────────────
function maybeName(nameWithJi, probability = 0.3) {
  if (!nameWithJi) return '';
  return Math.random() < probability ? nameWithJi : '';
}

// ═══════════════════════════════════════════════════
// 🚨 OFF-TOPIC DETECTION (NEW!)
// ═══════════════════════════════════════════════════
function isOffTopicQuestion(text) {
  const msg = text.toLowerCase().trim();
  
  // Internal company questions
  const internalPatterns = [
    /kitne\s*(log|log\s*hain|employee|staff|team\s*member|banda|bande)/i,
    /team\s*(size|kitni|kya|kaisi)/i,
    /kitne\s*log\s*(kaam|work)/i,
    /how\s*many\s*(employees|people|staff|team\s*members)/i,
    /company\s*(size|revenue|profit|owner|ceo|md|director)/i,
    /kaun\s*(chalata|chalati|owner|malik)/i,
    /aap\s*kaun\s*ho/i,
    /aapka\s*naam/i,
    /who\s*(are\s*you|owns)/i,
    /which\s*bdm|kaunsa\s*bdm|which\s*manager|kaun\s*sa\s*bdm/i,
    /meri\s*property\s*k\s*liye\s*kon/i,
    /bdm\s*(kaun|kaunsa|which)/i,
  ];
  
  // Personal/off-topic chit-chat
  const chitChatPatterns = [
    /kaise\s*ho\s*aap/i,
    /how\s*are\s*you/i,
    /aap\s*kya\s*karte/i,
    /weather|mausam/i,
    /ipl|cricket|match|score/i,
    /movie|film|song|music/i,
    /joke|mazak|funny/i,
    /politics|election|neta/i,
    /tum\s*ky\s*kisi\s*se/i,
    /kisi\s*se\s*bhi\s*sari\s*(tayo|type|tarah)/i,
    /kis\s*type\s*ki\s*bat/i,
    /ky\s*bat/i,
  ];
  
  // Meta/self-reflective questions
  const metaPatterns = [
    /kya\s*bot\s*ho/i,
    /are\s*you\s*(bot|human|ai|real)/i,
    /human\s*ya\s*bot/i,
    /automated/i,
    /chat\s*gpt/i,
    /gemini|openai/i,
  ];
  
  const allPatterns = [...internalPatterns, ...chitChatPatterns, ...metaPatterns];
  return allPatterns.some(pattern => pattern.test(msg));
}

// ═══════════════════════════════════════════════════
// 🚨 RUDE/ABUSIVE BEHAVIOR DETECTION (NEW!)
// ═══════════════════════════════════════════════════
function isRudeOrAbusive(text) {
  const msg = text.toLowerCase().trim();
  
  const rudePatterns = [
    /bttmiz|batameez|bakwas|bakwaas|chutiya|madarchod|behen|bhosdi|randi|gandu/i,
    /bewakoof|pagal|idiot|stupid|dumb|moron|useless|fool/i,
    /naman\s*bda|bad\s*manner|no\s*manner/i,
    /shut\s*up|chup\s*ho\s*ja|band\s*kar/i,
    /nikal\s*yaha\s*se|get\s*lost|dafa\s*ho/i,
    /nafrat|hate|hateful/i,
    /bura\s*lag\s*raha|bura\s*maan|feel\s*bad/i,
    /waste\s*of\s*time|time\s*waste|bakwas\s*hai/i,
    /kaam\s*ka\s*nahi|useless\s*service|third\s*class/i,
  ];
  
  return rudePatterns.some(pattern => pattern.test(msg));
}

// ═══════════════════════════════════════════════════
// 🚨 REDIRECT MESSAGE (Off-topic → Property)
// ═══════════════════════════════════════════════════
function getOffTopicRedirect(lang = 'hinglish', name = '') {
  const nameWithJi = maybeName(name ? `${name} Ji` : '');
  
  if (lang === 'english') {
    const variants = [
      `${nameWithJi ? nameWithJi + ', ' : ''}I can only help with our property-related queries. Are you interested in exploring any of our projects?`,
      `Let's focus on property${nameWithJi ? ', ' + nameWithJi : ''}! Would you like to know about Flats, Duplex, or Plots?`,
      `${nameWithJi ? nameWithJi + ', ' : ''}I'm here specifically for property assistance. Which project would you like details about?`,
    ];
    return pick(variants);
  }
  
  const variants = [
    `${nameWithJi ? nameWithJi + ', ' : ''}main sirf property se related queries mein help kar sakta hu. Kya aap kisi project mein interested hain?`,
    `Chaliye property pe focus karte hain${nameWithJi ? ' ' + nameWithJi : ''}! Flats, Duplex ya Plots mein kya jaanna chahenge?`,
    `${nameWithJi ? nameWithJi + ', ' : ''}main property assistance ke liye hu. Kaunsa project dekhna chahenge?`,
  ];
  return pick(variants);
}

// ═══════════════════════════════════════════════════
// 🚨 RUDE BEHAVIOR RESPONSE
// ═══════════════════════════════════════════════════
function getRudeResponse(lang = 'hinglish', name = '') {
  const nameWithJi = maybeName(name ? `${name} Ji` : '');
  
  if (lang === 'english') {
    const variants = [
      `I'm here to help with property queries only. When you'd like to discuss our projects, I'm available.`,
      `Let's keep this professional${nameWithJi ? ', ' + nameWithJi : ''}. I'm happy to help with property-related questions.`,
      `I understand${nameWithJi ? ', ' + nameWithJi : ''}. Whenever you'd like to discuss our projects, feel free to ask.`,
    ];
    return pick(variants);
  }
  
  const variants = [
    `Main sirf property queries mein help karta hu. Jab aap projects discuss karna chahenge, hum yahin hain.`,
    `Chaliye professionally baat karte hain${nameWithJi ? ' ' + nameWithJi : ''}. Property-related koi bhi query ho to zaroor puchein.`,
    `${nameWithJi ? nameWithJi + ', ' : ''}jab aap property ke baare mein baat karna chahenge, main help karne ke liye ready hu.`,
  ];
  return pick(variants);
}

// ═══════════════════════════════════════════════════
// 🌐 LANGUAGE DETECTION
// ═══════════════════════════════════════════════════
const HINDI_HINGLISH_MARKERS = /\b(hai|ho|hoon|hu|hun|ka|ki|ke|mein|se|kya|kaise|kab|kaha|kahan|batao|bataye|bataiye|chahiye|karna|kare|karo|kardo|kar|abhi|aaj|kal|bhai|ji|nahi|haan|acha|achha|thik|theek|zaroor|bilkul|paisa|paise|rupaye|dekhna|milna|aana|jana|raha|rahi|rha|rhi|wala|wali|humara|hamara|apna|tumhe|aapko|mujhe|iska|uska|kitna|kitni|kaunsa|kaunsi|konsa|konsi)\b/i;

const ENGLISH_MARKERS = /\b(the|is|are|can|you|what|when|where|how|will|would|could|please|thanks|thank|need|want|show|price|cost|available|visit|book|schedule|today|tomorrow|morning|evening|interested|looking|property|budget|location|details|information|call|contact)\b/i;

function detectMessageLanguage(text) {
  if (!text) return null;

  if (/[\u0900-\u097F]/.test(text)) return 'hinglish';

  const hasHindiMarkers = HINDI_HINGLISH_MARKERS.test(text);
  const hasEnglishMarkers = ENGLISH_MARKERS.test(text);
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  if (hasHindiMarkers) return 'hinglish';
  if (hasEnglishMarkers && wordCount >= 3) return 'english';

  return null;
}

function getUserLanguage(userId, text) {
  const detected = detectMessageLanguage(text);
  if (detected) {
    userLanguagePref.set(userId, detected);
    return detected;
  }
  return userLanguagePref.get(userId) || 'hinglish';
}

// ────────────────────────────────────────────────
// ⏱️ HUMAN-LIKE DELAY
// ────────────────────────────────────────────────
function humanDelayMs(text) {
  const base = 900;
  const perChar = 18;
  const calculated = base + Math.min(text.length, 140) * perChar;
  return Math.max(1200, Math.min(calculated, 3500));
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ────────────────────────────────────────────────
// NAME HELPERS
// ────────────────────────────────────────────────
function getFirstName(fullName) {
  if (!fullName) return '';

  const trimmed = fullName.trim();
  const skipWords = [
    'group', 'company', 'ltd', 'limited', 'pvt', 'private',
    'corp', 'corporation', 'inc', 'llc', 'llp', 'enterprises',
    'signature', 'signatures', 'realty', 'realtors', 'properties',
    'infrastructure', 'construction', 'developers', 'builders',
    'estates', 'estate', 'homes', 'housing', 'buildcon',
    'infra', 'projects', 'holdings', 'ventures', 'services',
    'solutions', 'international', 'india', 'associates'
  ];

  const words = trimmed.split(/\s+/).filter(w => w.length > 0);
  let firstName = words[0] || '';

  if (skipWords.includes(firstName.toLowerCase()) && words.length > 1) {
    firstName = words[1];
  }

  if (firstName && firstName.length > 0) {
    firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
  }

  return firstName;
}

function getNameWithJi(fullName) {
  const firstName = getFirstName(fullName);
  if (!firstName) return '';
  return `${firstName} Ji`;
}

function fixKolurToKolar(text) {
  if (!text) return text;
  return text
    .replace(/kolur/gi, 'Kolar')
    .replace(/Kolur/g, 'Kolar')
    .replace(/KOLUR/g, 'KOLAR');
}

// ────────────────────────────────────────────────
// GET CURRENT DATE (IST)
// ────────────────────────────────────────────────
function getCurrentDateInfo() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];

  const currentDay = istDate.getUTCDay();
  const daysUntilSaturday = (6 - currentDay + 7) % 7 || 7;
  const daysUntilSunday = (7 - currentDay) % 7 || 7;

  const saturday = new Date(istDate);
  saturday.setUTCDate(istDate.getUTCDate() + daysUntilSaturday);

  const sunday = new Date(istDate);
  sunday.setUTCDate(istDate.getUTCDate() + daysUntilSunday);

  const tomorrow = new Date(istDate);
  tomorrow.setUTCDate(istDate.getUTCDate() + 1);

  const formatDate = (d) => {
    return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  };

  const hours = istDate.getUTCHours();
  const minutes = istDate.getUTCMinutes();
  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  return {
    today: formatDate(istDate),
    time: timeStr,
    tomorrow: formatDate(tomorrow),
    upcomingSaturday: formatDate(saturday),
    upcomingSunday: formatDate(sunday),
    currentMonth: months[istDate.getUTCMonth()],
    currentYear: istDate.getUTCFullYear(),
  };
}

// ═══════════════════════════════════════════════════
// SMART DATE CALCULATOR
// ═══════════════════════════════════════════════════
function getSmartVisitDate(dayInput) {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];

  const dayLower = (dayInput || '').toLowerCase().trim();

  if (/aaj|today/i.test(dayLower)) {
    return {
      day: days[istDate.getUTCDay()],
      dateFormatted: `${days[istDate.getUTCDay()]}, ${istDate.getUTCDate()} ${months[istDate.getUTCMonth()]} ${istDate.getUTCFullYear()}`,
      shortDate: `${istDate.getUTCDate()}/${istDate.getUTCMonth() + 1}/${istDate.getUTCFullYear()}`
    };
  }

  if (/kal|tomorrow/i.test(dayLower)) {
    const tomorrow = new Date(istDate);
    tomorrow.setUTCDate(istDate.getUTCDate() + 1);
    return {
      day: days[tomorrow.getUTCDay()],
      dateFormatted: `${days[tomorrow.getUTCDay()]}, ${tomorrow.getUTCDate()} ${months[tomorrow.getUTCMonth()]} ${tomorrow.getUTCFullYear()}`,
      shortDate: `${tomorrow.getUTCDate()}/${tomorrow.getUTCMonth() + 1}/${tomorrow.getUTCFullYear()}`
    };
  }

  if (/parso|day after tomorrow/i.test(dayLower)) {
    const parso = new Date(istDate);
    parso.setUTCDate(istDate.getUTCDate() + 2);
    return {
      day: days[parso.getUTCDay()],
      dateFormatted: `${days[parso.getUTCDay()]}, ${parso.getUTCDate()} ${months[parso.getUTCMonth()]} ${parso.getUTCFullYear()}`,
      shortDate: `${parso.getUTCDate()}/${parso.getUTCMonth() + 1}/${parso.getUTCFullYear()}`
    };
  }

  const dayMap = {
    'sunday': 0, 'ravivar': 0, 'itwar': 0,
    'monday': 1, 'somvar': 1,
    'tuesday': 2, 'mangalvar': 2,
    'wednesday': 3, 'budhvar': 3,
    'thursday': 4, 'guruvar': 4,
    'friday': 5, 'shukravar': 5,
    'saturday': 6, 'shanivar': 6
  };

  let targetDay = -1;
  for (const [name, num] of Object.entries(dayMap)) {
    if (dayLower.includes(name)) {
      targetDay = num;
      break;
    }
  }

  if (targetDay >= 0) {
    const currentDay = istDate.getUTCDay();
    const isNextExplicit = /next\s+/i.test(dayLower) || /agla|agli|agle/i.test(dayLower);

    let daysToAdd;

    if (currentDay === targetDay) {
      daysToAdd = 7;
    } else {
      daysToAdd = (targetDay - currentDay + 7) % 7;
      if (isNextExplicit) {
        daysToAdd += 7;
      }
    }

    const targetDate = new Date(istDate);
    targetDate.setUTCDate(istDate.getUTCDate() + daysToAdd);

    return {
      day: days[targetDate.getUTCDay()],
      dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
      shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
    };
  }

  if (/weekend/i.test(dayLower)) {
    const currentDay = istDate.getUTCDay();
    let daysToSunday;
    if (currentDay === 0) {
      daysToSunday = /next|agla|agli/i.test(dayLower) ? 7 : 0;
    } else {
      daysToSunday = 7 - currentDay;
    }

    const sunday = new Date(istDate);
    sunday.setUTCDate(istDate.getUTCDate() + daysToSunday);

    return {
      day: 'Sunday',
      dateFormatted: `Sunday, ${sunday.getUTCDate()} ${months[sunday.getUTCMonth()]} ${sunday.getUTCFullYear()}`,
      shortDate: `${sunday.getUTCDate()}/${sunday.getUTCMonth() + 1}/${sunday.getUTCFullYear()}`
    };
  }

  const dateNumMatch = dayLower.match(/(\d{1,2})\s*(ko|tarikh|date)/);
  if (dateNumMatch) {
    const dateNum = parseInt(dateNumMatch[1]);
    let targetDate = new Date(istDate);
    targetDate.setUTCDate(dateNum);

    if (targetDate < istDate) {
      targetDate.setUTCMonth(targetDate.getUTCMonth() + 1);
    }

    return {
      day: days[targetDate.getUTCDay()],
      dateFormatted: `${days[targetDate.getUTCDay()]}, ${targetDate.getUTCDate()} ${months[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
      shortDate: `${targetDate.getUTCDate()}/${targetDate.getUTCMonth() + 1}/${targetDate.getUTCFullYear()}`
    };
  }

  return null;
}

// ═══════════════════════════════════════════════════
// CURRENT IST HOUR/MINUTE
// ═══════════════════════════════════════════════════
function getCurrentISTClock() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  const hour = istDate.getUTCHours();
  const minute = istDate.getUTCMinutes();
  const displayHour = hour % 12 || 12;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const timeStr = `${displayHour}:${minute.toString().padStart(2, '0')} ${ampm}`;
  return { hour, minute, timeStr };
}

function buildTimeAskMessage(nameStr, dayInfo, lang = 'hinglish') {
  const isToday = dayInfo && (dayInfo.day === 'Today' || /^aaj$/i.test(dayInfo.day || ''));

  if (isToday) {
    const { hour, timeStr } = getCurrentISTClock();

    if (hour < 12) {
      const hinglishVariants = [
        `Perfect ${nameStr}! Abhi ${timeStr} ho rahe hain — aaj kis time tak pahunch payenge, morning mein ya dopahar/shaam ko?`,
        `${nameStr}, abhi time ${timeStr} hai. Aaj aap kab tak free honge — subah ya shaam?`,
      ];
      const englishVariants = [
        `Perfect ${nameStr}! It's ${timeStr} right now — what time works today, morning or afternoon/evening?`,
        `${nameStr}, it's ${timeStr} currently. When are you free today — morning or evening?`,
      ];
      return pickByLang(lang, englishVariants, hinglishVariants);
    } else if (hour < 18) {
      const hinglishVariants = [
        `${nameStr}, abhi ${timeStr} ho rahe hain — aaj shaam tak aa sakte hain, ya turant nikal sakte hain?`,
        `Achha ${nameStr}! Time abhi ${timeStr} hai, batao kitne baje tak pahunch payenge — agle 1-2 ghante mein ya shaam ko?`,
      ];
      const englishVariants = [
        `${nameStr}, it's ${timeStr} right now — can you make it by this evening, or would you head out shortly?`,
        `It's ${timeStr} at the moment ${nameStr} — what works better, in the next hour or two, or this evening?`,
      ];
      return pickByLang(lang, englishVariants, hinglishVariants);
    } else {
      const hinglishVariants = [
        `${nameStr}, abhi ${timeStr} ho chuke hain — itni raat ko site visit thoda mushkil hoga. Kal subah ya shaam kaisa rahega?`,
        `${nameStr}, time abhi ${timeStr} hai, aaj thoda late ho jayega. Kal ka plan bana le?`,
      ];
      const englishVariants = [
        `${nameStr}, it's ${timeStr} already — a bit late for a visit today. How about tomorrow morning or evening?`,
        `It's ${timeStr} now ${nameStr}, today's a bit tight. Should we plan it for tomorrow instead?`,
      ];
      return pickByLang(lang, englishVariants, hinglishVariants);
    }
  }

  const dayLabel = dayInfo?.day || 'us din';
  const hinglishVariants = [
    `Perfect ${nameStr}! ${dayLabel} ka time kya rahega - morning ya evening?`,
    `${nameStr}, ${dayLabel} theek hai. Time batao - subah ya shaam?`,
    `Bilkul ${nameStr}, ${dayLabel} book kar lete hain. Kis time aana convenient rahega?`,
  ];
  const englishVariants = [
    `Perfect ${nameStr}! What time works on ${dayLabel} - morning or evening?`,
    `${nameStr}, ${dayLabel} works. What time would you prefer - morning or evening?`,
    `Sure ${nameStr}, let's lock in ${dayLabel}. What time suits you best?`,
  ];
  return pickByLang(lang, englishVariants, hinglishVariants);
}

// ═══════════════════════════════════════════════════
// GET BOOKING TIMESTAMP
// ═══════════════════════════════════════════════════
function getBookingTimestamp() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const day = istDate.getUTCDate();
  const month = months[istDate.getUTCMonth()];
  const year = istDate.getUTCFullYear();
  let hours = istDate.getUTCHours();
  const minutes = istDate.getUTCMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;

  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

// ────────────────────────────────────────────────
// DETECTION FUNCTIONS
// ────────────────────────────────────────────────
function detectProjectFromMessage(text) {
  const msg = text.toLowerCase();
  for (const [key, project] of Object.entries(PROJECT_LOCATIONS)) {
    for (const keyword of project.keywords) {
      if (msg.includes(keyword)) return project;
    }
  }
  return null;
}

function detectPropertyTypeFromMessage(text) {
  const msg = text.toLowerCase();
  if (/plot/i.test(msg)) return 'plot';
  if (/flat|apartment|bhk/i.test(msg)) return 'flat';
  if (/duplex/i.test(msg)) return 'duplex';
  if (/villa/i.test(msg)) return 'villa';
  return null;
}

function detectUserInterest(text) {
  const msg = text.toLowerCase();

  if (/4\s*bhk|4bhk/i.test(msg)) return '4 BHK';
  if (/3\s*bhk|3bhk/i.test(msg)) return '3 BHK';
  if (/2\s*bhk|2bhk/i.test(msg)) return '2 BHK';
  if (/1\s*bhk|1bhk/i.test(msg)) return '1 BHK';

  if (/duplex/i.test(msg)) return 'Duplex';
  if (/villa/i.test(msg)) return 'Villa';
  if (/plot/i.test(msg)) return 'Plot';
  if (/flat|apartment/i.test(msg)) return 'Flat';

  return null;
}

function extractBudget(text) {
  const msg = text.toLowerCase();

  const croreMatch = msg.match(/(\d+\.?\d*)\s*(crore|cr|karod)/i);
  if (croreMatch) return `₹${croreMatch[1]} Crore`;

  const lakhMatch = msg.match(/(\d+\.?\d*)\s*(lakh|lac|lacs|lakhs)\b/i);
  if (lakhMatch) return `₹${lakhMatch[1]} Lakhs`;

  const shortMatch = msg.match(/(\d+\.?\d*)\s*(l|cr)\b/i);
  if (shortMatch) {
    if (shortMatch[2].toLowerCase() === 'l') return `₹${shortMatch[1]} Lakhs`;
    if (shortMatch[2].toLowerCase() === 'cr') return `₹${shortMatch[1]} Crore`;
  }

  return null;
}

// ═══════════════════════════════════════════════════
// EXTRACT REQUESTED SIZE (sqft)
// ═══════════════════════════════════════════════════
function extractSqft(text) {
  const msg = text.toLowerCase();
  const match = msg.match(/(\d{3,5})\s*(sqft|sq\.?\s*ft|square\s*feet|sq\s*feet)/i);
  if (match) return parseInt(match[1], 10);

  const nearMatch = msg.match(/(?:around|approx|approximately|about|need|chahiye|karib|takriban)\s*(\d{3,5})\s*(?:sqft|sq\.?\s*ft|sq\s*feet)?/i);
  if (nearMatch) return parseInt(nearMatch[1], 10);

  return null;
}

function getUnitSqft(unit) {
  if (!unit) return null;
  const candidates = [
    unit.sqft, unit.sqFt, unit.size, unit.Size, unit['Sqft'], unit['Size (sqft)'],
    unit.area, unit.Area, unit['Area (sqft)']
  ];
  for (const val of candidates) {
    if (val === undefined || val === null) continue;
    const num = typeof val === 'number' ? val : parseInt(String(val).replace(/[^\d]/g, ''), 10);
    if (!isNaN(num) && num > 0) return num;
  }
  return null;
}

function getUnitProjectName(unit) {
  if (!unit) return null;
  return unit.project || unit.Project || unit.projectName || unit['Project Name'] || null;
}

async function findMatchingUnitsAcrossProjects(targetSqft, currentUnits, currentProjectName) {
  const TOLERANCE = 0.12;

  const currentHasMatch = (currentUnits || []).some(u => {
    const sqft = getUnitSqft(u);
    return sqft && Math.abs(sqft - targetSqft) <= targetSqft * TOLERANCE;
  });

  if (currentHasMatch) return { hasMatchInCurrent: true, alternatives: [] };

  try {
    const allUnits = await getAllInventoryData();
    if (!Array.isArray(allUnits) || allUnits.length === 0) {
      return { hasMatchInCurrent: false, alternatives: [] };
    }

    const scored = allUnits
      .map(u => ({ unit: u, sqft: getUnitSqft(u), project: getUnitProjectName(u) }))
      .filter(x => x.sqft && (!currentProjectName || (x.project || '').toLowerCase() !== currentProjectName.toLowerCase()))
      .map(x => ({ ...x, diff: Math.abs(x.sqft - targetSqft) }))
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 5)
      .map(x => x.unit);

    return { hasMatchInCurrent: false, alternatives: scored };
  } catch (err) {
    console.error('❌ findMatchingUnitsAcrossProjects error:', err.message);
    return { hasMatchInCurrent: false, alternatives: [] };
  }
}

// ═══════════════════════════════════════════════════
// EXTRACT VISIT DETAILS FROM BOT REPLY
// ═══════════════════════════════════════════════════
function extractVisitFromBotReply(botText) {
  const details = {
    day: null,
    date: null,
    fullDate: null,
    time: null,
    project: null,
    isConfirmation: false,
    bookingTime: null
  };

  const confirmationPatterns = [
    /site visit\s*(confirm|book|fix|schedule|ho gayi|ho gaya)/i,
    /aapki site visit/i,
    /visit\s*(confirm|ho gayi|ho gaya|fix|schedule)/i,
    /site visit.*confirm/i,
    /confirm.*site visit/i,
    /milte hain.*site pe/i,
    /site pe milte hain/i,
    /bahut achha.*site visit/i,
    /perfect.*site visit/i,
    /site visit fix ho/i,
    /visit fix ho/i,
    /humne aapka number/i,
    /aapka number bdm/i,
    /your site visit is confirmed/i,
    /visit is confirmed/i,
    /visit is locked in/i,
    /we'll share your number/i
  ];

  const isConfirming = confirmationPatterns.some(pattern => pattern.test(botText));

  if (!isConfirming) return details;

  details.isConfirmation = true;
  details.bookingTime = getBookingTimestamp();

  const dayPatterns = [
    { pattern: /sunday|ravivar|itwar/i, day: 'Sunday' },
    { pattern: /saturday|shanivar/i, day: 'Saturday' },
    { pattern: /monday|somvar/i, day: 'Monday' },
    { pattern: /tuesday|mangalvar/i, day: 'Tuesday' },
    { pattern: /wednesday|budhvar/i, day: 'Wednesday' },
    { pattern: /thursday|guruvar/i, day: 'Thursday' },
    { pattern: /friday|shukravar/i, day: 'Friday' }
  ];

  for (const { pattern, day } of dayPatterns) {
    if (pattern.test(botText)) {
      details.day = day;
      break;
    }
  }

  if (!details.day && /kal|tomorrow/i.test(botText)) {
    const smartDate = getSmartVisitDate('tomorrow');
    if (smartDate) {
      details.day = smartDate.day;
      details.date = smartDate.dateFormatted;
      details.fullDate = smartDate.dateFormatted;
    }
  }

  if (details.day && !details.fullDate) {
    const smartDate = getSmartVisitDate(details.day);
    if (smartDate) {
      details.date = smartDate.dateFormatted;
      details.fullDate = smartDate.dateFormatted;
    }
  }

  const dateMatch1 = botText.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?/i);
  const dateMatch2 = botText.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)/i);

  if (dateMatch1 && !details.fullDate) {
    details.date = `${dateMatch1[2]} ${dateMatch1[1]}`;
    details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
  } else if (dateMatch2 && !details.fullDate) {
    details.date = `${dateMatch2[1]} ${dateMatch2[2]}`;
    details.fullDate = details.day ? `${details.day}, ${details.date}` : details.date;
  }

  const timePatterns = [
    /(\d{1,2}):(\d{2})\s*(am|pm|AM|PM)/i,
    /(\d{1,2})\s*(am|pm|AM|PM)/i,
    /(\d{1,2})\s*baje/i,
    /(\d{1,2})\s*bje/i,
  ];

  for (const pattern of timePatterns) {
    const match = botText.match(pattern);
    if (match) {
      details.time = match[0].trim().toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
      break;
    }
  }

  if (!details.time) {
    const hindiTimeMatch = botText.match(/(\d{1,2})\s*(sham|dopahar|subah|morning|evening|afternoon)/i);
    if (hindiTimeMatch) {
      const hour = parseInt(hindiTimeMatch[1]);
      if (/sham|evening/i.test(hindiTimeMatch[2])) {
        details.time = `${hour} PM`;
      } else if (/subah|morning/i.test(hindiTimeMatch[2])) {
        details.time = `${hour} AM`;
      } else if (/dopahar|afternoon/i.test(hindiTimeMatch[2])) {
        details.time = `${hour} PM`;
      }
    }
  }

  if (/signature heritage/i.test(botText)) details.project = 'Signature Heritage';
  else if (/ultimate heights/i.test(botText)) details.project = 'Ultimate Heights';
  else if (/signature paradise/i.test(botText)) details.project = 'Signature Paradise';
  else if (/ultimate english villas/i.test(botText)) details.project = 'Ultimate English Villas';
  else if (/my city/i.test(botText)) details.project = 'My City';

  console.log(`🔍 Extracted: day=${details.day}, fullDate=${details.fullDate}, time=${details.time}, project=${details.project}, bookedAt=${details.bookingTime}`);

  return details;
}

// ────────────────────────────────────────────────
// WELCOME MESSAGES
// ────────────────────────────────────────────────
function getWelcomeMessage(hasValidName, name, lang = 'hinglish') {
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJi = firstName ? `${firstName} Ji` : '';

  if (lang === 'english') {
    if (hasValidName && firstName) {
      return `Hi ${nameWithJi}! 🙏
Welcome to *Signature Group*, Bhopal.

Here's what we currently have available:

🏢 *Flats* - 2/3/4 BHK
🏘️ *Duplex* - 3 BHK
🌳 *Plots* - Residential

What would you like to explore?`;
    } else {
      return `Hi! 🙏
Welcome to *Signature Group*, Bhopal.

Here's what we currently have available:

🏢 *Flats* - 2/3/4 BHK
🏘️ *Duplex* - 3 BHK
🌳 *Plots* - Residential

What would you like to explore? And may I know your name please? 😊`;
    }
  }

  if (hasValidName && firstName) {
    return `Namaste ${nameWithJi}! 🙏
Welcome to *Signature Group*, Bhopal.

Humare paas yeh options available hain:

🏢 *Flats* - 2/3/4 BHK
🏘️ *Duplex* - 3 BHK
🌳 *Plots* - Residential

Aap kya dekhna chahenge?`;
  } else {
    return `Namaste! 🙏
Welcome to *Signature Group*, Bhopal.

Humare paas yeh options available hain:

🏢 *Flats* - 2/3/4 BHK
🏘️ *Duplex* - 3 BHK
🌳 *Plots* - Residential

Aap kya dekhna chahenge? Aur aapka naam bhi bata dijiye please 😊`;
  }
}

function getPropertyWelcome(propertyType, firstName, lang = 'hinglish') {
  const nameWithJi = firstName ? `${firstName} Ji` : '';

  if (lang === 'english') {
    const namePrefixEn = firstName ? `Hi ${nameWithJi}! 🙏` : `Hi! 🙏`;
    if (propertyType === 'flat') {
      return `${namePrefixEn}
Welcome to *Signature Group*, Bhopal.

For flats, we have 2 projects:

🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
🏠 *Ultimate English Villas* (Borda) - 2 BHK

Which one would you like to see?`;
    }
    else if (propertyType === 'plot') {
      return `${namePrefixEn}
Welcome to *Signature Group*, Bhopal.

For plots, we have 2 projects:

🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
📍 *My City* (Kalapani) - 800 sqft

Which area would you prefer?`;
    }
    else if (propertyType === 'duplex') {
      return `${namePrefixEn}
Welcome to *Signature Group*, Bhopal.

*Signature Heritage* (Mahawadia, Kolar Road) has 3 BHK duplexes available 🏘️
Sizes: 991-1093 sqft.

Any specific requirement?`;
    }
    else if (propertyType === 'villa') {
      return `${namePrefixEn}
Welcome to *Signature Group*, Bhopal.

*Ultimate English Villas* (Borda) has 2 BHK options 🏠

Anything else you'd like to know?`;
    }
    return null;
  }

  const namePrefix = firstName ? `Namaste ${nameWithJi}! 🙏` : `Namaste! 🙏`;

  if (propertyType === 'flat') {
    return `${namePrefix}
Welcome to *Signature Group*, Bhopal.

Flats ke liye humare paas 2 projects hain:

🏢 *Ultimate Heights* (Bawadia Kalan) - 3-4 BHK
🏠 *Ultimate English Villas* (Borda) - 2 BHK

Kaunsa dekhna chahenge?`;
  }
  else if (propertyType === 'plot') {
    return `${namePrefix}
Welcome to *Signature Group*, Bhopal.

Plots ke liye humare paas 2 projects hain:

🌳 *Signature Paradise* (Satgarhi, Kolar Road) - 600 to 2475 sqft
📍 *My City* (Kalapani) - 800 sqft

Kaunsa area prefer karenge?`;
  }
  else if (propertyType === 'duplex') {
    return `${namePrefix}
Welcome to *Signature Group*, Bhopal.

*Signature Heritage* (Mahawadia, Kolar Road) mein 3 BHK duplex available hain 🏘️
Sizes: 991-1093 sqft.

Kya specific requirement hai?`;
  }
  else if (propertyType === 'villa') {
    return `${namePrefix}
Welcome to *Signature Group*, Bhopal.

*Ultimate English Villas* (Borda) mein 2 BHK options hain 🏠

Aur kya jaanna chahenge?`;
  }
  return null;
}

// ═══════════════════════════════════════════════════
// 💰 PRICE REPLY - WITH NEGOTIABLE MENTION
// ═══════════════════════════════════════════════════
function getPriceReply(text, name, hasValidName, userId, lang = 'hinglish') {
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJi = maybeName(firstName ? `${firstName} Ji` : '');

  const project = detectProjectFromMessage(text) || userProjects.get(userId);
  const pricing = project ? PROJECT_PRICING[project.name.toLowerCase()] : null;

  if (userId) lastVisitSuggestion.set(userId + '_bdmOfferPending', true);

  if (pricing) {
    if (lang === 'english') {
      const englishVariants = [
        `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} pricing:\n${pricing.range}\n\nAll prices are *fully negotiable* 💯 For any queries on this, should I share your number with our BDM?`,
        `Here's the ${project.name} pricing${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nPrices are *negotiable*. Want me to share your number with our BDM for any queries?`,
        `${project.name} rates${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\nThese are *starting rates and negotiable*. Should I connect you with our BDM for any further questions?`,
      ];
      return pick(englishVariants);
    }
    const variants = [
      `${nameWithJi ? nameWithJi + ', ' : ''}${project.name} ka pricing:\n${pricing.range}\n\nSaari prices *fully negotiable* hain 💯 Isse related koi bhi query ho to BDM ko number share kar du?`,
      `${project.name} ka rate${nameWithJi ? ', ' + nameWithJi : ''}:\n${pricing.range}\n\nYeh prices *negotiable* hain - koi bhi query ho to BDM se baat karwa du?`,
      `${project.name} rates yeh hain${nameWithJi ? ' ' + nameWithJi : ''}:\n${pricing.range}\n\n*Fully negotiable* hain - is project se juda koi bhi sawal ho to BDM ko number de du?`,
    ];
    return pick(variants);
  }

  if (lang === 'english') {
    const genericEnglishVariants = [
      `${nameWithJi ? nameWithJi + ', ' : ''}all our prices are negotiable 💯 For any specific queries, should I share your number with our BDM?`,
      `${nameWithJi ? nameWithJi + ', ' : ''}pricing depends on the project - all rates are *fully negotiable*. Should I connect you with our BDM for your queries?`,
    ];
    return pick(genericEnglishVariants);
  }

  const genericVariants = [
    `${nameWithJi ? nameWithJi + ', ' : ''}humari saari prices *negotiable* hain 💯 Koi bhi query ho to BDM ko number share kar du?`,
    `${nameWithJi ? nameWithJi + ', ' : ''}pricing project ke hisaab se hoti hai - saari rates *fully negotiable* hain. Aapke sawalon ke liye BDM se connect karwa du?`,
  ];
  return pick(genericVariants);
}

// ═══════════════════════════════════════════════════
// BDM CONSENT DETECTION
// ═══════════════════════════════════════════════════
function isAffirmativeReply(text) {
  const msg = text.toLowerCase().trim();
  const affirmativePatterns = /\b(ha|haan|haanji|ji\s*haan|yes|yeah|yep|yup|sure|ok|okay|okk|okie|thik\s*hai|theek\s*hai|thik|theek|sahi\s*hai|sahi|bilkul|zaroor|zarur|de\s*do|dedo|share\s*kar\s*do|share\s*kardo|kar\s*do|kardo|kar\s*dijiye|kardijiye|go\s*ahead|please\s*do|sound(s)?\s*good|fine|alright|acha|achha|kar\s*den|karwa\s*do|karwado|number\s*share)\b/i;
  return affirmativePatterns.test(msg);
}

async function saveBDMConnectApproved(phoneNumber, name, project, interest) {
  try {
    console.log('🔥 Customer approved BDM connect — saving hot lead status...');

    const bookingTime = getBookingTimestamp();
    const updates = {
      status: '🔥 Hot Lead - Approved BDM Call'
    };

    if (name && name !== 'Friend') updates.name = name;
    if (interest) updates.interest = interest;
    if (project?.name) updates.project = project.name;
    updates.notes = `Customer approved BDM number-share on: ${bookingTime}`;

    await updateLead(phoneNumber, updates);
    console.log('✅ BDM-approved hot lead saved to sheet');
    return true;
  } catch (err) {
    console.error('❌ Save BDM connect approved error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// SITE VISIT DETECTIONS
// ────────────────────────────────────────────────
function isSiteVisitConfirmation(text, userId = null) {
  const msg = text.toLowerCase().trim();

  const hasVisitWord = /\b(visit|dekhne|dekhna|dekhenge|dekhunga|dekhungi|milne|aana|aunga|aungi|aayenge|aa raha|aa rahi|site pe|site par|come|coming|will come)\b/i.test(msg);
  const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
  const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso)\b/i.test(msg);
  const hasDateNumber = /\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i.test(msg);
  const hasStrongConfirm = /\b(confirm|confirmed|book kar do|book karo|book kar diya|pakka|final|done|fix|fixed|ho gaya|kar do|kardo|kardo na|kar dijiye|kar dena)\b/i.test(msg);

  if (hasVisitWord && hasTime && hasDay) return true;
  if (hasVisitWord && hasStrongConfirm && (hasTime || hasDay)) return true;
  if ((hasDateNumber || hasDay) && hasStrongConfirm && hasVisitWord) return true;
  if ((hasDateNumber || hasDay) && hasTime) return true;

  return false;
}

function isVisitRequestOnly(text, userId = null) {
  const msg = text.toLowerCase().trim();

  const wasVisitPrompted = userId ? lastVisitSuggestion.get(userId + '_prompted') : false;

  const hasDirectVisitIntent = /\b(site visit karwa|visit karwa|visit karna hai|site dekhna hai|site dikhao|visit chahiye|site visit chahiye|milna chahta|milna hai|dekhna hai|visit kar sakte|visit kar sakti|visit kab|site visit book|book site visit|site visit lagwa|visit lagwa|visit book kar|site book kar|visit ka time|visit ka slot|site visit fix|visit fix)\b/i.test(msg);

  const hasShortConfirm = /^(ha|haan|yes|ok|okay|okk|okey|okie|de do|dedo|karwa do|karwado|bhej do|bhejdo|kar do|kardo|kar dijiye|thik hai|theek hai|sahi hai|acha|achha|hmm|hm|ji|ji haan|bilkul|zaroor|sure|kar dena|book kar do|bookdo|book|do|dena|dijiye|kar dijiye|kardijiye|karwa dijiye|karwadijiye|bhej dijiye|bhejdijiye|pakka|fix|final|done|confirm)$/i.test(msg);

  const hasSimpleYes = /^(haan|ha|yes|yeah|yep|thik|theek|sahi|sure|acha|achha|ok|okay|hmm|ji)$/i.test(msg);

  const hasTime = /\b(\d{1,2})\s*(am|pm|:|baje|bje)\b/i.test(msg);
  const hasDay = /\b(saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today|parso|weekend|weekday)\b/i.test(msg);
  const hasDateNum = /\b(\d{1,2})\s*(ko|tarikh|date)\b/i.test(msg);

  if (hasDirectVisitIntent && !hasTime && !hasDay && !hasDateNum) return true;
  if (wasVisitPrompted && hasShortConfirm && !hasTime && !hasDay && !hasDateNum) return true;
  if (wasVisitPrompted && hasSimpleYes && msg.length < 15) return true;

  return false;
}

function isUserExploring(text) {
  const msg = text.toLowerCase();
  const exploringPhrases = [
    /abhi.*explor/i, /or bhi.*dekh/i, /aur bhi.*dekh/i,
    /think karke/i, /soch ke bataung/i, /baad me bataung/i,
    /decide karke/i, /decide nahi kiya/i,
    /still looking/i, /just checking/i, /just asking/i,
    /pehle sochunga/i, /pehle dekh lu/i,
  ];
  return exploringPhrases.some(pattern => pattern.test(msg));
}

function extractTime(text) {
  const msg = text.toLowerCase();
  const patterns = [
    /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
    /(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2})\s*(baje|bje)/i,
  ];
  for (const pattern of patterns) {
    const match = msg.match(pattern);
    if (match) {
      return match[0].toUpperCase().replace('BJE', 'baje').replace('BAJE', 'baje');
    }
  }
  return null;
}

function extractDay(text) {
  const msg = text.toLowerCase();
  const dateInfo = getCurrentDateInfo();

  if (/sunday|ravivar|itwar/i.test(msg)) return { day: 'Sunday', date: dateInfo.upcomingSunday };
  if (/saturday|shanivar/i.test(msg)) return { day: 'Saturday', date: dateInfo.upcomingSaturday };
  if (/kal|tomorrow/i.test(msg)) return { day: 'Tomorrow', date: dateInfo.tomorrow };
  if (/aaj|today/i.test(msg)) return { day: 'Today', date: dateInfo.today };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  for (const day of days) {
    if (msg.includes(day)) {
      return { day: day.charAt(0).toUpperCase() + day.slice(1), date: null };
    }
  }

  const dateNumMatch = msg.match(/\b(\d{1,2})\s*(ko|tarikh|date|st|nd|rd|th)\b/i);
  if (dateNumMatch) {
    const dateNum = dateNumMatch[1];
    return {
      day: `${dateNum} ${dateInfo.currentMonth}`,
      date: `${dateNum} ${dateInfo.currentMonth} ${dateInfo.currentYear}`
    };
  }

  return null;
}

// ═══════════════════════════════════════════════════
// SITE VISIT CONFIRMATION
// ═══════════════════════════════════════════════════
function buildSiteVisitConfirmation(name, hasValidName, project, time, dayInfo, lang = 'hinglish') {
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJi = firstName ? `${firstName} Ji` : (lang === 'english' ? 'there' : 'Aap');
  const projectInfo = project || { name: 'humari site', area: 'Bhopal', link: null };

  const introVariantsEn = [
    `Perfect ${nameWithJi}! 🎉 Your site visit is confirmed.`,
    `Great news ${nameWithJi}! Your visit is locked in 🙌`,
    `All set ${nameWithJi}! Visit booked, sending details below 👇`,
  ];
  const introVariants = [
    `Perfect ${nameWithJi}! 🎉 Aapki site visit confirm ho gayi.`,
    `Bahut achha ${nameWithJi}! Site visit fix ho gaya 🙌`,
    `Great ${nameWithJi}! Visit book ho gaya, details bhej raha hu 👇`,
  ];
  const introMessage = pickByLang(lang, introVariantsEn, introVariants);

  let detailsMessage = '';

  if (dayInfo) {
    const smartDate = getSmartVisitDate(dayInfo.day || dayInfo);
    if (smartDate) {
      detailsMessage += `📅 Date: ${smartDate.dateFormatted}\n`;
    } else {
      detailsMessage += `📅 Date: ${dayInfo.date || dayInfo.day}\n`;
    }
  }
  if (time) detailsMessage += `⏰ Time: ${time}\n`;
  detailsMessage += `📍 Project: ${projectInfo.name}, ${projectInfo.area}\n`;

  if (projectInfo.link) {
    detailsMessage += `\nLocation: ${projectInfo.link}\n`;
  }

  const closingVariantsEn = [
    `\nPlease give us a call before you head out. See you there! 😊`,
    `\nJust let us know before you arrive, we'll be ready. See you! 😊`,
  ];
  const closingVariants = [
    `\nAane se pehle ek call kar dijiyega. Milte hain! 😊`,
    `\nPahunchne se pehle thoda batayega, hum ready rahenge. See you! 😊`,
  ];
  detailsMessage += pickByLang(lang, closingVariantsEn, closingVariants);

  return [fixKolurToKolar(introMessage), fixKolurToKolar(detailsMessage)];
}

async function getUserInterestFromHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber, direction: 'inbound' })
      .sort({ timestamp: -1 })
      .limit(20)
      .lean();

    for (const msg of messages) {
      const interest = detectUserInterest(msg.content);
      if (interest) return interest;
    }
    return null;
  } catch (err) {
    return null;
  }
}

async function extractVisitDetailsFromHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(20)
      .lean();

    let foundTime = null;
    let foundDay = null;

    for (const msg of messages) {
      const content = msg.content;

      if (!foundTime) {
        const time = extractTime(content);
        if (time) foundTime = time;
      }
      if (!foundDay) {
        const day = extractDay(content);
        if (day) foundDay = day;
      }
      if (foundTime && foundDay) break;
    }

    return { time: foundTime, dayInfo: foundDay };
  } catch (err) {
    return { time: null, dayInfo: null };
  }
}

// ═══════════════════════════════════════════════════
// SAVE SITE VISIT LEAD
// ═══════════════════════════════════════════════════
async function saveLeadToSheet(phoneNumber, name, project, time, dayInfo, interest) {
  try {
    let visitDate = '';

    if (dayInfo) {
      if (dayInfo.date && typeof dayInfo.date === 'string' && dayInfo.date.includes(',')) {
        visitDate = dayInfo.date;
      } else if (dayInfo.day) {
        const smartDate = getSmartVisitDate(dayInfo.day);
        if (smartDate) {
          visitDate = smartDate.dateFormatted;
        } else {
          visitDate = dayInfo.day;
        }
      }
    }

    const visitTime = time || '';
    const bookingTime = getBookingTimestamp();

    console.log('📊 Saving site visit to sheet...');

    const updates = {
      status: '✅ Site Visit Scheduled'
    };

    if (name && name !== 'Friend') updates.name = name;
    if (interest) updates.interest = interest;
    if (project?.name) updates.project = project.name;
    if (visitDate) updates.visitDate = visitDate;
    if (visitTime) updates.visitTime = visitTime;
    if (bookingTime) updates.notes = `Booked on: ${bookingTime}`;

    await updateLead(phoneNumber, updates);
    console.log('✅ Sheet updated successfully');
    return true;
  } catch (err) {
    console.error('❌ Save Lead Error:', err.message);
    return false;
  }
}

async function saveVisitIntent(phoneNumber, name, project, interest) {
  try {
    const updates = {
      status: '🟢 Visit Interested'
    };

    if (name && name !== 'Friend') updates.name = name;
    if (interest) updates.interest = interest;
    if (project?.name) updates.project = project.name;

    await updateLead(phoneNumber, updates);
    return true;
  } catch (err) {
    console.error('❌ Save visit intent error:', err.message);
    return false;
  }
}

function handleLocationRequest(text, name, hasValidName, userId, lang = 'hinglish') {
  const msg = text.toLowerCase();
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJi = maybeName(firstName ? `${firstName} Ji` : '') || (lang === 'english' ? 'there' : 'bhai');

  const isOfficeQuery = /office|head office|main office|company address/i.test(msg);

  if (isOfficeQuery) {
    if (lang === 'english') {
      return `${nameWithJi}, here's our office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
    }
    return `${nameWithJi}, hamara office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}`;
  }

  const projectInMessage = detectProjectFromMessage(text);

  if (projectInMessage) {
    userProjects.set(userId, projectInMessage);
    let reply;
    if (lang === 'english') {
      reply = `${nameWithJi}, here's ${projectInMessage.name}'s location 📍\n`;
    } else {
      reply = `${nameWithJi}, ${projectInMessage.name} ka location 📍\n`;
    }
    if (projectInMessage.link) reply += `${projectInMessage.link}\n`;
    reply += `${projectInMessage.area}`;
    return fixKolurToKolar(reply);
  }

  if (/location|kahan|address|map|bhejo/i.test(msg)) {
    const savedProject = userProjects.get(userId);
    if (savedProject) {
      let reply;
      if (lang === 'english') {
        reply = `${nameWithJi}, here's ${savedProject.name}'s location 📍\n`;
      } else {
        reply = `${nameWithJi}, ${savedProject.name} ka location 📍\n`;
      }
      if (savedProject.link) reply += `${savedProject.link}\n`;
      reply += `${savedProject.area}`;
      return fixKolurToKolar(reply);
    }

    if (lang === 'english') {
      return `${nameWithJi}, which project? Ultimate Heights, Signature Heritage, Paradise, or My City?`;
    }
    return `${nameWithJi}, kaunsa project? Ultimate Heights, Signature Heritage, Paradise ya My City?`;
  }

  return null;
}

function isValidName(name) {
  if (!name) return false;
  const trimmed = name.trim();
  if (!trimmed || trimmed === 'Friend' || trimmed === 'friend') return false;
  if (trimmed.length < 2) return false;
  const emojiRegex = /^[\p{Emoji}\p{Symbol}\p{Punctuation}\s]+$/u;
  if (emojiRegex.test(trimmed)) return false;
  if (!/[a-zA-Z\u0900-\u097F]/.test(trimmed)) return false;
  return true;
}

function extractNameFromMessage(text) {
  const patterns = [
    /(?:my name is|i am|i'm|myself)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/i,
    /(?:mera naam|main hoon|main)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s+(?:hoon|hai)?/i,
    /^([a-zA-Z]+(?:\s+[a-zA-Z]+)?)\s*(?:hoon|hai|here)?$/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const name = match[1].trim();
      const commonWords = ['hi', 'hello', 'hey', 'ok', 'yes', 'no', 'good', 'nice', 'thanks', 'sir', 'madam'];
      if (!commonWords.includes(name.toLowerCase()) && name.length >= 3) {
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      }
    }
  }
  return null;
}

function isResponseComplete(text) {
  if (!text || text.trim().length < 10) return false;
  const trimmed = text.trim();
  if (/,\s*$/.test(trimmed)) return false;
  return true;
}

function getCachedReply(text, name, hasValidName, lang = 'hinglish') {
  const cleaned = text.toLowerCase().trim().replace(/[!?.,]/g, '');
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJiRaw = maybeName(firstName ? `${firstName} Ji` : '');
  const nameWithJi = nameWithJiRaw ? ` ${nameWithJiRaw}` : '';

  const thanksVariants = lang === 'english'
    ? [`You're welcome${nameWithJi}! 😊 Anything else I can help with?`, `No worries${nameWithJi}! Anything else you'd like to ask?`, `Anytime${nameWithJi} 🙂`]
    : [`Welcome${nameWithJi}! 😊 Aur kuch help chahiye?`, `Koi baat nahi${nameWithJi}! Kuch aur puchna hai?`, `Mention not${nameWithJi} 🙂`];

  const byeVariants = lang === 'english'
    ? [`Bye${nameWithJi}! 👋 Feel free to reach out anytime!`, `Take care${nameWithJi}! Contact us anytime 😊`]
    : [`Bye${nameWithJi}! 👋 Kabhi bhi contact karna!`, `Bye${nameWithJi}! Anytime contact karein 😊`];

  const map = {
    "thanks": pick(thanksVariants),
    "thank you": pick(thanksVariants),
    "thnx": pick(thanksVariants),
    "ty": pick(thanksVariants),
    "bye": pick(byeVariants),
    "goodbye": pick(byeVariants),
  };

  return map[cleaned] || null;
}

function handleDateQuestion(text, name, hasValidName, lang = 'hinglish') {
  const msg = text.toLowerCase().trim();
  const firstName = hasValidName ? getFirstName(name) : '';
  const nameWithJiRaw = maybeName(firstName ? `${firstName} Ji` : '');
  const nameWithJi = nameWithJiRaw ? `${nameWithJiRaw}, ` : '';
  const dateInfo = getCurrentDateInfo();

  if (msg === 'date' || msg === 'today' ||
      /^(aaj|ab)\s+(ki\s+)?(date|din|day)/i.test(msg)) {
    if (lang === 'english') return `${nameWithJi}today is ${dateInfo.today} 📅`;
    return `${nameWithJi}aaj ${dateInfo.today} hai 📅`;
  }

  if (/^kal\s+(ki\s+)?(date|din)?$/i.test(msg) || (lang === 'english' && msg === 'tomorrow')) {
    if (lang === 'english') return `${nameWithJi}tomorrow is ${dateInfo.tomorrow} 📅`;
    return `${nameWithJi}kal ${dateInfo.tomorrow} hai 📅`;
  }

  return null;
}

function isPureGreeting(text) {
  const trimmed = text.trim().toLowerCase();
  const greetings = ['hi', 'hii', 'hiii', 'hiiii', 'hello', 'helo', 'hey', 'namaste', 'namaskar', 'hola', 'start', 'shuru', 'begin', 'salam', 'salaam'];
  return greetings.includes(trimmed);
}

async function loadChatHistoryFromDB(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();

    if (messages.length === 0) return { history: [], hasHistory: false };

    messages.reverse();
    const history = [];

    for (const msg of messages) {
      if (!msg.content || msg.content.trim().length === 0) continue;

      const content = msg.content.trim();

      if (msg.direction === 'inbound') {
        history.push({
          role: 'user',
          parts: [{ text: content }]
        });
      } else if (msg.direction === 'outbound') {
        history.push({
          role: 'model',
          parts: [{ text: content }]
        });
      }
    }

    while (history.length > 0 && history[0].role !== 'user') {
      history.shift();
    }

    const cleanHistory = [];
    let lastRole = null;

    for (const item of history) {
      if (!item.parts || item.parts.length === 0 || !item.parts[0].text) continue;

      if (item.role !== lastRole) {
        cleanHistory.push(item);
        lastRole = item.role;
      } else {
        const lastItem = cleanHistory[cleanHistory.length - 1];
        if (lastItem && lastItem.parts && lastItem.parts[0]) {
          lastItem.parts[0].text += '\n' + item.parts[0].text;
        }
      }
    }

    if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
      cleanHistory.pop();
    }

    if (cleanHistory.length === 0) {
      return { history: [], hasHistory: false };
    }

    return { history: cleanHistory, hasHistory: true };
  } catch (err) {
    console.error('❌ Load history error:', err.message);
    return { history: [], hasHistory: false };
  }
}

async function detectProjectFromHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 }).limit(15).lean();

    for (const msg of messages) {
      const project = detectProjectFromMessage(msg.content);
      if (project) return project;
    }
    return null;
  } catch (err) { return null; }
}

// ═══════════════════════════════════════════════════
// 🆕 GET ALL DISCUSSED PROJECTS FROM HISTORY
// ═══════════════════════════════════════════════════
async function getAllDiscussedProjects(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(30)
      .lean();

    const projectsFound = new Map();
    
    for (const msg of messages) {
      const project = detectProjectFromMessage(msg.content);
      if (project) {
        // Store with recency - later messages override earlier
        if (!projectsFound.has(project.name)) {
          projectsFound.set(project.name, project);
        }
      }
    }

    return Array.from(projectsFound.values());
  } catch (err) {
    console.error('❌ Get discussed projects error:', err.message);
    return [];
  }
}

async function findNameInHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber, direction: 'inbound' })
      .sort({ timestamp: 1 }).limit(10).lean();

    for (const msg of messages) {
      const extracted = extractNameFromMessage(msg.content);
      if (extracted) return extracted;
    }

    const conversation = await Conversation.findOne({ phoneNumber }).lean();
    if (conversation?.contactName && isValidName(conversation.contactName)) {
      return conversation.contactName;
    }
    return null;
  } catch (err) { return null; }
}

async function saveMessage({
  phoneNumber, contactName, direction, content,
  waMessageId = '', timestamp = new Date(),
}) {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { phoneNumber },
      {
        lastMessage: content,
        lastMessageTime: timestamp,
        ...(contactName && { contactName }),
        ...(direction === 'inbound' && { $inc: { unreadCount: 1 } }),
      },
      { returnDocument: 'after', upsert: true }
    );

    const newMessage = await Message.create({
      conversationId: conversation._id,
      phoneNumber, direction, type: 'text', content, waMessageId,
      status: direction === 'outbound' ? 'sent' : 'received',
      timestamp,
    });

    return { conversation, newMessage };
  } catch (err) {
    console.error('❌ MongoDB Save Error:', err.message);
    return null;
  }
}

async function sendReply(to, text) {
  try {
    const cleanText = fixKolurToKolar(text);

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to, type: 'text',
      text: { preview_url: false, body: cleanText },
    };

    await axios.post(META_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    console.log(`✅ Sent!`);
    return true;
  } catch (err) {
    const errData = err.response?.data?.error;
    console.error('❌ WhatsApp Send Failed:', errData?.message || err.message);
    return false;
  }
}

// ═══════════════════════════════════════════════════
// 📤 SEND PDF DOCUMENT
// ═══════════════════════════════════════════════════
async function sendPDF(to, pdfUrl, filename, caption = '') {
  try {
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'document',
      document: {
        link: pdfUrl,
        filename: filename,
        ...(caption && { caption })
      }
    };

    await axios.post(META_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    });

    console.log(`📄 PDF sent: ${filename}`);
    return true;
  } catch (err) {
    console.error(`❌ PDF send failed (${filename}):`, err.response?.data?.error?.message || err.message);
    return false;
  }
}

async function sendImage(to, imageUrl, caption = '') {
  try {
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'image',
      image: {
        link: imageUrl,
        ...(caption && { caption })
      }
    };

    await axios.post(META_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    console.log(`📸 Image sent`);
    return true;
  } catch (err) {
    console.error('❌ Image send failed:', err.response?.data?.error?.message || err.message);
    return false;
  }
}

// ═══════════════════════════════════════════════════
// 📦 SEND ALL PROJECT MEDIA (Background)
// ═══════════════════════════════════════════════════
async function sendProjectMediaAsync(phoneNumber, projectName, projectKey, lang = 'hinglish') {
  const media = PROJECT_MEDIA[projectKey];
  if (!media) return;

  console.log(`📤 Starting media send for ${projectName}...`);

  try {
    if (media.photos && media.photos.length > 0) {
      for (let i = 0; i < media.photos.length; i++) {
        await sendImage(phoneNumber, media.photos[i]);
        await wait(1500);
      }
    }

    if (media.brochure) {
      await sendPDF(phoneNumber, media.brochure.url, media.brochure.filename);
      await wait(1500);
    }

    if (media.floorPlan) {
      await sendPDF(phoneNumber, media.floorPlan.url, media.floorPlan.filename);
      await wait(1500);
    }

    if (media.additionalFiles && media.additionalFiles.length > 0) {
      for (const file of media.additionalFiles) {
        await sendPDF(phoneNumber, file.url, file.filename);
        await wait(1500);
      }
    }

    if (media.video && media.video.includes('youtu')) {
      await sendReply(phoneNumber, `🎥 *Video Walkthrough:*\n${media.video}`);
      await wait(1000);
    }

    const followUpMsg = lang === 'english'
      ? `That's the complete details for ${projectName}! Would you like to schedule a site visit? 😊`
      : `Yeh rahi ${projectName} ki complete details! Site visit karna chahenge? 😊`;

    await sendReply(phoneNumber, followUpMsg);

    console.log(`✅ All media sent for ${projectName}`);
  } catch (err) {
    console.error(`❌ Error sending media:`, err.message);
  }
}

// ═══════════════════════════════════════════════════
// ⌨️ TYPING INDICATOR
// ═══════════════════════════════════════════════════
async function markAsReadWithTyping(messageId) {
  if (!messageId) return;
  try {
    await axios.post(META_API_URL, {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId,
      typing_indicator: { type: 'text' }
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 8000,
    });
  } catch (err) {
    // Silent fail
  }
}

// ────────────────────────────────────────────────
// ✅ GEMINI REPLY GENERATOR
// ────────────────────────────────────────────────
async function getGeminiReply(userId, userName, receivedText) {
  const msgCount = (userMessageCount.get(userId) || 0) + 1;
  userMessageCount.set(userId, msgCount);

  const lang = getUserLanguage(userId, receivedText);

  let validName = isValidName(userName);
  let finalName = validName ? userName : '';

  if (!validName && userNames.has(userId)) {
    finalName = userNames.get(userId);
    validName = true;
  }

  if (!validName) {
    const dbName = await findNameInHistory(userId);
    if (dbName) {
      finalName = dbName;
      validName = true;
      userNames.set(userId, dbName);
    }
  }

  if (!validName) {
    const extractedName = extractNameFromMessage(receivedText);
    if (extractedName) {
      finalName = extractedName;
      validName = true;
      userNames.set(userId, extractedName);
    }
  }

  const firstName = validName ? getFirstName(finalName) : '';
  const useNameThisTurn = firstName && Math.random() < 0.3;
  const nameWithJi = useNameThisTurn ? `${firstName} Ji` : '';

  // ═══════════════════════════════════════════════════
  // 🚨 RUDE/ABUSIVE BEHAVIOR CHECK (HIGHEST PRIORITY!)
  // ═══════════════════════════════════════════════════
  if (isRudeOrAbusive(receivedText)) {
    console.log('🚨 Rude/abusive message detected - professional redirect');
    return getRudeResponse(lang, firstName);
  }

  // ═══════════════════════════════════════════════════
  // 🚨 OFF-TOPIC QUESTION CHECK (HIGH PRIORITY!)
  // ═══════════════════════════════════════════════════
  if (isOffTopicQuestion(receivedText)) {
    console.log('🚨 Off-topic question detected - redirect to property');
    return getOffTopicRedirect(lang, firstName);
  }

  if (!userProjects.has(userId)) {
    const historyProject = await detectProjectFromHistory(userId);
    if (historyProject) userProjects.set(userId, historyProject);
  }

  const currentProject = detectProjectFromMessage(receivedText);
  if (currentProject) userProjects.set(userId, currentProject);

  const hasChatInMemory = chatHistories.has(userId);
  let dbHistory = { history: [], hasHistory: false };

  if (!hasChatInMemory) {
    dbHistory = await loadChatHistoryFromDB(userId);
  }

  const isTrulyNewUser = !hasChatInMemory && !dbHistory.hasHistory;
  const isGreeting = isPureGreeting(receivedText);

  // BDM CONSENT CHECK
  const bdmOfferPending = lastVisitSuggestion.get(userId + '_bdmOfferPending');
  if (bdmOfferPending) {
    lastVisitSuggestion.delete(userId + '_bdmOfferPending');

    if (isAffirmativeReply(receivedText)) {
      console.log('🔥 Customer said yes to BDM connect offer');

      const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
      const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

      await saveBDMConnectApproved(userId, finalName || 'Not Provided', project, interest);

      const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
      const confirmEn = [
        `Perfect ${nameStr}! I've shared your number with our BDM, they'll call you very soon 📞`,
        `Great ${nameStr}, our BDM will reach out to you shortly with all the details!`,
      ];
      const confirmHi = [
        `Perfect ${nameStr}! Aapka number BDM ko share kar diya hai, wo jaldi hi call karenge 📞`,
        `Bahut achha ${nameStr}, BDM aapko jaldi hi saari details ke saath call karenge!`,
      ];
      return pickByLang(lang, confirmEn, confirmHi);
    }
  }

  if (isTrulyNewUser && isGreeting) {
    chatHistories.set(userId, model.startChat({ history: [] }));
    userStages.set(userId, 'welcome');
    return getWelcomeMessage(validName, finalName, lang);
  }

  if (isTrulyNewUser && !isGreeting) {
    const propertyType = detectPropertyTypeFromMessage(receivedText);

    if (propertyType) {
      chatHistories.set(userId, model.startChat({ history: [] }));
      userStages.set(userId, 'property_type');

      const response = getPropertyWelcome(propertyType, firstName, lang);
      if (response) return fixKolurToKolar(response);
    }
  }

  const dateInfo = getCurrentDateInfo();

  if (/price|budget|kitna|kimat|cost|rate|paisa|paise|mehenga|sasta/i.test(receivedText.toLowerCase())) {
    return getPriceReply(receivedText, finalName, validName, userId, lang);
  }

  // DETAILS REQUEST
  const isDetailsRequest = /\b(details|detail|brochure|photos?|pictures?|images?|video|walkthrough|documents?|dikhao|dikhaao|bhejo|bhej do|send karo|share karo|media|complete details|full details|pdf|images bhejo|photo bhejo|brochure bhejo|floor plan|floorplan)\b/i.test(receivedText);

if (isDetailsRequest) {
    const detectedProjectInMsg = detectProjectFromMessage(receivedText);
    const savedProject = userProjects.get(userId);
    const historyProject = await detectProjectFromHistory(userId);
    
    // 🆕 NEW: Get ALL projects discussed in conversation history
    const discussedProjects = await getAllDiscussedProjects(userId);
    
    // Case 1: User mentioned specific project in current message
    if (detectedProjectInMsg) {
      const projectKey = detectedProjectInMsg.name.toLowerCase();
      const media = PROJECT_MEDIA[projectKey];
      
      if (media) {
        userProjects.set(userId, detectedProjectInMsg);
        
        console.log(`📤 Details requested for: ${detectedProjectInMsg.name} (from current message)`);
        
        sendProjectMediaAsync(userId, detectedProjectInMsg.name, projectKey, lang)
          .catch(err => console.error('Media send error:', err));

        const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
        const quickRepliesEn = [
          `Sure ${nameStr}! Sending ${detectedProjectInMsg.name} details right away 📤`,
          `${nameStr}, sharing ${detectedProjectInMsg.name} details now, please wait 🙌`,
        ];
        const quickReplies = [
          `Bilkul ${nameStr}! ${detectedProjectInMsg.name} ki details bhej raha hu abhi 📤`,
          `${nameStr}, ${detectedProjectInMsg.name} ki saari details share kar raha hu, ek minute 🙌`,
        ];

        return pickByLang(lang, quickRepliesEn, quickReplies);
      }
    }
    
    // Case 2: Multiple projects discussed - ASK which one
    if (discussedProjects.length > 1) {
      console.log(`❓ Multiple projects discussed (${discussedProjects.length}), asking user to choose`);
      
      const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
      const projectList = discussedProjects.map(p => `• *${p.name}*`).join('\n');
      
      if (lang === 'english') {
        return `${nameStr}, we discussed multiple projects. Which one's details would you like?\n\n${projectList}`;
      }
      return `${nameStr}, humne kuch projects discuss kiye. Kaunse ki details chahiye?\n\n${projectList}`;
    }
    
    // Case 3: Only one project in context (saved or history)
    const finalProject = savedProject || historyProject;
    
    if (finalProject) {
      const projectKey = finalProject.name.toLowerCase();
      const media = PROJECT_MEDIA[projectKey];

      if (media) {
        userProjects.set(userId, finalProject);
        
        console.log(`📤 Details requested for: ${finalProject.name} (from context)`);
        
        sendProjectMediaAsync(userId, finalProject.name, projectKey, lang)
          .catch(err => console.error('Media send error:', err));

        const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
        const quickRepliesEn = [
          `Sure ${nameStr}! Sending ${finalProject.name} details right away 📤`,
          `${nameStr}, sharing ${finalProject.name} details now, please wait 🙌`,
        ];
        const quickReplies = [
          `Bilkul ${nameStr}! ${finalProject.name} ki details bhej raha hu abhi 📤`,
          `${nameStr}, ${finalProject.name} ki saari details share kar raha hu, ek minute 🙌`,
        ];

        return pickByLang(lang, quickRepliesEn, quickReplies);
      }
    }
    
    // Case 4: No project detected - ask user
    return lang === 'english'
      ? `${nameWithJi ? nameWithJi + ', ' : ''}which project's details would you like? Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
      : `${nameWithJi ? nameWithJi + ', ' : ''}kaunse project ki details chahiye? Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`;
}

  const askingTime = lastVisitSuggestion.get(userId + '_askingTime');
  if (askingTime && extractTime(receivedText)) {
    let time = extractTime(receivedText);
    let dayInfo = lastVisitSuggestion.get(userId + '_savedDay');
    let project = userProjects.get(userId);

    if (!project) project = await detectProjectFromHistory(userId);
    let interest = await getUserInterestFromHistory(userId);

    await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);

    lastVisitSuggestion.delete(userId + '_askingDate');
    lastVisitSuggestion.delete(userId + '_askingTime');
    lastVisitSuggestion.delete(userId + '_savedDay');
    lastVisitSuggestion.delete(userId + '_prompted');

    return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
  }

  const askingDate = lastVisitSuggestion.get(userId + '_askingDate');
  if (askingDate && (extractDay(receivedText) || /weekend|weekday/i.test(receivedText))) {
    let dayInfo = extractDay(receivedText);

    if (!dayInfo && /weekend/i.test(receivedText)) {
      dayInfo = { day: 'Sunday', date: dateInfo.upcomingSunday };
    }

    if (dayInfo) {
      lastVisitSuggestion.set(userId + '_savedDay', dayInfo);
      lastVisitSuggestion.set(userId + '_askingTime', true);
      lastVisitSuggestion.delete(userId + '_askingDate');

      const smartDate = getSmartVisitDate(dayInfo.day);
      const project = userProjects.get(userId) || await detectProjectFromHistory(userId);

      await updateLead(userId, {
        visitDate: smartDate ? smartDate.dateFormatted : (dayInfo.date || dayInfo.day),
        status: '🟢 Visit Interested',
        ...(project?.name && { project: project.name })
      });

      const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
      return buildTimeAskMessage(nameStr, dayInfo, lang);
    }
  }

  if (isVisitRequestOnly(receivedText, userId)) {
    const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');

    const project = userProjects.get(userId) || await detectProjectFromHistory(userId);
    const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);
    await saveVisitIntent(userId, finalName || 'Not Provided', project, interest);

    lastVisitSuggestion.set(userId + '_prompted', true);
    lastVisitSuggestion.set(userId + '_askingDate', true);

    const dayAskVariantsEn = [
      `Sure ${nameStr}! Which day works better - weekday or weekend?`,
      `${nameStr}, absolutely! When would you like to come - weekday or weekend?`,
    ];
    const dayAskVariants = [
      `Bilkul ${nameStr}! Kaunsa din convenient hai - weekday ya weekend?`,
      `${nameStr}, zaroor! Kab aana chahenge - weekday ya weekend mein?`,
    ];
    return pickByLang(lang, dayAskVariantsEn, dayAskVariants);
  }

  if (isSiteVisitConfirmation(receivedText, userId)) {
    let time = extractTime(receivedText);
    let dayInfo = extractDay(receivedText);
    let project = userProjects.get(userId);

    if (!time || !dayInfo || !project) {
      const historyData = await extractVisitDetailsFromHistory(userId);
      if (!time && historyData.time) time = historyData.time;
      if (!dayInfo && historyData.dayInfo) dayInfo = historyData.dayInfo;
      if (!project) {
        project = await detectProjectFromHistory(userId);
        if (project) userProjects.set(userId, project);
      }
    }

    let interest = detectUserInterest(receivedText);
    if (!interest) interest = await getUserInterestFromHistory(userId);

    await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);
    return buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo, lang);
  }

  if (isUserExploring(receivedText)) {
    lastVisitSuggestion.set(userId, Date.now());
    const nameStr = nameWithJi || (lang === 'english' ? 'there' : 'bhai');
    const exploringVariantsEn = [
      `No worries ${nameStr} 😊 Take your time to decide. We're here whenever you're ready!`,
      `Of course ${nameStr}, decide at your own pace. Feel free to ask if you have any doubts!`,
    ];
    const exploringVariants = [
      `Koi baat nahi ${nameStr} 😊 Aap achhi tarah decide karo. Jab bhi ready ho, hum yahin hain!`,
      `Bilkul ${nameStr}, apne time se decide karo. Koi bhi doubt ho to bata dena!`,
    ];
    return pickByLang(lang, exploringVariantsEn, exploringVariants);
  }

  if (/location|kahan|address|map|bhejo|office/i.test(receivedText.toLowerCase())) {
    const locationReply = handleLocationRequest(receivedText, finalName, validName, userId, lang);
    if (locationReply) return locationReply;
  }

  const dateReply = handleDateQuestion(receivedText, finalName, validName, lang);
  if (dateReply) return dateReply;

  const cached = getCachedReply(receivedText, finalName, validName, lang);
  if (cached) return cached;

  const propertyType = detectPropertyTypeFromMessage(receivedText);
  const hasOnlyPropertyType = propertyType && receivedText.trim().split(/\s+/).length <= 4;

  if (hasOnlyPropertyType && !userProjects.get(userId)) {
    const response = getPropertyWelcome(propertyType, firstName, lang);
    if (response) return fixKolurToKolar(response);
  }

  const inventoryKeywords = /available|kaunse|inventory|sqft|size|dikhao/i;
  const requestedSqft = extractSqft(receivedText);
  const isInventoryQuery = inventoryKeywords.test(receivedText) || !!requestedSqft;

  let inventoryContext = '';

  if (isInventoryQuery) {
    const savedProject = userProjects.get(userId);
    const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);

    let relevantUnits = [];
    if (savedProject) relevantUnits = await getInventoryByProject(savedProject.name);
    if (relevantUnits.length === 0 && interest) relevantUnits = await getInventoryByType(interest);

    if (relevantUnits.length > 0) {
      inventoryContext = `\n\nAvailable units${savedProject ? ' in ' + savedProject.name : ''}:\n${formatInventoryForAI(relevantUnits, 8)}`;
    }

    if (requestedSqft) {
      const { hasMatchInCurrent, alternatives } = await findMatchingUnitsAcrossProjects(
        requestedSqft,
        relevantUnits,
        savedProject?.name
      );

      if (!hasMatchInCurrent && alternatives.length > 0) {
        inventoryContext += `\n\nCustomer wants approx ${requestedSqft} sqft. Closest matching units across projects:\n${formatInventoryForAI(alternatives, 5)}\n\nName the alternate project and size explicitly.`;
      }
    }
  }

  const fallback = lang === 'english'
    ? (nameWithJi ? `${nameWithJi}, give me a second 🙏` : `Give me a second 🙏`)
    : (nameWithJi ? `${nameWithJi}, ek second dekh raha hu 🙏` : `Ek second dekh raha hu 🙏`);

  try {
    let chat = chatHistories.get(userId);

    if (!chat) {
      try {
        if (dbHistory.hasHistory && dbHistory.history.length > 0) {
          chat = model.startChat({ history: dbHistory.history });
        } else {
          chat = model.startChat({ history: [] });
        }
      } catch (historyErr) {
        chat = model.startChat({ history: [] });
      }
      chatHistories.set(userId, chat);
      userStages.set(userId, 'ongoing');
    }

    const savedProject = userProjects.get(userId);
    const projectLink = savedProject?.link || '';
    const projectPricing = savedProject ? PROJECT_PRICING[savedProject.name.toLowerCase()] : null;
    const currentDate = getCurrentDateInfo();

    const langInstruction = lang === 'english'
      ? `LANGUAGE: Reply in English only.`
      : `LANGUAGE: Reply in natural Hinglish.`;

    const nameUsageInstruction = useNameThisTurn
      ? `You may address them as "${nameWithJi}" if it fits.`
      : `Do NOT use the customer's name in this reply.`;

    const prompt = `User: "${receivedText}"
${langInstruction}
Customer Name: ${firstName || 'Friend'}
${nameUsageInstruction}
Project Discussed: ${savedProject ? savedProject.name + ' (' + savedProject.area + ')' : 'None yet'}
${projectLink ? 'Project Location Link: ' + projectLink : ''}
${projectPricing ? 'Approx Price Range: ' + projectPricing.range : ''}

📅 DATES (USE EXACT - DO NOT CALCULATE):
Today: ${currentDate.today}
Tomorrow: ${currentDate.tomorrow}
Upcoming Sunday: ${currentDate.upcomingSunday}
Upcoming Saturday: ${currentDate.upcomingSaturday}

${inventoryContext}

CRITICAL RULES:
1. ONLY discuss property/real estate topics. NEVER answer questions about team size, employees, company internals, personal chit-chat.
2. NEVER introduce yourself with any name.
3. Reply in 2-3 lines maximum.
4. If asked LOCATION: send actual link ${projectLink || ''}
5. If asked PRICE: mention negotiable range, offer BDM number-share for queries.
6. Use exact dates from above.
7. If off-topic question, politely redirect to property discussion.`;

    console.log('📝 Calling Gemini 2.5 Flash...');
    const startTime = Date.now();

    const result = await chat.sendMessage(prompt);
    const elapsed = Date.now() - startTime;
    console.log(`⚡ Response in ${elapsed}ms`);

    let text = '';

    try {
      const response = result.response;

      if (!response || !response.candidates || response.candidates.length === 0) {
        chatHistories.delete(userId);
        text = lang === 'english'
          ? `${nameWithJi ? nameWithJi + ', ' : ''}could you tell me a bit more? 😊`
          : `${nameWithJi ? nameWithJi + ', ' : ''}thoda detail me batao? 😊`;
      }
      else if (!response.candidates[0].content || !response.candidates[0].content.parts) {
        chatHistories.delete(userId);
        text = lang === 'english'
          ? `${nameWithJi ? nameWithJi + ', ' : ''}could you say that again please? 🙏`
          : `${nameWithJi ? nameWithJi + ', ' : ''}dobara batayenge please? 🙏`;
      }
      else if (response.candidates[0].content.parts.length === 0) {
        chatHistories.delete(userId);
        text = lang === 'english'
          ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know? 😊`
          : `${nameWithJi ? nameWithJi + ', ' : ''}kya jaanna chahte ho? 😊`;
      }
      else {
        text = response.candidates[0].content.parts[0].text?.trim() || '';
      }
    } catch (parseErr) {
      chatHistories.delete(userId);
      text = '';
    }

    if (!text || text.length < 10) {
      text = lang === 'english'
        ? `${nameWithJi ? nameWithJi + ', ' : ''}what would you like to know specifically? 😊`
        : `${nameWithJi ? nameWithJi + ', ' : ''}kya specific jaanna chahte ho? 😊`;
    }

    text = fixKolurToKolar(text);

    if (/site visit|visit ke liye|milne aayenge|visit karna|dekhna chahenge|book a visit|visit today|visit tomorrow/i.test(text)) {
      lastVisitSuggestion.set(userId + '_prompted', true);
    }

    if (/\bbdm\b/i.test(text) && /[?？]/.test(text)) {
      lastVisitSuggestion.set(userId + '_bdmOfferPending', true);
    }

    return text;

  } catch (err) {
    console.error('❌ Vertex AI Error:', err.message);

    if (err.message.includes('SAFETY') ||
        err.message.includes('candidate') ||
        err.message.includes('parts field') ||
        err.message.includes('INVALID_ARGUMENT')) {
      chatHistories.delete(userId);
      userStages.delete(userId);
    }

    if (err.message.includes('429') || err.message.includes('quota')) {
      return lang === 'english'
        ? (nameWithJi ? `${nameWithJi}, give me one second please 🙏` : `One second please 🙏`)
        : (nameWithJi ? `${nameWithJi}, ek second dijiye 🙏` : `Ek second 🙏`);
    }

    if (/price|budget|kitna|kimat|cost|rate|paisa|paise/i.test(receivedText)) {
      return getPriceReply(receivedText, finalName, validName, userId, lang);
    }

    return fallback;
  }
}

// ────────────────────────────────────────────────
// DEBUG ENDPOINTS
// ────────────────────────────────────────────────
exports.clearChat = (req, res) => {
  const { phone } = req.params;
  chatHistories.delete(phone);
  userStages.delete(phone);
  userNames.delete(phone);
  userProjects.delete(phone);
  userMessageCount.delete(phone);
  userLanguagePref.delete(phone);
  lastVisitSuggestion.delete(phone);
  lastVisitSuggestion.delete(phone + '_prompted');
  lastVisitSuggestion.delete(phone + '_askingDate');
  lastVisitSuggestion.delete(phone + '_askingTime');
  lastVisitSuggestion.delete(phone + '_savedDay');
  lastVisitSuggestion.delete(phone + '_bdmOfferPending');
  res.json({ success: true, message: `Cleared: ${phone}` });
};

exports.clearAllChats = (req, res) => {
  const count = chatHistories.size;
  chatHistories.clear();
  userStages.clear();
  userNames.clear();
  userProjects.clear();
  userMessageCount.clear();
  userLanguagePref.clear();
  lastVisitSuggestion.clear();
  res.json({ success: true, message: `Cleared ${count} sessions` });
};

// ═══════════════════════════════════════════════════
// ✅ MAIN WEBHOOK HANDLER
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

// Log status updates for debugging (failed document sends etc.)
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

    console.log(`\n========== INCOMING ==========`);
    console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
    console.log(`💬 "${receivedText}"`);

    if (!receivedText || !phoneNumber) return;

    markAsReadWithTyping(messageId).catch(() => {});

    const [inboundSaved] = await Promise.all([
      saveMessage({
        phoneNumber, contactName: userName,
        direction: 'inbound', content: receivedText,
        waMessageId: messageId, timestamp: msgTimestamp,
      }),
      createNewLead(phoneNumber, userName, receivedText)
    ]);

    if (inboundSaved && io) {
      io.emit('new_message', {
        conversation: inboundSaved.conversation,
        message: inboundSaved.newMessage,
      });
    }

    const detectedInterest = detectUserInterest(receivedText);
    const detectedProject = detectProjectFromMessage(receivedText);
    const detectedBudget = extractBudget(receivedText);
    const extractedName = extractNameFromMessage(receivedText);

    const updates = {};
    if (userName && userName !== 'Friend' && isValidName(userName)) {
      updates.name = userName;
    } else if (extractedName) {
      updates.name = extractedName;
    }
    if (detectedInterest) updates.interest = detectedInterest;
    if (detectedProject) updates.project = detectedProject.name;
    if (detectedBudget) updates.budget = detectedBudget;

    if (Object.keys(updates).length > 0) {
      updateLead(phoneNumber, updates).catch(err => console.error('Update error:', err));
    }
    autoUpdateStatus(phoneNumber).catch(err => console.error('Status error:', err));

    console.log('🤖 Generating reply...');
    const reply = await getGeminiReply(phoneNumber, userName, receivedText);

    const replyParts = Array.isArray(reply) ? reply : [reply];
    const combinedTextForDetection = replyParts.join('\n');

    let anySent = false;

    for (const part of replyParts) {
      const delayMs = humanDelayMs(part);
      await wait(delayMs);

      const sent = await sendReply(phoneNumber, part);
      if (sent) {
        anySent = true;
        saveMessage({
          phoneNumber, direction: 'outbound',
          content: part, timestamp: new Date(),
        }).then(outboundSaved => {
          if (outboundSaved && io) {
            io.emit('new_message', {
              conversation: outboundSaved.conversation,
              message: outboundSaved.newMessage,
            });
          }
        }).catch(err => console.error('Save error:', err));
      }
    }

    if (anySent) {
      const visitDetails = extractVisitFromBotReply(combinedTextForDetection);

      if (visitDetails.isConfirmation) {
        console.log('🎯 Bot confirmed site visit - AUTO updating sheet!');

        const sheetUpdates = {
          status: '✅ Site Visit Scheduled'
        };

        if (userName && userName !== 'Friend' && isValidName(userName)) {
          sheetUpdates.name = userName;
        }

        if (visitDetails.fullDate) {
          sheetUpdates.visitDate = visitDetails.fullDate;
        } else if (visitDetails.day) {
          const smartDate = getSmartVisitDate(visitDetails.day);
          if (smartDate) {
            sheetUpdates.visitDate = smartDate.dateFormatted;
          } else {
            sheetUpdates.visitDate = visitDetails.day;
          }
        } else if (visitDetails.date) {
          sheetUpdates.visitDate = visitDetails.date;
        }

        if (visitDetails.time) sheetUpdates.visitTime = visitDetails.time;
        if (visitDetails.project) sheetUpdates.project = visitDetails.project;
        if (visitDetails.bookingTime) sheetUpdates.notes = `Booked on: ${visitDetails.bookingTime}`;

        const interest = detectUserInterest(receivedText) ||
                         await getUserInterestFromHistory(phoneNumber);
        if (interest) sheetUpdates.interest = interest;

        updateLead(phoneNumber, sheetUpdates).then(() => {
          console.log('✅ SITE VISIT SAVED TO SHEET AUTOMATICALLY!');
        }).catch(err => {
          console.error('❌ Failed to auto-update sheet:', err.message);
        });
      }
    }

    console.log('========== DONE ==========\n');

  } catch (error) {
    console.error('❌ Webhook Error:', error.message);
  }
};

// ────────────────────────────────────────────────
// TEST CONNECTIONS
// ────────────────────────────────────────────────
(async () => {
  console.log('\n🧪 Testing Google Sheet connection...');
  await testConnection();
  await testInventoryConnection();
})();

// ────────────────────────────────────────────────
// AUTO CHECK COLD LEADS
// ────────────────────────────────────────────────
setInterval(async () => {
  console.log('🔄 Running cold lead check...');
  await markColdLeads();
}, 60 * 60 * 1000);

// ────────────────────────────────────────────────
// 🔄 KEEP-ALIVE PING (For Render Free Plan)
// ────────────────────────────────────────────────
const RENDER_URL = process.env.RENDER_URL;

if (RENDER_URL) {
  setInterval(async () => {
    try {
      await axios.get(RENDER_URL, { timeout: 10000 });
      console.log('🔄 Keep-alive ping successful');
    } catch (err) {
      console.log('🔄 Keep-alive ping failed');
    }
  }, 10 * 60 * 1000);
}

// ────────────────────────────────────────────────
// STARTUP LOGS
// ────────────────────────────────────────────────
const startupDate = getCurrentDateInfo();
console.log('\n====================================');
console.log('✅ Webhook Controller Loaded!');
console.log(`📅 Server Date: ${startupDate.today}`);
console.log(`⏰ Server Time: ${startupDate.time} IST`);
console.log(`🤖 AI Provider:     Vertex AI (₹28,321 Cloud Credit)`);
console.log(`🎯 Model:           gemini-2.5-flash ⭐`);
console.log(`📍 Region:          asia-south1 (Mumbai) ⚡`);
console.log(`🚨 Off-Topic Filter: ENABLED ✅ NEW!`);
console.log(`🚨 Rude Behavior:    Auto Professional Redirect ✅ NEW!`);
console.log(`👤 Name Format:     [FirstName] Ji (throttled ~30%)`);
console.log(`💰 Price:           Real prices, negotiable, BDM shares details`);
console.log(`🔄 Auto Sheet:      Bot Confirmation Detection ✅`);
console.log(`📆 Smart Date:      Day → Actual Date with Year ✅`);
console.log(`⏱️ Booking Time:    Auto-tracked ✅`);
console.log(`💬 Natural Feel:    Typing indicator + human delay ✅`);
console.log(`🌐 Language Mirror: English ↔ Hinglish auto-detect ✅`);
console.log(`🔥 Hot Lead Status: BDM connect approval → sheet flag ✅`);
console.log(`📁 Project Media:   Google Drive PDFs auto-send ✅`);
console.log(`🔄 Keep-Alive:      ${RENDER_URL ? 'Enabled' : 'Disabled'}`);
console.log(`📞 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID ? 'SET ✅' : 'MISSING ❌'}`);
console.log(`🔐 ACCESS_TOKEN:    ${ACCESS_TOKEN ? 'SET ✅' : 'MISSING ❌'}`);
console.log(`🔒 VERIFY_TOKEN:    ${VERIFY_TOKEN}`);
console.log('====================================\n');