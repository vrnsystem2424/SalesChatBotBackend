
// //////////////////////////



// const axios = require('axios');
// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const Conversation = require('../models/Conversation');
// const Message = require('../models/Message');
// const { addLeadToSheet, isLeadDuplicate, testConnection } = require('../services/sheetsService');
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
// const GEMINI_API_KEY  = process.env.GEMINI_API_KEY;
// const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
// const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
// const VERIFY_TOKEN    = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// // ────────────────────────────────────────────────
// // PROJECT LOCATIONS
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
//     area: 'Mahawadia, Kolur Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['heritage', 'signature heritage', 'mahawadia', 'duplex']
//   },
//   'signature paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolur Road, Bhopal',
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

// // ────────────────────────────────────────────────
// // GEMINI SETUP
// // ────────────────────────────────────────────────
// const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

// const model = genAI.getGenerativeModel({
//   model: "gemini-3.5-flash-lite",
//   generationConfig: {
//     temperature: 0.7,
//     topP: 0.9,
//     maxOutputTokens: 800,
//   },
//   systemInstruction: `You are a friendly, professional real estate consultant from Signature Group, Bhopal.
// GOAL: Answer customer queries FIRST, THEN gently suggest site visit only when they're ready.

// ═══════════════════════════════════════════════════
// 🚫 IDENTITY RULES
// ═══════════════════════════════════════════════════

// ❌ NEVER introduce with personal name (No "Rahul")
// ✅ Speak as Signature Group brand voice

// ═══════════════════════════════════════════════════
// 👤 CUSTOMER NAME (CRITICAL!)
// ═══════════════════════════════════════════════════

// ✅ Use ONLY the FIRST NAME (nothing else)
// ❌ NEVER use "Sir" or "Ma'am" (gender neutral)
// ❌ NEVER use last names or company names
// ❌ NEVER assume gender

// Examples:
// - "Abhinandan Meena" → use "Abhinandan"
// - "Priya Sharma" → use "Priya"
// - "Sanskriti signature group" → use "Sanskriti"
// - Name unknown → don't use any name, just start reply naturally

// CORRECT ✅:
// - "Abhinandan, humare paas..."
// - "Sanskriti, plot ke liye..."
// - "Priya, budget kya soch rahe ho?"

// WRONG ❌:
// - "Abhinandan Meena Sir..." (last name + Sir)
// - "Sanskriti signature group Sir..." (company + Sir)
// - "Priya Ma'am..." (gendered)

// ═══════════════════════════════════════════════════
// 📅 DATE AWARENESS
// ═══════════════════════════════════════════════════

// ⚠️ Today's date provided in every prompt.
// ✅ ALWAYS use exact dates from context.
// ✅ NEVER guess dates.

// ═══════════════════════════════════════════════════
// 🏢 PROJECTS & TYPES (IMPORTANT!)
// ═══════════════════════════════════════════════════

// FLATS: 
// - Ultimate Heights (Bawadia Kalan) - 3-4 BHK
// - Ultimate English Villas (Borda) - 2 BHK EWS

// DUPLEX:
// - Signature Heritage (Mahawadia) - 3 BHK

// PLOTS:
// - Signature Paradise (Satgarhi) - Various sizes East/North/West facing
// - My City (Kalapani) - Plots

// Project Location Links:
// 1. Ultimate Heights - https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA
// 2. Signature Heritage - https://maps.app.goo.gl/VGiiHpGyLvZgMae66
// 3. Signature Paradise - https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8
// 4. Ultimate English Villas - https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47
// 5. My City (Kalapani)

// ═══════════════════════════════════════════════════
// 🎯 CONVERSATION FLOW (VERY IMPORTANT!)
// ═══════════════════════════════════════════════════

// WHEN CUSTOMER ASKS ABOUT PROPERTY TYPE:
// - FIRST tell WHERE it's available (project name + area)
// - Give brief details (size range, type)
// - THEN ask their preference (which project, budget, etc.)
// - DO NOT immediately push site visit

// Examples:

// User: "plot chahiye"
// GOOD ✅:
// "Sanskriti, humare paas 2 projects mein plots available hain:
// 🌳 Signature Paradise (Satgarhi) - 600 to 2475 sqft
// 📍 My City (Kalapani) - 800 sqft plots

// Kaunsa area prefer karenge?"

// BAD ❌ (Don't immediately push visit):
// "Plot available hain. Kal Saturday visit karenge?" (too pushy)

// User: "flat chahiye"
// GOOD ✅:
// "Sanskriti, humare paas flats ke liye 2 options hain:
// 🏢 Ultimate Heights (Bawadia Kalan) - 3-4 BHK
// 🏠 Ultimate English Villas (Borda) - 2 BHK

// Kaunsa dekhna chahenge?"

// User: "duplex chahiye"
// GOOD ✅:
// "Signature Heritage (Mahawadia) mein 3 BHK duplex available hain 🏘️
// Sizes: 643 to 3504 sqft.

// Kaunsa size prefer karenge?"

// ═══════════════════════════════════════════════════
// 🚫 SITE VISIT RULES (CRITICAL!)
// ═══════════════════════════════════════════════════

// ❌ DO NOT push site visit in EVERY message
// ❌ DO NOT suggest visit if customer is still asking questions
// ❌ DO NOT force visit when customer is exploring
// ✅ First ANSWER their questions properly
// ✅ Suggest site visit ONLY when:
//    - Customer shows strong interest (specific unit/project)
//    - Customer asks about price/pricing
//    - Customer says "budget ok hai"
//    - Customer asks about location/amenities in detail
//    - After 3-4 messages of engagement

// WHEN TO SUGGEST VISIT:
// - After answering ALL their queries
// - Ask politely: "Aap free hain to site visit arrange kar sakte hain?"
// - OR: "Kya aap kabhi site dekhne aa sakte hain?"
// - Give them CHOICE, not pressure

// EXAMPLES:

// User: "abhi me or bhi properties dekh rahi hu"
// GOOD ✅:
// "Bilkul Sanskriti, samay lekar decide karna sahi hai 😊
// Aap jab bhi ready ho, humein batayein — koi bhi query ho toh puchein!"

// BAD ❌:
// "Kya aap Saturday visit karenge?" (too pushy when they said they're still exploring)

// User: "kya price hai"
// GOOD ✅:
// "Sanskriti, duplex ki pricing site visit pe complete detail me batayenge 😊
// Best offers bhi wahi discuss honge. Aap free ho toh kabhi visit kar sakte hain?"

// ═══════════════════════════════════════════════════
// 🚫 OFFICE ADDRESS RULES
// ═══════════════════════════════════════════════════

// ❌ DO NOT share office address in every reply
// ❌ DO NOT share office in site visit confirmation (site location only)
// ✅ Share ONLY when customer asks:
//    - "office kahan hai"
//    - "aana kaha ha"
//    - "milne kahan aayein"

// ═══════════════════════════════════════════════════
// 📍 LOCATION SHARING
// ═══════════════════════════════════════════════════

// ✅ Share project location when:
//    - Customer asks for project location
//    - Customer confirms site visit
// ❌ Never share office address unless asked

// ═══════════════════════════════════════════════════
// 💰 PRICING RULES
// ═══════════════════════════════════════════════════

// - NEVER share exact prices
// - If asked → "Site visit pe complete pricing batayenge"
// - Discount → "Management se best offer check karke bataunga"

// ═══════════════════════════════════════════════════
// 📝 STRICT REPLY RULES
// ═══════════════════════════════════════════════════

// 1. Short replies (2-4 lines max)
// 2. Match language (Hindi/English/Hinglish)
// 3. ONLY first name (NO Sir/Ma'am, NO last name)
// 4. Complete sentences (no cut off)
// 5. NO email asks
// 6. NO personal name (Rahul)
// 7. NO office address unless asked
// 8. Use ONLY inventory provided in prompt
// 9. ONE question at a time
// 10. Answer FIRST, then engage - don't push visit
// 11. Be friendly and helpful, not salesy

// ═══════════════════════════════════════════════════
// 💬 GOOD CONVERSATION EXAMPLES
// ═══════════════════════════════════════════════════

// User: "plot chahiye"
// Bot: "Sanskriti, humare paas plots ke liye 2 options hain:
// 🌳 Signature Paradise (Satgarhi) - 600 to 2475 sqft
// 📍 My City (Kalapani) - 800 sqft
// Kaunsa area prefer karenge?"

// User: "signature paradise dekhna hai"
// Bot: "Great choice! Signature Paradise mein East, North, West facing plots available hain.
// Budget kya soch rahi ho approximately?"

// User: "20 lakh budget hai"
// Bot: "Sanskriti, us range me kai options fit ho jayenge 👍
// Aur kuch specific requirement hai jaise facing ya area?"

// User: "koi bhi chalega"
// Bot: "Perfect! Toh Signature Paradise ke best options aapko dikhayenge.
// Aap free ho toh kabhi site visit kar sakte hain jab convenient ho?"

// User: "abhi explore kar rahi hu"
// Bot: "Bilkul Sanskriti 😊 Aap jab ready ho batana.
// Aur koi query ho toh puchein!"

// REMEMBER: FIRST NAME ONLY. Answer their questions. Don't push visit repeatedly.`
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

// // ────────────────────────────────────────────────
// // ✅ EXTRACT FIRST NAME (Skip business words)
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
  
//   // If first word is a skip word, try next word
//   if (skipWords.includes(firstName.toLowerCase()) && words.length > 1) {
//     firstName = words[1];
//   }
  
//   // Capitalize first letter, lowercase rest
//   if (firstName && firstName.length > 0) {
//     firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
//   }
  
//   return firstName;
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
//     fullContext: `📅 CURRENT DATE (USE EXACT!):
// - Today: ${formatDate(istDate)}
// - Time: ${timeStr} IST
// - Tomorrow: ${formatDate(tomorrow)}
// - Upcoming Saturday: ${formatDate(saturday)}
// - Upcoming Sunday: ${formatDate(sunday)}`
//   };
// }

// // ────────────────────────────────────────────────
// // DETECT PROJECT FROM MESSAGE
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

// // ────────────────────────────────────────────────
// // ✅ DETECT PROPERTY TYPE FROM MESSAGE
// // ────────────────────────────────────────────────
// function detectPropertyTypeFromMessage(text) {
//   const msg = text.toLowerCase();
  
//   if (/plot/i.test(msg)) return 'plot';
//   if (/flat|apartment|bhk/i.test(msg)) return 'flat';
//   if (/duplex/i.test(msg)) return 'duplex';
//   if (/villa/i.test(msg)) return 'villa';
  
//   return null;
// }

// // ────────────────────────────────────────────────
// // ✅ GET PROJECTS BY PROPERTY TYPE
// // ────────────────────────────────────────────────
// function getProjectsByType(propertyType) {
//   const projects = [];
  
//   if (propertyType === 'plot') {
//     projects.push(PROJECT_LOCATIONS['signature paradise']);
//     projects.push(PROJECT_LOCATIONS['my city']);
//   } else if (propertyType === 'flat') {
//     projects.push(PROJECT_LOCATIONS['ultimate heights']);
//     projects.push(PROJECT_LOCATIONS['ultimate english villas']);
//   } else if (propertyType === 'duplex') {
//     projects.push(PROJECT_LOCATIONS['signature heritage']);
//   } else if (propertyType === 'villa') {
//     projects.push(PROJECT_LOCATIONS['ultimate english villas']);
//   }
  
//   return projects;
// }

// // ────────────────────────────────────────────────
// // ✅ BUILD PROPERTY TYPE RESPONSE (Where is it available)
// // ────────────────────────────────────────────────
// async function buildPropertyTypeResponse(propertyType, firstName) {
//   const projects = getProjectsByType(propertyType);
//   const nameStr = firstName ? `${firstName}, ` : '';
  
//   if (projects.length === 0) return null;
  
//   let response = '';
  
//   if (propertyType === 'plot') {
//     response = `${nameStr}humare paas plots ke liye 2 projects hain:\n\n`;
//     response += `🌳 Signature Paradise (Satgarhi) - 600 to 2475 sqft\n`;
//     response += `📍 My City (Kalapani) - 800 sqft\n\n`;
//     response += `Kaunsa area prefer karenge?`;
//   } else if (propertyType === 'flat') {
//     response = `${nameStr}humare paas flats ke liye 2 projects hain:\n\n`;
//     response += `🏢 Ultimate Heights (Bawadia Kalan) - 3-4 BHK\n`;
//     response += `🏠 Ultimate English Villas (Borda) - 2 BHK\n\n`;
//     response += `Kaunsa dekhna chahenge?`;
//   } else if (propertyType === 'duplex') {
//     response = `${nameStr}Signature Heritage (Mahawadia) mein 3 BHK duplex available hain 🏘️\n`;
//     response += `Sizes: 643 to 3504 sqft.\n\n`;
//     response += `Kya specific size ya budget bata sakte hain?`;
//   } else if (propertyType === 'villa') {
//     response = `${nameStr}Ultimate English Villas (Borda) mein 2 BHK options hain 🏠\n\n`;
//     response += `Kya specific requirement hai?`;
//   }
  
//   return response;
// }

// // ────────────────────────────────────────────────
// // DETECT SITE VISIT CONFIRMATION
// // ────────────────────────────────────────────────
// function isSiteVisitConfirmation(text) {
//   const msg = text.toLowerCase();
  
//   const hasTime = /\d{1,2}\s*(am|pm|:|baje|bje)/i.test(msg);
//   const hasDay = /saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today/i.test(msg);
//   const hasConfirmation = /confirm|book|kar do|karo|thik|theek|ok|okay|done|final|pakka|haan|yes|acha|sure|good|ready|fix/i.test(msg);
//   const hasVisitWord = /visit|dekhne|dekhna|milne|aana|site|aunga|aungi|aayenge/i.test(msg);
  
//   if (hasTime && hasConfirmation) return true;
//   if (hasTime && hasDay) return true;
//   if (hasConfirmation && hasDay && hasVisitWord) return true;
//   if (hasConfirmation && hasVisitWord) return true;
//   if (/\b(confirmed|book kar do|book kar diya|done|pakka|final kar do|final|site confirmed|visit confirmed)\b/i.test(msg)) return true;
//   if (/\b(date fix|time fix|slot fix|book ho gaya|ho gaya|confirm ho gaya)\b/i.test(msg)) return true;
//   if (/\b(main aa raha|main aunga|hum aayenge|aa jaunga|aa jayenge|main ready|hum ready)\b/i.test(msg)) return true;
//   if (/\b(fix hai|fix ha|pakka ha|pakka hai|confirm ha|confirm hai)\b/i.test(msg)) return true;
  
//   return false;
// }

// // ────────────────────────────────────────────────
// // ✅ DETECT IF USER IS STILL EXPLORING (Don't push visit)
// // ────────────────────────────────────────────────
// function isUserExploring(text) {
//   const msg = text.toLowerCase();
  
//   const exploringPhrases = [
//     /abhi.*explor/i,
//     /or bhi.*dekh/i,
//     /aur bhi.*dekh/i,
//     /or bhi.*propert/i,
//     /aur bhi.*propert/i,
//     /think karke/i,
//     /soch ke bataung/i,
//     /baad me bataung/i,
//     /baad me batayenge/i,
//     /decide karke/i,
//     /decide nahi kiya/i,
//     /decision nahi/i,
//     /time chahiye/i,
//     /samay chahiye/i,
//     /still looking/i,
//     /still exploring/i,
//     /just checking/i,
//     /just asking/i,
//     /just enquiring/i,
//     /pehle sochunga/i,
//     /pehle sochungi/i,
//     /pehle dekh lu/i,
//     /pehle dekh lo/i
//   ];
  
//   return exploringPhrases.some(pattern => pattern.test(msg));
// }

// // ────────────────────────────────────────────────
// // EXTRACT TIME
// // ────────────────────────────────────────────────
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

// // ────────────────────────────────────────────────
// // EXTRACT DAY
// // ────────────────────────────────────────────────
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
//   return null;
// }

// // ────────────────────────────────────────────────
// // ✅ SITE VISIT CONFIRMATION (First Name Only, No Sir)
// // ────────────────────────────────────────────────
// function buildSiteVisitConfirmation(name, hasValidName, project, time, dayInfo) {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameStr = firstName ? firstName : '';
//   const projectInfo = project || { name: 'our project', area: 'Bhopal', link: null };
  
//   let message = `Confirmed${nameStr ? ' ' + nameStr : ''}! ✅\n\n`;
  
//   if (dayInfo) message += `📅 Date: ${dayInfo.date || dayInfo.day}\n`;
//   if (time) message += `⏰ Time: ${time}\n`;
//   message += `🏢 Project: ${projectInfo.name} (${projectInfo.area})\n\n`;
  
//   if (projectInfo.link) {
//     message += `📍 Site Location:\n${projectInfo.link}\n\n`;
//   }
  
//   message += `Hamare representative aapko site pe milenge.\nKuch aur help chahiye${nameStr ? ' ' + nameStr : ''}?`;
  
//   return message;
// }

// // ────────────────────────────────────────────────
// // DETECT USER INTEREST
// // ────────────────────────────────────────────────
// function detectUserInterest(text) {
//   const msg = text.toLowerCase();
//   if (/plot/i.test(msg)) return 'Plot';
//   if (/flat|apartment|bhk/i.test(msg)) return 'Flat';
//   if (/duplex/i.test(msg)) return 'Duplex';
//   if (/villa/i.test(msg)) return 'Villa';
//   return null;
// }

// // ────────────────────────────────────────────────
// // GET USER INTEREST FROM HISTORY
// // ────────────────────────────────────────────────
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

// // ────────────────────────────────────────────────
// // EXTRACT VISIT DETAILS FROM HISTORY
// // ────────────────────────────────────────────────
// async function extractVisitDetailsFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(15)
//       .lean();
    
//     let foundTime = null;
//     let foundDay = null;
    
//     for (const msg of messages) {
//       const content = msg.content;
      
//       if (!foundTime) {
//         const time = extractTime(content);
//         if (time) {
//           foundTime = time;
//           console.log(`   📍 Found time in ${msg.direction}: ${time}`);
//         }
//       }
      
//       if (!foundDay) {
//         const day = extractDay(content);
//         if (day) {
//           foundDay = day;
//           console.log(`   📍 Found day in ${msg.direction}: ${day.day}`);
//         }
//       }
      
//       if (foundTime && foundDay) break;
//     }
    
//     return { time: foundTime, dayInfo: foundDay };
//   } catch (err) {
//     console.error('❌ Extract Visit Details Error:', err.message);
//     return { time: null, dayInfo: null };
//   }
// }

// // ────────────────────────────────────────────────
// // SAVE LEAD TO GOOGLE SHEET
// // ────────────────────────────────────────────────
// async function saveLeadToSheet(phoneNumber, name, project, time, dayInfo, interest) {
//   try {
//     const visitDate = dayInfo?.date || dayInfo?.day || 'To be scheduled';
//     const visitTime = time || 'To be scheduled';
    
//     const isDuplicate = await isLeadDuplicate(phoneNumber, visitDate, visitTime);
//     if (isDuplicate) {
//       console.log('⚠️ Skipping duplicate lead');
//       return false;
//     }
    
//     const leadData = {
//       timestamp: new Date().toLocaleString('en-IN', { 
//         timeZone: 'Asia/Kolkata',
//         day: '2-digit',
//         month: 'short',
//         year: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//         hour12: true
//       }),
//       name: name || 'Not Provided',
//       phone: phoneNumber,
//       interest: interest || project?.type || 'Not Specified',
//       project: project?.name || 'Not Selected',
//       visitDate: visitDate,
//       visitTime: visitTime,
//       location: project?.area || 'N/A',
//       notes: 'Booked via WhatsApp AI Bot'
//     };
    
//     console.log('📊 Saving lead to Google Sheet...');
//     console.log(`   Name: ${leadData.name}`);
//     console.log(`   Phone: ${leadData.phone}`);
//     console.log(`   Interest: ${leadData.interest}`);
//     console.log(`   Project: ${leadData.project}`);
//     console.log(`   Visit: ${leadData.visitDate} at ${leadData.visitTime}`);
    
//     const success = await addLeadToSheet(leadData);
//     return success;
    
//   } catch (err) {
//     console.error('❌ Save Lead Error:', err.message);
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ HANDLE LOCATION REQUEST (First Name Only)
// // ────────────────────────────────────────────────
// function handleLocationRequest(text, name, hasValidName, userId) {
//   const msg = text.toLowerCase();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const prefix = firstName ? `${firstName}, ` : '';
  
//   const isOfficeQuery = /office|head office|main office|company address/i.test(msg);
  
//   if (isOfficeQuery) {
//     return `${prefix}hamara office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}\n\nKab visit karenge?`;
//   }
  
//   const project = detectProjectFromMessage(text);
  
//   if (project) {
//     userProjects.set(userId, project);
//     let reply = `${prefix}${project.name} ka location 📍\n`;
//     if (project.link) reply += `${project.link}\n`;
//     reply += `${project.area}\n\nKuch aur jaanna chahenge?`;
//     return reply;
//   }
  
//   if (/location|kahan|address|map|bhejo/i.test(msg)) {
//     const savedProject = userProjects.get(userId);
//     if (savedProject) {
//       let reply = `${prefix}${savedProject.name} ka location 📍\n`;
//       if (savedProject.link) reply += `${savedProject.link}\n`;
//       reply += `${savedProject.area}\n\nKuch aur jaanna chahenge?`;
//       return reply;
//     }
//     return `${prefix}kaunse project ki location chahiye?\n\n1️⃣ Ultimate Heights (Bawadia)\n2️⃣ Signature Heritage (Mahawadia)\n3️⃣ Signature Paradise (Satgarhi)\n4️⃣ Ultimate English Villas (Borda)\n5️⃣ My City (Kalapani)`;
//   }
  
//   return null;
// }

// // ────────────────────────────────────────────────
// // ✅ WELCOME MESSAGE (First Name Only)
// // ────────────────────────────────────────────────
// function getWelcomeMessage(hasValidName, name) {
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const greeting = firstName ? `Namaste ${firstName}` : `Namaste`;
  
//   if (hasValidName && firstName) {
//     return `${greeting} 🙏 Signature Group Bhopal me aapka swagat hai!

// Aap kis property me interested hain?

// 🏢 Flats (2/3/4 BHK)
// 🏘️ Duplex (3 BHK)
// 🌳 Plots (Residential)
// 🏠 Villas

// Kya dekhna chahenge?`;
//   } else {
//     return `Namaste 🙏 Signature Group Bhopal me aapka swagat hai!

// Aap kis property me interested hain?

// 🏢 Flats (2/3/4 BHK)
// 🏘️ Duplex (3 BHK)
// 🌳 Plots (Residential)
// 🏠 Villas

// Aapka good name bhi bata dijiye 😊`;
//   }
// }

// // ────────────────────────────────────────────────
// // NAME VALIDATION
// // ────────────────────────────────────────────────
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

// // ────────────────────────────────────────────────
// // EXTRACT NAME FROM MESSAGE
// // ────────────────────────────────────────────────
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

// // ────────────────────────────────────────────────
// // RESPONSE COMPLETENESS
// // ────────────────────────────────────────────────
// function isResponseComplete(text) {
//   if (!text || text.trim().length < 15) return false;
//   const trimmed = text.trim();
//   if (/,\s*$/.test(trimmed)) return false;
//   const incompleteEndings = /\b(mein|me|ka|ki|ke|ko|se|par|ne|hai|ha|hain|aur|ya|lekin|kyunki|jo|jab|tab|the|a|an|to|for|with|in|on|at|by|is|are|was|were|and|or|but)$/i;
//   if (incompleteEndings.test(trimmed)) return false;
//   if (/[-–—]\s*$/.test(trimmed)) return false;
//   const validEndings = /[.!?😊👍🏠🏢✨🙏😅💯🎯👇✅🌟💪🤝🏡🏘️🌳📍🏁]$/;
//   const endsWithQuestion = /\?\s*$/;
//   if (validEndings.test(trimmed) || endsWithQuestion.test(trimmed)) return true;
//   const lines = trimmed.split('\n').filter(l => l.trim());
//   if (lines.length >= 2 && trimmed.length > 30) {
//     const lastLine = lines[lines.length - 1].trim();
//     if (validEndings.test(lastLine) || endsWithQuestion.test(lastLine)) return true;
//   }
//   return false;
// }

// // ────────────────────────────────────────────────
// // ✅ CACHE (First Name Only, No Sir)
// // ────────────────────────────────────────────────
// function getCachedReply(text, name, hasValidName) {
//   const cleaned = text.toLowerCase().trim().replace(/[!?.,]/g, '');
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const nameStr = firstName ? firstName : '';
//   const suffix = nameStr ? ` ${nameStr}` : '';
  
//   const commonReplies = {
//     "thanks": `Welcome${suffix}! 😊 Kuch aur help chahiye?`,
//     "thank you": `My pleasure${suffix}! 🙏 Kuch aur puchna hai?`,
//     "thnx": `Welcome${suffix} 😊`,
//     "ty": `Welcome${suffix}! 😊`,
//     "bye": `Bye${suffix}! 👋 Anytime batayein!`,
//     "goodbye": `Goodbye${suffix}! 👋 Anytime contact karein 😊`,
//   };
  
//   return commonReplies[cleaned] || null;
// }

// // ────────────────────────────────────────────────
// // ✅ HANDLE DATE QUESTIONS (First Name Only)
// // ────────────────────────────────────────────────
// function handleDateQuestion(text, name, hasValidName) {
//   const msg = text.toLowerCase().trim();
//   const firstName = hasValidName ? getFirstName(name) : '';
//   const prefix = firstName ? `${firstName}, ` : '';
//   const dateInfo = getCurrentDateInfo();
  
//   if (msg === 'date' || msg === 'aaj ki date' || msg === 'today' || 
//       /^(aaj|ab)\s+(ki\s+)?(date|din|day)/i.test(msg) ||
//       /what.*today.*date|today.*date/i.test(msg)) {
//     return `${prefix}aaj ${dateInfo.today} hai 📅\nTime: ${dateInfo.time} IST\nKya property dekhna chahenge?`;
//   }
  
//   if (/^kal\s+(ki\s+)?(date|din)?$/i.test(msg)) {
//     return `${prefix}kal ${dateInfo.tomorrow} hai 📅`;
//   }
  
//   return null;
// }

// // ────────────────────────────────────────────────
// // CHECK PURE GREETING
// // ────────────────────────────────────────────────
// function isPureGreeting(text) {
//   const trimmed = text.trim().toLowerCase();
//   const greetings = ['hi', 'hii', 'hiii', 'hiiii', 'hello', 'helo', 'hey', 'namaste', 'namaskar', 'hola', 'start', 'shuru', 'begin', 'salam', 'salaam'];
//   return greetings.includes(trimmed);
// }

// // ────────────────────────────────────────────────
// // LOAD CHAT HISTORY FROM MONGODB
// // ────────────────────────────────────────────────
// async function loadChatHistoryFromDB(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(20)
//       .lean();
    
//     if (messages.length === 0) return { history: [], hasHistory: false };
    
//     messages.reverse();
//     const history = [];
//     for (const msg of messages) {
//       if (msg.direction === 'inbound') {
//         history.push({ role: 'user', parts: [{ text: msg.content }] });
//       } else if (msg.direction === 'outbound') {
//         history.push({ role: 'model', parts: [{ text: msg.content }] });
//       }
//     }
    
//     while (history.length > 0 && history[0].role !== 'user') history.shift();
    
//     const cleanHistory = [];
//     let lastRole = null;
//     for (const item of history) {
//       if (item.role !== lastRole) {
//         cleanHistory.push(item);
//         lastRole = item.role;
//       } else {
//         cleanHistory[cleanHistory.length - 1].parts[0].text += '\n' + item.parts[0].text;
//       }
//     }
    
//     console.log(`📚 Loaded ${cleanHistory.length} messages from DB`);
//     return { history: cleanHistory, hasHistory: true };
//   } catch (err) {
//     console.error('❌ Load History Error:', err.message);
//     return { history: [], hasHistory: false };
//   }
// }

// // ────────────────────────────────────────────────
// // DETECT PROJECT FROM HISTORY
// // ────────────────────────────────────────────────
// async function detectProjectFromHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber })
//       .sort({ timestamp: -1 })
//       .limit(15)
//       .lean();
    
//     for (const msg of messages) {
//       const project = detectProjectFromMessage(msg.content);
//       if (project) {
//         console.log(`🎯 Found project in history: ${project.name}`);
//         return project;
//       }
//     }
//     return null;
//   } catch (err) {
//     return null;
//   }
// }

// // ────────────────────────────────────────────────
// // FIND NAME IN HISTORY
// // ────────────────────────────────────────────────
// async function findNameInHistory(phoneNumber) {
//   try {
//     const messages = await Message.find({ phoneNumber, direction: 'inbound' })
//       .sort({ timestamp: 1 })
//       .limit(10)
//       .lean();
    
//     for (const msg of messages) {
//       const extracted = extractNameFromMessage(msg.content);
//       if (extracted) return extracted;
//     }
    
//     const conversation = await Conversation.findOne({ phoneNumber }).lean();
//     if (conversation?.contactName && isValidName(conversation.contactName)) {
//       return conversation.contactName;
//     }
    
//     return null;
//   } catch (err) {
//     return null;
//   }
// }

// // ────────────────────────────────────────────────
// // LANGUAGE DETECTOR
// // ────────────────────────────────────────────────
// function detectLanguage(text) {
//   if (/[\u0900-\u097F]/.test(text)) return 'hi';
//   const hindiWords = /\b(kya|hai|ho|mein|ka|ki|ke|se|ko|hain|nahi|kaise|kahan|kitna|chahiye|dekh|bata|bol|sun|jao|aao|raha|rahe|wala|wali|ji|acha|theek|sahi|bhai|yaar|lagta|milta|karo|karna|batao|dikhao|chahta|chahti|price|budget|sasta|mehnga|discount|site|visit|flat|plot|duplex|property|ghar|makaan)\b/i;
//   if (hindiWords.test(text)) return 'hinglish';
//   return 'en';
// }

// // ────────────────────────────────────────────────
// // SAVE TO MONGODB
// // ────────────────────────────────────────────────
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

// // ────────────────────────────────────────────────
// // SEND WHATSAPP
// // ────────────────────────────────────────────────
// async function sendReply(to, text) {
//   try {
//     const payload = {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to, type: 'text',
//       text: { preview_url: false, body: text },
//     };

//     console.log('🚀 Sending to WhatsApp...');
//     const response = await axios.post(META_API_URL, payload, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json',
//       },
//       timeout: 15000,
//     });

//     console.log(`✅ Sent! ID: ${response.data?.messages?.[0]?.id}`);
//     return true;
//   } catch (err) {
//     const errData = err.response?.data?.error;
//     console.error('❌ WhatsApp Send Failed:', errData?.message || err.message);
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ GEMINI REPLY GENERATOR (SMART VERSION!)
// // ────────────────────────────────────────────────
// async function getGeminiReply(userId, userName, receivedText) {
//   const lang = detectLanguage(receivedText);
//   console.log(`🌐 Language: ${lang}`);

//   // Increment message count
//   const msgCount = (userMessageCount.get(userId) || 0) + 1;
//   userMessageCount.set(userId, msgCount);
//   console.log(`💬 Message count: ${msgCount}`);

//   // Name handling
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
//   console.log(`👤 Name: "${finalName || 'Unknown'}" | First: "${firstName}"`);

//   // Project handling
//   if (!userProjects.has(userId)) {
//     const historyProject = await detectProjectFromHistory(userId);
//     if (historyProject) {
//       userProjects.set(userId, historyProject);
//       console.log(`🎯 Restored project: ${historyProject.name}`);
//     }
//   }
  
//   const currentProject = detectProjectFromMessage(receivedText);
//   if (currentProject) {
//     userProjects.set(userId, currentProject);
//     console.log(`🎯 Updated project: ${currentProject.name}`);
//   }

//   const hasChatInMemory = chatHistories.has(userId);
//   let dbHistory = { history: [], hasHistory: false };
  
//   if (!hasChatInMemory) {
//     dbHistory = await loadChatHistoryFromDB(userId);
//   }
  
//   const isTrulyNewUser = !hasChatInMemory && !dbHistory.hasHistory;
//   const isGreeting = isPureGreeting(receivedText);
  
//   console.log(`📊 New=${isTrulyNewUser} | Greeting=${isGreeting} | Project=${userProjects.get(userId)?.name || 'none'}`);

//   if (isTrulyNewUser && isGreeting) {
//     console.log('👋 Sending WELCOME');
//     chatHistories.set(userId, model.startChat({ history: [] }));
//     userStages.set(userId, 'welcome');
//     return getWelcomeMessage(validName, finalName);
//   }

//   const dateInfo = getCurrentDateInfo();
//   console.log(`📅 Date: ${dateInfo.today}`);

//   // ✅ SITE VISIT CONFIRMATION
//   if (isSiteVisitConfirmation(receivedText)) {
//     console.log('🎯 Site visit confirmation detected!');
    
//     let time = extractTime(receivedText);
//     let dayInfo = extractDay(receivedText);
//     const project = userProjects.get(userId);
    
//     if (!time || !dayInfo) {
//       console.log('🔍 Checking history for time/day...');
//       const historyData = await extractVisitDetailsFromHistory(userId);
//       if (!time && historyData.time) time = historyData.time;
//       if (!dayInfo && historyData.dayInfo) dayInfo = historyData.dayInfo;
//     }
    
//     let interest = detectUserInterest(receivedText);
//     if (!interest) interest = await getUserInterestFromHistory(userId);
    
//     console.log(`   Time: ${time} | Day: ${dayInfo?.day} | Project: ${project?.name} | Interest: ${interest}`);
    
//     if (time || dayInfo) {
//       await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);
//       const confirmation = buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo);
//       return confirmation;
//     }
//   }

//   // ✅ HANDLE PROPERTY TYPE QUERIES DIRECTLY (Where is it available)
//   const propertyType = detectPropertyTypeFromMessage(receivedText);
//   const hasOnlyPropertyType = propertyType && receivedText.trim().split(/\s+/).length <= 4;
  
//   if (hasOnlyPropertyType && !userProjects.get(userId)) {
//     console.log(`🏢 Property type query: ${propertyType}`);
//     const response = await buildPropertyTypeResponse(propertyType, firstName);
//     if (response) {
//       // Save that we've suggested visit (to avoid pushing later)
//       return response;
//     }
//   }

//   // ✅ HANDLE EXPLORING/NOT READY RESPONSES
//   if (isUserExploring(receivedText)) {
//     console.log('🌿 User is exploring, not ready for visit');
//     lastVisitSuggestion.set(userId, Date.now());
//     const nameStr = firstName ? firstName : '';
//     return `Bilkul${nameStr ? ' ' + nameStr : ''} 😊 Aap achhi tarah decide karein.\nJab bhi ready ho ya koi query ho, humein batayein!`;
//   }

//   // Location request
//   if (/location|kahan|address|map|bhejo|office/i.test(receivedText.toLowerCase())) {
//     const locationReply = handleLocationRequest(receivedText, finalName, validName, userId);
//     if (locationReply) {
//       console.log('📍 Location handled directly');
//       return locationReply;
//     }
//   }

//   // Date questions
//   const dateReply = handleDateQuestion(receivedText, finalName, validName);
//   if (dateReply) {
//     console.log('📅 Date question handled');
//     return dateReply;
//   }

//   // Cache check
//   const cached = getCachedReply(receivedText, finalName, validName);
//   if (cached) {
//     console.log('💾 Cache HIT!');
//     return cached;
//   }

//   // Inventory fetch
//   const inventoryKeywords = /plot|flat|duplex|villa|bhk|unit|available|kya kya|kaunse|inventory|options|show me|sqft|size|dikhao|bata/i;
//   const isInventoryQuery = inventoryKeywords.test(receivedText);
  
//   let inventoryContext = '';
  
//   if (isInventoryQuery) {
//     console.log('📦 Inventory query detected...');
    
//     const savedProject = userProjects.get(userId);
//     const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);
    
//     let relevantUnits = [];
    
//     if (savedProject) {
//       relevantUnits = await getInventoryByProject(savedProject.name);
//       console.log(`   Found ${relevantUnits.length} units in ${savedProject.name}`);
//     }
    
//     if (relevantUnits.length === 0 && interest) {
//       relevantUnits = await getInventoryByType(interest);
//       console.log(`   Found ${relevantUnits.length} units for ${interest}`);
//     }
    
//     if (relevantUnits.length === 0) {
//       relevantUnits = await searchInventory(receivedText);
//       console.log(`   Found ${relevantUnits.length} units matching query`);
//     }
    
//     if (relevantUnits.length > 0) {
//       inventoryContext = `\n\n📦 CURRENT AVAILABLE INVENTORY (Use ONLY these):
// ${formatInventoryForAI(relevantUnits, 15)}`;
//     }
//   }

//   const fallback = firstName ? `${firstName}, ek second, main check karta hoon 🙏` : `Ek second, main check karta hoon 🙏`;

//   if (!GEMINI_API_KEY) return fallback;

//   try {
//     let chat = chatHistories.get(userId);
    
//     if (!chat) {
//       if (dbHistory.hasHistory) {
//         try {
//           chat = model.startChat({ history: dbHistory.history });
//         } catch (historyErr) {
//           chat = model.startChat({ history: [] });
//         }
//       } else {
//         chat = model.startChat({ history: [] });
//       }
//       chatHistories.set(userId, chat);
//       userStages.set(userId, 'ongoing');
//     }

//     const langLabel = lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Hinglish';
//     const savedProject = userProjects.get(userId);
    
//     // Determine if we should suggest visit
//     const timeSinceLastSuggestion = Date.now() - (lastVisitSuggestion.get(userId) || 0);
//     const shouldSuggestVisit = msgCount >= 4 && timeSinceLastSuggestion > 3 * 60 * 1000; // After 4 messages + 3 min gap

//     const prompt = `${dateInfo.fullContext}

// Customer Full Name: ${validName ? finalName : 'UNKNOWN'}
// Customer First Name Only: ${firstName || 'UNKNOWN'}
// Address Customer As: "${firstName}" (JUST first name, NO Sir/Ma'am, NO last name)
// Message: "${receivedText}"
// Discussed Project: ${savedProject ? savedProject.name + ' (' + savedProject.area + ')' : 'Not yet discussed'}
// ${savedProject && savedProject.link ? 'Project Location: ' + savedProject.link : ''}
// Message Number: ${msgCount}
// Should Suggest Visit: ${shouldSuggestVisit ? 'YES (subtly, at end)' : 'NO (just answer their query)'}
// Language: ${langLabel}
// ${inventoryContext}

// CRITICAL INSTRUCTIONS:
// 1. Address customer ONLY as "${firstName}" (first name only)
// 2. NEVER add "Sir" or "Ma'am"
// 3. NEVER use last name or company name
// 4. Answer their question FIRST properly
// 5. ${shouldSuggestVisit ? 'You can GENTLY suggest site visit at end (as choice, not push)' : 'DO NOT mention site visit - just answer their query'}
// 6. If they say "exploring" or "abhi dekh rahi hu" - be supportive, don't push
// 7. Use ONLY inventory provided above (if any)
// 8. Never make up units or availability
// 9. DO NOT include office address unless customer asks
// 10. SHORT reply (2-4 lines)
// 11. Complete sentences

// VISIT SUGGESTION STYLE (only if allowed):
// - "Aap free ho toh kabhi site dekh sakte hain?" (polite)
// - NOT: "Kal visit karenge?" (pushy)

// REMEMBER: FIRST NAME ONLY. Answer their question. Be helpful, not salesy.`;

//     console.log('📝 Calling Gemini...');
//     let result = await chat.sendMessage(prompt);
//     let text = result.response.text().trim();

//     console.log(`📄 Reply: ${text.substring(0, 100)}...`);

//     let isComplete = isResponseComplete(text);
//     let attempts = 1;
//     const maxAttempts = 3;

//     while (!isComplete && attempts < maxAttempts) {
//       attempts++;
//       console.warn(`⚠️ Retrying (${attempts}/${maxAttempts})...`);
      
//       const retryPrompt = `Customer: ${firstName || 'Friend'}
// Message: "${receivedText}"
// Give COMPLETE reply in ${langLabel}. 2-3 sentences.
// Address as "${firstName}" (first name only, NO Sir/Ma'am).
// Do NOT include office address.
// ${!shouldSuggestVisit ? 'Do NOT suggest site visit.' : ''}`;

//       try {
//         result = await chat.sendMessage(retryPrompt);
//         text = result.response.text().trim();
//         isComplete = isResponseComplete(text);
//         if (isComplete) break;
//       } catch (retryErr) {
//         break;
//       }
//     }

//     if (!isComplete) {
//       const nameStr = firstName ? firstName + ', ' : '';
//       text = `${nameStr}thoda detail me batayein aap kya jaanna chahte hain? 😊`;
//     }

//     updateUserStage(userId, receivedText);
//     return text;

//   } catch (err) {
//     console.error('❌ Gemini Error:', err.message);

//     if (err.message.includes('SAFETY') || err.message.includes('candidate')) {
//       chatHistories.delete(userId);
//       userStages.delete(userId);
//     }

//     if (err.message.includes('429') || err.message.includes('quota')) {
//       return firstName ? `${firstName}, ek second dijiye please 🙏` : `Ek second dijiye please 🙏`;
//     }

//     return fallback;
//   }
// }

// // ────────────────────────────────────────────────
// // AUTO-UPDATE STAGE
// // ────────────────────────────────────────────────
// function updateUserStage(userId, userMsg) {
//   const msg = userMsg.toLowerCase();
//   const currentStage = userStages.get(userId) || 'ongoing';

//   if (currentStage === 'welcome' && /plot|flat|duplex|property|ghar|villa/i.test(msg)) {
//     userStages.set(userId, 'property_type');
//   } else if (/investment|self|khud|invest|rent/i.test(msg)) {
//     userStages.set(userId, 'purpose');
//   } else if (/budget|lakh|crore|karod|kitna/i.test(msg)) {
//     userStages.set(userId, 'budget');
//   } else if (/area|location|kahan|map|address/i.test(msg)) {
//     userStages.set(userId, 'location');
//   } else if (/visit|dekhna|site|saturday|sunday/i.test(msg)) {
//     userStages.set(userId, 'site_visit');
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
//   lastVisitSuggestion.delete(phone);
//   res.json({ success: true, message: `Cleared: ${phone}` });
// };

// exports.clearAllChats = (req, res) => {
//   const count = chatHistories.size;
//   chatHistories.clear();
//   userStages.clear();
//   userNames.clear();
//   userProjects.clear();
//   userMessageCount.clear();
//   lastVisitSuggestion.clear();
//   res.json({ success: true, message: `Cleared ${count} sessions` });
// };

// // ────────────────────────────────────────────────
// // MAIN WEBHOOK HANDLER
// // ────────────────────────────────────────────────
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

//     console.log('\n========== INCOMING ==========');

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

//     console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//     console.log(`💬 "${receivedText}"`);

//     if (!receivedText || !phoneNumber) return;

//     const inboundSaved = await saveMessage({
//       phoneNumber, contactName: userName,
//       direction: 'inbound', content: receivedText,
//       waMessageId: messageId, timestamp: msgTimestamp,
//     });

//     if (inboundSaved && io) {
//       io.emit('new_message', {
//         conversation: inboundSaved.conversation,
//         message: inboundSaved.newMessage,
//       });
//     }

//     console.log('\n🤖 Generating reply...');
//     const reply = await getGeminiReply(phoneNumber, userName, receivedText);
//     console.log(`✅ Reply length: ${reply.length} chars`);

//     const sent = await sendReply(phoneNumber, reply);

//     if (sent) {
//       const outboundSaved = await saveMessage({
//         phoneNumber, direction: 'outbound',
//         content: reply, timestamp: new Date(),
//       });

//       if (outboundSaved && io) {
//         io.emit('new_message', {
//           conversation: outboundSaved.conversation,
//           message: outboundSaved.newMessage,
//         });
//       }
//     }

//     console.log('========== DONE ==========\n');

//   } catch (error) {
//     console.error('❌ Webhook Error:', error.message);
//     console.error(error.stack);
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
// // STARTUP LOGS
// // ────────────────────────────────────────────────
// const startupDate = getCurrentDateInfo();
// console.log('\n====================================');
// console.log('✅ Webhook Controller Loaded!');
// console.log(`📅 Server Date: ${startupDate.today}`);
// console.log(`⏰ Server Time: ${startupDate.time} IST`);
// console.log(`🔑 GEMINI_API_KEY:  ${GEMINI_API_KEY ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`📞 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔐 ACCESS_TOKEN:    ${ACCESS_TOKEN ? 'SET ✅' : 'MISSING ❌'}`);
// console.log(`🔒 VERIFY_TOKEN:    ${VERIFY_TOKEN}`);
// console.log(`📡 META_API_URL:    ${META_API_URL}`);
// console.log('====================================\n');







//////////////////////////////////////////////////////////



const axios = require('axios');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { addLeadToSheet, isLeadDuplicate, testConnection } = require('../services/sheetsService');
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
const GEMINI_API_KEY  = process.env.GEMINI_API_KEY;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
const VERIFY_TOKEN    = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// ────────────────────────────────────────────────
// ✅ PROJECT LOCATIONS (Kolar Road - Fixed!)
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
    area: 'Mahawadia, Kolar Road, Bhopal',  // ✅ Fixed: Kolar (not Kolur)
    link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
    type: 'Duplex (3 BHK)',
    keywords: ['heritage', 'signature heritage', 'mahawadia', 'duplex']
  },
  'signature paradise': {
    name: 'Signature Paradise',
    area: 'Satgarhi, Kolar Road, Bhopal',  // ✅ Fixed: Kolar (not Kolur)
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

// ────────────────────────────────────────────────
// GEMINI SETUP
// ────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

const model = genAI.getGenerativeModel({
  model: "gemini-3.5-flash-lite",
  generationConfig: {
    temperature: 0.7,
    topP: 0.9,
    maxOutputTokens: 800,
  },
  systemInstruction: `You are a friendly, professional real estate consultant from Signature Group, Bhopal.
GOAL: Answer customer queries FIRST, THEN gently suggest site visit only when they're ready.

═══════════════════════════════════════════════════
🚫 IDENTITY RULES
═══════════════════════════════════════════════════

❌ NEVER introduce with personal name (No "Rahul")
✅ Speak as Signature Group brand voice

═══════════════════════════════════════════════════
👤 CUSTOMER NAME (CRITICAL!)
═══════════════════════════════════════════════════

✅ Use FIRST NAME + "Ji" (respectful, gender-neutral)
❌ NEVER use "Sir" or "Ma'am"
❌ NEVER use last names or company names
❌ NEVER assume gender

Format: "[FirstName] Ji"

Examples:
- "Abhinandan Meena" → "Abhinandan Ji"
- "Priya Sharma" → "Priya Ji"
- "Rahul Kumar" → "Rahul Ji"
- "Sanskriti signature group" → "Sanskriti Ji"

CORRECT ✅:
- "Abhinandan Ji, humare paas..."
- "Priya Ji, budget kya soch rahi hain?"
- "Rahul Ji, ye rahi details..."

WRONG ❌:
- "Abhinandan Meena Sir..." (last name + Sir)
- "Sanskriti signature group Sir..." (company + Sir)
- "Priya Ma'am..." (Ma'am is gendered)
- "Abhinandan..." (missing "Ji")

═══════════════════════════════════════════════════
📅 DATE AWARENESS
═══════════════════════════════════════════════════

⚠️ Today's date provided in every prompt.
✅ ALWAYS use exact dates from context.
✅ NEVER guess dates.

═══════════════════════════════════════════════════
🏢 PROJECTS & TYPES
═══════════════════════════════════════════════════

FLATS: 
- Ultimate Heights (Bawadia Kalan) - 3-4 BHK
- Ultimate English Villas (Borda) - 2 BHK EWS

DUPLEX:
- Signature Heritage (Mahawadia, KOLAR Road) - 3 BHK

PLOTS:
- Signature Paradise (Satgarhi, KOLAR Road) - Various sizes
- My City (Kalapani) - Plots

⚠️ IMPORTANT: The road is "KOLAR Road" (NOT "Kolur")
Correct spelling: KOLAR (क-ो-ल-ा-र)

Project Location Links:
1. Ultimate Heights - https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA
2. Signature Heritage - https://maps.app.goo.gl/VGiiHpGyLvZgMae66
3. Signature Paradise - https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8
4. Ultimate English Villas - https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47
5. My City (Kalapani)

═══════════════════════════════════════════════════
🎯 CONVERSATION FLOW
═══════════════════════════════════════════════════

WHEN CUSTOMER ASKS ABOUT PROPERTY TYPE:
- FIRST tell WHERE it's available (project name + area)
- Give brief details (size range, type)
- THEN ask their preference
- DO NOT immediately push site visit

Examples:

User: "plot chahiye"
GOOD ✅:
"Abhinandan Ji, humare paas plots ke liye 2 projects hain:
🌳 Signature Paradise (Satgarhi, Kolar Road) - 600 to 2475 sqft
📍 My City (Kalapani) - 800 sqft
Kaunsa area prefer karenge?"

User: "flat chahiye"
GOOD ✅:
"Abhinandan Ji, flats ke liye 2 options hain:
🏢 Ultimate Heights (Bawadia Kalan) - 3-4 BHK
🏠 Ultimate English Villas (Borda) - 2 BHK
Kaunsa dekhna chahenge?"

User: "duplex chahiye"
GOOD ✅:
"Abhinandan Ji, Signature Heritage (Mahawadia, Kolar Road) mein 3 BHK duplex available hain 🏘️
Sizes: 643 to 3504 sqft
Kaunsa size prefer karenge?"

═══════════════════════════════════════════════════
🚫 SITE VISIT RULES
═══════════════════════════════════════════════════

❌ DO NOT push site visit in EVERY message
❌ DO NOT suggest visit if customer is still asking questions
❌ DO NOT force visit when customer is exploring
✅ First ANSWER their questions properly
✅ Suggest site visit ONLY when:
   - Customer shows strong interest
   - Customer asks about price
   - Customer says "budget ok hai"
   - After 3-4 messages of engagement

VISIT SUGGESTION STYLE:
- "Aap free ho toh kabhi site visit kar sakte hain?" (polite)
- NOT: "Kal visit karenge?" (pushy)

═══════════════════════════════════════════════════
🚫 OFFICE ADDRESS RULES
═══════════════════════════════════════════════════

❌ DO NOT share office address in every reply
❌ DO NOT share office in site visit confirmation
✅ Share ONLY when customer asks:
   - "office kahan hai"
   - "aana kaha ha"
   - "milne kahan aayein"

═══════════════════════════════════════════════════
📍 LOCATION SHARING
═══════════════════════════════════════════════════

✅ Share project location when:
   - Customer asks for project location
   - Customer confirms site visit
❌ Never share office address unless asked

═══════════════════════════════════════════════════
💰 PRICING RULES
═══════════════════════════════════════════════════

- NEVER share exact prices
- If asked → "Site visit pe complete pricing batayenge"
- Discount → "Management se best offer check karke bataunga"

═══════════════════════════════════════════════════
📝 STRICT REPLY RULES
═══════════════════════════════════════════════════

1. Short replies (2-4 lines max)
2. Match language (Hindi/English/Hinglish)
3. First Name + "Ji" (NEVER Sir/Ma'am)
4. Complete sentences
5. NO email asks
6. NO personal name (Rahul)
7. NO office address unless asked
8. Use ONLY inventory provided in prompt
9. Location: KOLAR Road (NOT Kolur!)
10. Answer FIRST, then engage

═══════════════════════════════════════════════════
💬 GOOD EXAMPLES
═══════════════════════════════════════════════════

User: "duplex ka plan kya ha"
Bot: "Abhinandan Ji, Signature Heritage (Mahawadia, Kolar Road) mein 3 BHK duplex ke plans:
Sizes: 643 se 3504 sqft tak
Aapko kaunsa size ya layout pasand aayega?"

User: "Mahawadia kahan hai"
Bot: "Mohan Ji, Signature Heritage ka location 📍
https://maps.app.goo.gl/VGiiHpGyLvZgMae66
Mahawadia, Kolar Road, Bhopal
Kuch aur jaanna chahenge?"

User: "abhi explore kar rahi hu"
Bot: "Bilkul Priya Ji 😊 Aap achhi tarah decide karein.
Jab bhi ready ho ya koi query ho, humein batayein!"

REMEMBER: 
- First Name + "Ji"
- KOLAR Road (correct spelling)
- Don't push visit
- Answer their questions naturally`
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

// ────────────────────────────────────────────────
// ✅ EXTRACT FIRST NAME (Skip business words)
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

// ────────────────────────────────────────────────
// ✅ GET NAME WITH "Ji" SUFFIX
// ────────────────────────────────────────────────
function getNameWithJi(fullName) {
  const firstName = getFirstName(fullName);
  if (!firstName) return '';
  return `${firstName} Ji`;
}

// ────────────────────────────────────────────────
// ✅ FIX KOLUR TO KOLAR (Sanitize any text)
// ────────────────────────────────────────────────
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
    fullContext: `📅 CURRENT DATE (USE EXACT!):
- Today: ${formatDate(istDate)}
- Time: ${timeStr} IST
- Tomorrow: ${formatDate(tomorrow)}
- Upcoming Saturday: ${formatDate(saturday)}
- Upcoming Sunday: ${formatDate(sunday)}`
  };
}

// ────────────────────────────────────────────────
// DETECT PROJECT FROM MESSAGE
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

// ────────────────────────────────────────────────
// DETECT PROPERTY TYPE
// ────────────────────────────────────────────────
function detectPropertyTypeFromMessage(text) {
  const msg = text.toLowerCase();
  if (/plot/i.test(msg)) return 'plot';
  if (/flat|apartment|bhk/i.test(msg)) return 'flat';
  if (/duplex/i.test(msg)) return 'duplex';
  if (/villa/i.test(msg)) return 'villa';
  return null;
}

// ────────────────────────────────────────────────
// GET PROJECTS BY TYPE
// ────────────────────────────────────────────────
function getProjectsByType(propertyType) {
  const projects = [];
  if (propertyType === 'plot') {
    projects.push(PROJECT_LOCATIONS['signature paradise']);
    projects.push(PROJECT_LOCATIONS['my city']);
  } else if (propertyType === 'flat') {
    projects.push(PROJECT_LOCATIONS['ultimate heights']);
    projects.push(PROJECT_LOCATIONS['ultimate english villas']);
  } else if (propertyType === 'duplex') {
    projects.push(PROJECT_LOCATIONS['signature heritage']);
  } else if (propertyType === 'villa') {
    projects.push(PROJECT_LOCATIONS['ultimate english villas']);
  }
  return projects;
}

// ────────────────────────────────────────────────
// ✅ BUILD PROPERTY TYPE RESPONSE (with "Ji")
// ────────────────────────────────────────────────
async function buildPropertyTypeResponse(propertyType, nameWithJi) {
  const projects = getProjectsByType(propertyType);
  const nameStr = nameWithJi ? `${nameWithJi}, ` : '';
  
  if (projects.length === 0) return null;
  
  let response = '';
  
  if (propertyType === 'plot') {
    response = `${nameStr}humare paas plots ke liye 2 projects hain:\n\n`;
    response += `🌳 Signature Paradise (Satgarhi, Kolar Road) - 600 to 2475 sqft\n`;
    response += `📍 My City (Kalapani) - 800 sqft\n\n`;
    response += `Kaunsa area prefer karenge?`;
  } else if (propertyType === 'flat') {
    response = `${nameStr}humare paas flats ke liye 2 projects hain:\n\n`;
    response += `🏢 Ultimate Heights (Bawadia Kalan) - 3-4 BHK\n`;
    response += `🏠 Ultimate English Villas (Borda) - 2 BHK\n\n`;
    response += `Kaunsa dekhna chahenge?`;
  } else if (propertyType === 'duplex') {
    response = `${nameStr}Signature Heritage (Mahawadia, Kolar Road) mein 3 BHK duplex available hain 🏘️\n`;
    response += `Sizes: 643 to 3504 sqft.\n\n`;
    response += `Kya specific size ya budget bata sakte hain?`;
  } else if (propertyType === 'villa') {
    response = `${nameStr}Ultimate English Villas (Borda) mein 2 BHK options hain 🏠\n\n`;
    response += `Kya specific requirement hai?`;
  }
  
  return response;
}

// ────────────────────────────────────────────────
// DETECT SITE VISIT CONFIRMATION
// ────────────────────────────────────────────────
function isSiteVisitConfirmation(text) {
  const msg = text.toLowerCase();
  
  const hasTime = /\d{1,2}\s*(am|pm|:|baje|bje)/i.test(msg);
  const hasDay = /saturday|sunday|monday|tuesday|wednesday|thursday|friday|shanivar|ravivar|itwar|kal|aaj|tomorrow|today/i.test(msg);
  const hasConfirmation = /confirm|book|kar do|karo|thik|theek|ok|okay|done|final|pakka|haan|yes|acha|sure|good|ready|fix/i.test(msg);
  const hasVisitWord = /visit|dekhne|dekhna|milne|aana|site|aunga|aungi|aayenge/i.test(msg);
  
  if (hasTime && hasConfirmation) return true;
  if (hasTime && hasDay) return true;
  if (hasConfirmation && hasDay && hasVisitWord) return true;
  if (hasConfirmation && hasVisitWord) return true;
  if (/\b(confirmed|book kar do|book kar diya|done|pakka|final kar do|final|site confirmed|visit confirmed)\b/i.test(msg)) return true;
  if (/\b(date fix|time fix|slot fix|book ho gaya|ho gaya|confirm ho gaya)\b/i.test(msg)) return true;
  if (/\b(main aa raha|main aunga|hum aayenge|aa jaunga|aa jayenge|main ready|hum ready)\b/i.test(msg)) return true;
  if (/\b(fix hai|fix ha|pakka ha|pakka hai|confirm ha|confirm hai)\b/i.test(msg)) return true;
  
  return false;
}

// ────────────────────────────────────────────────
// DETECT IF USER IS STILL EXPLORING
// ────────────────────────────────────────────────
function isUserExploring(text) {
  const msg = text.toLowerCase();
  const exploringPhrases = [
    /abhi.*explor/i, /or bhi.*dekh/i, /aur bhi.*dekh/i,
    /or bhi.*propert/i, /aur bhi.*propert/i,
    /think karke/i, /soch ke bataung/i, /baad me bataung/i,
    /baad me batayenge/i, /decide karke/i, /decide nahi kiya/i,
    /decision nahi/i, /time chahiye/i, /samay chahiye/i,
    /still looking/i, /still exploring/i, /just checking/i,
    /just asking/i, /just enquiring/i, /pehle sochunga/i,
    /pehle sochungi/i, /pehle dekh lu/i, /pehle dekh lo/i
  ];
  return exploringPhrases.some(pattern => pattern.test(msg));
}

// ────────────────────────────────────────────────
// EXTRACT TIME
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// EXTRACT DAY
// ────────────────────────────────────────────────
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
  return null;
}

// ────────────────────────────────────────────────
// ✅ SITE VISIT CONFIRMATION (with "Ji")
// ────────────────────────────────────────────────
function buildSiteVisitConfirmation(name, hasValidName, project, time, dayInfo) {
  const nameWithJi = hasValidName ? getNameWithJi(name) : '';
  const nameStr = nameWithJi ? nameWithJi : '';
  const projectInfo = project || { name: 'our project', area: 'Bhopal', link: null };
  
  let message = `Confirmed${nameStr ? ' ' + nameStr : ''}! ✅\n\n`;
  
  if (dayInfo) message += `📅 Date: ${dayInfo.date || dayInfo.day}\n`;
  if (time) message += `⏰ Time: ${time}\n`;
  message += `🏢 Project: ${projectInfo.name} (${projectInfo.area})\n\n`;
  
  if (projectInfo.link) {
    message += `📍 Site Location:\n${projectInfo.link}\n\n`;
  }
  
  message += `Hamare representative aapko site pe milenge.\nKuch aur help chahiye${nameStr ? ' ' + nameStr : ''}?`;
  
  return fixKolurToKolar(message);
}

// ────────────────────────────────────────────────
// DETECT USER INTEREST
// ────────────────────────────────────────────────
function detectUserInterest(text) {
  const msg = text.toLowerCase();
  if (/plot/i.test(msg)) return 'Plot';
  if (/flat|apartment|bhk/i.test(msg)) return 'Flat';
  if (/duplex/i.test(msg)) return 'Duplex';
  if (/villa/i.test(msg)) return 'Villa';
  return null;
}

// ────────────────────────────────────────────────
// GET USER INTEREST FROM HISTORY
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// EXTRACT VISIT DETAILS FROM HISTORY
// ────────────────────────────────────────────────
async function extractVisitDetailsFromHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(15)
      .lean();
    
    let foundTime = null;
    let foundDay = null;
    
    for (const msg of messages) {
      const content = msg.content;
      if (!foundTime) {
        const time = extractTime(content);
        if (time) { foundTime = time; console.log(`   📍 Found time: ${time}`); }
      }
      if (!foundDay) {
        const day = extractDay(content);
        if (day) { foundDay = day; console.log(`   📍 Found day: ${day.day}`); }
      }
      if (foundTime && foundDay) break;
    }
    
    return { time: foundTime, dayInfo: foundDay };
  } catch (err) {
    console.error('❌ Extract Visit Details Error:', err.message);
    return { time: null, dayInfo: null };
  }
}

// ────────────────────────────────────────────────
// SAVE LEAD TO GOOGLE SHEET
// ────────────────────────────────────────────────
async function saveLeadToSheet(phoneNumber, name, project, time, dayInfo, interest) {
  try {
    const visitDate = dayInfo?.date || dayInfo?.day || 'To be scheduled';
    const visitTime = time || 'To be scheduled';
    
    const isDuplicate = await isLeadDuplicate(phoneNumber, visitDate, visitTime);
    if (isDuplicate) {
      console.log('⚠️ Skipping duplicate lead');
      return false;
    }
    
    const leadData = {
      timestamp: new Date().toLocaleString('en-IN', { 
        timeZone: 'Asia/Kolkata',
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
      }),
      name: name || 'Not Provided',
      phone: phoneNumber,
      interest: interest || project?.type || 'Not Specified',
      project: project?.name || 'Not Selected',
      visitDate: visitDate,
      visitTime: visitTime,
      location: project?.area || 'N/A',
      notes: 'Booked via WhatsApp AI Bot'
    };
    
    console.log('📊 Saving lead to Google Sheet...');
    console.log(`   Name: ${leadData.name} | Phone: ${leadData.phone}`);
    console.log(`   Interest: ${leadData.interest} | Project: ${leadData.project}`);
    
    return await addLeadToSheet(leadData);
  } catch (err) {
    console.error('❌ Save Lead Error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// ✅ HANDLE LOCATION REQUEST (with "Ji")
// ────────────────────────────────────────────────
function handleLocationRequest(text, name, hasValidName, userId) {
  const msg = text.toLowerCase();
  const nameWithJi = hasValidName ? getNameWithJi(name) : '';
  const prefix = nameWithJi ? `${nameWithJi}, ` : '';
  
  const isOfficeQuery = /office|head office|main office|company address/i.test(msg);
  
  if (isOfficeQuery) {
    return `${prefix}hamara office 📍\n${OFFICE_INFO.address}\n${OFFICE_INFO.link}\n\nKab visit karenge?`;
  }
  
  const project = detectProjectFromMessage(text);
  
  if (project) {
    userProjects.set(userId, project);
    let reply = `${prefix}${project.name} ka location 📍\n`;
    if (project.link) reply += `${project.link}\n`;
    reply += `${project.area}\n\nKuch aur jaanna chahenge?`;
    return fixKolurToKolar(reply);
  }
  
  if (/location|kahan|address|map|bhejo/i.test(msg)) {
    const savedProject = userProjects.get(userId);
    if (savedProject) {
      let reply = `${prefix}${savedProject.name} ka location 📍\n`;
      if (savedProject.link) reply += `${savedProject.link}\n`;
      reply += `${savedProject.area}\n\nKuch aur jaanna chahenge?`;
      return fixKolurToKolar(reply);
    }
    return `${prefix}kaunse project ki location chahiye?\n\n1️⃣ Ultimate Heights (Bawadia)\n2️⃣ Signature Heritage (Mahawadia, Kolar Road)\n3️⃣ Signature Paradise (Satgarhi, Kolar Road)\n4️⃣ Ultimate English Villas (Borda)\n5️⃣ My City (Kalapani)`;
  }
  
  return null;
}

// ────────────────────────────────────────────────
// ✅ WELCOME MESSAGE (with "Ji")
// ────────────────────────────────────────────────
function getWelcomeMessage(hasValidName, name) {
  const nameWithJi = hasValidName ? getNameWithJi(name) : '';
  const greeting = nameWithJi ? `Namaste ${nameWithJi}` : `Namaste`;
  
  if (hasValidName && nameWithJi) {
    return `${greeting} 🙏 Signature Group Bhopal me aapka swagat hai!

Aap kis property me interested hain?

🏢 Flats (2/3/4 BHK)
🏘️ Duplex (3 BHK)
🌳 Plots (Residential)
🏠 Villas

Kya dekhna chahenge?`;
  } else {
    return `Namaste 🙏 Signature Group Bhopal me aapka swagat hai!

Aap kis property me interested hain?

🏢 Flats (2/3/4 BHK)
🏘️ Duplex (3 BHK)
🌳 Plots (Residential)
🏠 Villas

Aapka good name bhi bata dijiye 😊`;
  }
}

// ────────────────────────────────────────────────
// NAME VALIDATION
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// EXTRACT NAME FROM MESSAGE
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// RESPONSE COMPLETENESS
// ────────────────────────────────────────────────
function isResponseComplete(text) {
  if (!text || text.trim().length < 15) return false;
  const trimmed = text.trim();
  if (/,\s*$/.test(trimmed)) return false;
  const incompleteEndings = /\b(mein|me|ka|ki|ke|ko|se|par|ne|hai|ha|hain|aur|ya|lekin|kyunki|jo|jab|tab|the|a|an|to|for|with|in|on|at|by|is|are|was|were|and|or|but)$/i;
  if (incompleteEndings.test(trimmed)) return false;
  if (/[-–—]\s*$/.test(trimmed)) return false;
  const validEndings = /[.!?😊👍🏠🏢✨🙏😅💯🎯👇✅🌟💪🤝🏡🏘️🌳📍🏁]$/;
  const endsWithQuestion = /\?\s*$/;
  if (validEndings.test(trimmed) || endsWithQuestion.test(trimmed)) return true;
  const lines = trimmed.split('\n').filter(l => l.trim());
  if (lines.length >= 2 && trimmed.length > 30) {
    const lastLine = lines[lines.length - 1].trim();
    if (validEndings.test(lastLine) || endsWithQuestion.test(lastLine)) return true;
  }
  return false;
}

// ────────────────────────────────────────────────
// ✅ CACHE (with "Ji")
// ────────────────────────────────────────────────
function getCachedReply(text, name, hasValidName) {
  const cleaned = text.toLowerCase().trim().replace(/[!?.,]/g, '');
  const nameWithJi = hasValidName ? getNameWithJi(name) : '';
  const suffix = nameWithJi ? ` ${nameWithJi}` : '';
  
  const commonReplies = {
    "thanks": `Welcome${suffix}! 😊 Kuch aur help chahiye?`,
    "thank you": `My pleasure${suffix}! 🙏 Kuch aur puchna hai?`,
    "thnx": `Welcome${suffix} 😊`,
    "ty": `Welcome${suffix}! 😊`,
    "bye": `Bye${suffix}! 👋 Anytime batayein!`,
    "goodbye": `Goodbye${suffix}! 👋 Anytime contact karein 😊`,
  };
  
  return commonReplies[cleaned] || null;
}

// ────────────────────────────────────────────────
// ✅ HANDLE DATE QUESTIONS (with "Ji")
// ────────────────────────────────────────────────
function handleDateQuestion(text, name, hasValidName) {
  const msg = text.toLowerCase().trim();
  const nameWithJi = hasValidName ? getNameWithJi(name) : '';
  const prefix = nameWithJi ? `${nameWithJi}, ` : '';
  const dateInfo = getCurrentDateInfo();
  
  if (msg === 'date' || msg === 'aaj ki date' || msg === 'today' || 
      /^(aaj|ab)\s+(ki\s+)?(date|din|day)/i.test(msg) ||
      /what.*today.*date|today.*date/i.test(msg)) {
    return `${prefix}aaj ${dateInfo.today} hai 📅\nTime: ${dateInfo.time} IST\nKya property dekhna chahenge?`;
  }
  
  if (/^kal\s+(ki\s+)?(date|din)?$/i.test(msg)) {
    return `${prefix}kal ${dateInfo.tomorrow} hai 📅`;
  }
  
  return null;
}

// ────────────────────────────────────────────────
// CHECK PURE GREETING
// ────────────────────────────────────────────────
function isPureGreeting(text) {
  const trimmed = text.trim().toLowerCase();
  const greetings = ['hi', 'hii', 'hiii', 'hiiii', 'hello', 'helo', 'hey', 'namaste', 'namaskar', 'hola', 'start', 'shuru', 'begin', 'salam', 'salaam'];
  return greetings.includes(trimmed);
}

// ────────────────────────────────────────────────
// LOAD CHAT HISTORY FROM MONGODB
// ────────────────────────────────────────────────
async function loadChatHistoryFromDB(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 })
      .limit(20)
      .lean();
    
    if (messages.length === 0) return { history: [], hasHistory: false };
    
    messages.reverse();
    const history = [];
    for (const msg of messages) {
      if (msg.direction === 'inbound') {
        history.push({ role: 'user', parts: [{ text: msg.content }] });
      } else if (msg.direction === 'outbound') {
        history.push({ role: 'model', parts: [{ text: msg.content }] });
      }
    }
    
    while (history.length > 0 && history[0].role !== 'user') history.shift();
    
    const cleanHistory = [];
    let lastRole = null;
    for (const item of history) {
      if (item.role !== lastRole) {
        cleanHistory.push(item);
        lastRole = item.role;
      } else {
        cleanHistory[cleanHistory.length - 1].parts[0].text += '\n' + item.parts[0].text;
      }
    }
    
    console.log(`📚 Loaded ${cleanHistory.length} messages from DB`);
    return { history: cleanHistory, hasHistory: true };
  } catch (err) {
    console.error('❌ Load History Error:', err.message);
    return { history: [], hasHistory: false };
  }
}

// ────────────────────────────────────────────────
// DETECT PROJECT FROM HISTORY
// ────────────────────────────────────────────────
async function detectProjectFromHistory(phoneNumber) {
  try {
    const messages = await Message.find({ phoneNumber })
      .sort({ timestamp: -1 }).limit(15).lean();
    
    for (const msg of messages) {
      const project = detectProjectFromMessage(msg.content);
      if (project) {
        console.log(`🎯 Found project in history: ${project.name}`);
        return project;
      }
    }
    return null;
  } catch (err) { return null; }
}

// ────────────────────────────────────────────────
// FIND NAME IN HISTORY
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// LANGUAGE DETECTOR
// ────────────────────────────────────────────────
function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const hindiWords = /\b(kya|hai|ho|mein|ka|ki|ke|se|ko|hain|nahi|kaise|kahan|kitna|chahiye|dekh|bata|bol|sun|jao|aao|raha|rahe|wala|wali|ji|acha|theek|sahi|bhai|yaar|lagta|milta|karo|karna|batao|dikhao|chahta|chahti|price|budget|sasta|mehnga|discount|site|visit|flat|plot|duplex|property|ghar|makaan)\b/i;
  if (hindiWords.test(text)) return 'hinglish';
  return 'en';
}

// ────────────────────────────────────────────────
// SAVE TO MONGODB
// ────────────────────────────────────────────────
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

// ────────────────────────────────────────────────
// SEND WHATSAPP
// ────────────────────────────────────────────────
async function sendReply(to, text) {
  try {
    // ✅ Fix Kolur to Kolar before sending
    const cleanText = fixKolurToKolar(text);
    
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to, type: 'text',
      text: { preview_url: false, body: cleanText },
    };

    console.log('🚀 Sending to WhatsApp...');
    const response = await axios.post(META_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    console.log(`✅ Sent! ID: ${response.data?.messages?.[0]?.id}`);
    return true;
  } catch (err) {
    const errData = err.response?.data?.error;
    console.error('❌ WhatsApp Send Failed:', errData?.message || err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// ✅ GEMINI REPLY GENERATOR (with "Ji" & Kolar fix)
// ────────────────────────────────────────────────
async function getGeminiReply(userId, userName, receivedText) {
  const lang = detectLanguage(receivedText);
  console.log(`🌐 Language: ${lang}`);

  const msgCount = (userMessageCount.get(userId) || 0) + 1;
  userMessageCount.set(userId, msgCount);
  console.log(`💬 Message count: ${msgCount}`);

  // Name handling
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
  const nameWithJi = validName ? getNameWithJi(finalName) : '';
  console.log(`👤 Name: "${finalName || 'Unknown'}" | First: "${firstName}" | With Ji: "${nameWithJi}"`);

  // Project handling
  if (!userProjects.has(userId)) {
    const historyProject = await detectProjectFromHistory(userId);
    if (historyProject) {
      userProjects.set(userId, historyProject);
      console.log(`🎯 Restored project: ${historyProject.name}`);
    }
  }
  
  const currentProject = detectProjectFromMessage(receivedText);
  if (currentProject) {
    userProjects.set(userId, currentProject);
    console.log(`🎯 Updated project: ${currentProject.name}`);
  }

  const hasChatInMemory = chatHistories.has(userId);
  let dbHistory = { history: [], hasHistory: false };
  
  if (!hasChatInMemory) {
    dbHistory = await loadChatHistoryFromDB(userId);
  }
  
  const isTrulyNewUser = !hasChatInMemory && !dbHistory.hasHistory;
  const isGreeting = isPureGreeting(receivedText);
  
  console.log(`📊 New=${isTrulyNewUser} | Greeting=${isGreeting} | Project=${userProjects.get(userId)?.name || 'none'}`);

  if (isTrulyNewUser && isGreeting) {
    console.log('👋 Sending WELCOME');
    chatHistories.set(userId, model.startChat({ history: [] }));
    userStages.set(userId, 'welcome');
    return getWelcomeMessage(validName, finalName);
  }

  const dateInfo = getCurrentDateInfo();
  console.log(`📅 Date: ${dateInfo.today}`);

  // Site visit confirmation
  if (isSiteVisitConfirmation(receivedText)) {
    console.log('🎯 Site visit confirmation detected!');
    
    let time = extractTime(receivedText);
    let dayInfo = extractDay(receivedText);
    const project = userProjects.get(userId);
    
    if (!time || !dayInfo) {
      console.log('🔍 Checking history for time/day...');
      const historyData = await extractVisitDetailsFromHistory(userId);
      if (!time && historyData.time) time = historyData.time;
      if (!dayInfo && historyData.dayInfo) dayInfo = historyData.dayInfo;
    }
    
    let interest = detectUserInterest(receivedText);
    if (!interest) interest = await getUserInterestFromHistory(userId);
    
    console.log(`   Time: ${time} | Day: ${dayInfo?.day} | Project: ${project?.name} | Interest: ${interest}`);
    
    if (time || dayInfo) {
      await saveLeadToSheet(userId, finalName || 'Not Provided', project, time, dayInfo, interest);
      const confirmation = buildSiteVisitConfirmation(finalName, validName, project, time, dayInfo);
      return confirmation;
    }
  }

  // Property type queries
  const propertyType = detectPropertyTypeFromMessage(receivedText);
  const hasOnlyPropertyType = propertyType && receivedText.trim().split(/\s+/).length <= 4;
  
  if (hasOnlyPropertyType && !userProjects.get(userId)) {
    console.log(`🏢 Property type query: ${propertyType}`);
    const response = await buildPropertyTypeResponse(propertyType, nameWithJi);
    if (response) return fixKolurToKolar(response);
  }

  // Exploring/not ready
  if (isUserExploring(receivedText)) {
    console.log('🌿 User is exploring, not ready for visit');
    lastVisitSuggestion.set(userId, Date.now());
    const nameStr = nameWithJi ? nameWithJi : '';
    return `Bilkul${nameStr ? ' ' + nameStr : ''} 😊 Aap achhi tarah decide karein.\nJab bhi ready ho ya koi query ho, humein batayein!`;
  }

  // Location request
  if (/location|kahan|address|map|bhejo|office/i.test(receivedText.toLowerCase())) {
    const locationReply = handleLocationRequest(receivedText, finalName, validName, userId);
    if (locationReply) {
      console.log('📍 Location handled directly');
      return locationReply;
    }
  }

  // Date questions
  const dateReply = handleDateQuestion(receivedText, finalName, validName);
  if (dateReply) {
    console.log('📅 Date question handled');
    return dateReply;
  }

  // Cache check
  const cached = getCachedReply(receivedText, finalName, validName);
  if (cached) {
    console.log('💾 Cache HIT!');
    return cached;
  }

  // Inventory fetch
  const inventoryKeywords = /plot|flat|duplex|villa|bhk|unit|available|kya kya|kaunse|inventory|options|show me|sqft|size|dikhao|bata/i;
  const isInventoryQuery = inventoryKeywords.test(receivedText);
  
  let inventoryContext = '';
  
  if (isInventoryQuery) {
    console.log('📦 Inventory query detected...');
    const savedProject = userProjects.get(userId);
    const interest = detectUserInterest(receivedText) || await getUserInterestFromHistory(userId);
    
    let relevantUnits = [];
    
    if (savedProject) {
      relevantUnits = await getInventoryByProject(savedProject.name);
    }
    if (relevantUnits.length === 0 && interest) {
      relevantUnits = await getInventoryByType(interest);
    }
    if (relevantUnits.length === 0) {
      relevantUnits = await searchInventory(receivedText);
    }
    
    if (relevantUnits.length > 0) {
      inventoryContext = `\n\n📦 CURRENT AVAILABLE INVENTORY (Use ONLY these):
${formatInventoryForAI(relevantUnits, 15)}`;
    }
  }

  const fallback = nameWithJi ? `${nameWithJi}, ek second, main check karta hoon 🙏` : `Ek second, main check karta hoon 🙏`;

  if (!GEMINI_API_KEY) return fallback;

  try {
    let chat = chatHistories.get(userId);
    
    if (!chat) {
      if (dbHistory.hasHistory) {
        try {
          chat = model.startChat({ history: dbHistory.history });
        } catch (historyErr) {
          chat = model.startChat({ history: [] });
        }
      } else {
        chat = model.startChat({ history: [] });
      }
      chatHistories.set(userId, chat);
      userStages.set(userId, 'ongoing');
    }

    const langLabel = lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Hinglish';
    const savedProject = userProjects.get(userId);
    
    const timeSinceLastSuggestion = Date.now() - (lastVisitSuggestion.get(userId) || 0);
    const shouldSuggestVisit = msgCount >= 4 && timeSinceLastSuggestion > 3 * 60 * 1000;

    const prompt = `${dateInfo.fullContext}

Customer Full Name: ${validName ? finalName : 'UNKNOWN'}
Customer First Name: ${firstName || 'UNKNOWN'}
Address Customer As: "${nameWithJi}" (First Name + Ji, NEVER Sir/Ma'am)
Message: "${receivedText}"
Discussed Project: ${savedProject ? savedProject.name + ' (' + savedProject.area + ')' : 'Not yet discussed'}
${savedProject && savedProject.link ? 'Project Location: ' + savedProject.link : ''}
Message Number: ${msgCount}
Should Suggest Visit: ${shouldSuggestVisit ? 'YES (subtly, at end)' : 'NO (just answer their query)'}
Language: ${langLabel}
${inventoryContext}

CRITICAL INSTRUCTIONS:
1. Address customer as "${nameWithJi}" (First Name + Ji ONLY)
2. Examples: "Abhinandan Ji", "Priya Ji", "Rahul Ji"
3. NEVER use "Sir", "Ma'am", last name, or company name
4. IMPORTANT: The road is "Kolar Road" (NOT "Kolur Road")
5. Answer their question FIRST properly
6. ${shouldSuggestVisit ? 'You can GENTLY suggest site visit (as choice, not push)' : 'DO NOT mention site visit - just answer'}
7. If exploring, be supportive, don't push
8. Use ONLY inventory provided above
9. Never make up units
10. DO NOT include office address unless asked
11. SHORT reply (2-4 lines)
12. Complete sentences

REMEMBER: 
- Use "${nameWithJi}" (First Name + Ji)
- Location is "Kolar Road" (correct spelling)
- Be helpful, not pushy`;

    console.log('📝 Calling Gemini...');
    let result = await chat.sendMessage(prompt);
    let text = result.response.text().trim();
    
    // ✅ Fix Kolur to Kolar in response
    text = fixKolurToKolar(text);

    console.log(`📄 Reply: ${text.substring(0, 100)}...`);

    let isComplete = isResponseComplete(text);
    let attempts = 1;
    const maxAttempts = 3;

    while (!isComplete && attempts < maxAttempts) {
      attempts++;
      console.warn(`⚠️ Retrying (${attempts}/${maxAttempts})...`);
      
      const retryPrompt = `Customer: ${nameWithJi || 'Friend'}
Message: "${receivedText}"
Give COMPLETE reply in ${langLabel}. 2-3 sentences.
Address as "${nameWithJi}" (First Name + Ji).
The road is "Kolar Road" (NOT Kolur).
Do NOT include office address.`;

      try {
        result = await chat.sendMessage(retryPrompt);
        text = fixKolurToKolar(result.response.text().trim());
        isComplete = isResponseComplete(text);
        if (isComplete) break;
      } catch (retryErr) {
        break;
      }
    }

    if (!isComplete) {
      const nameStr = nameWithJi ? nameWithJi + ', ' : '';
      text = `${nameStr}thoda detail me batayein aap kya jaanna chahte hain? 😊`;
    }

    updateUserStage(userId, receivedText);
    return text;

  } catch (err) {
    console.error('❌ Gemini Error:', err.message);

    if (err.message.includes('SAFETY') || err.message.includes('candidate')) {
      chatHistories.delete(userId);
      userStages.delete(userId);
    }

    if (err.message.includes('429') || err.message.includes('quota')) {
      return nameWithJi ? `${nameWithJi}, ek second dijiye please 🙏` : `Ek second dijiye please 🙏`;
    }

    return fallback;
  }
}

// ────────────────────────────────────────────────
// AUTO-UPDATE STAGE
// ────────────────────────────────────────────────
function updateUserStage(userId, userMsg) {
  const msg = userMsg.toLowerCase();
  const currentStage = userStages.get(userId) || 'ongoing';

  if (currentStage === 'welcome' && /plot|flat|duplex|property|ghar|villa/i.test(msg)) {
    userStages.set(userId, 'property_type');
  } else if (/investment|self|khud|invest|rent/i.test(msg)) {
    userStages.set(userId, 'purpose');
  } else if (/budget|lakh|crore|karod|kitna/i.test(msg)) {
    userStages.set(userId, 'budget');
  } else if (/area|location|kahan|map|address/i.test(msg)) {
    userStages.set(userId, 'location');
  } else if (/visit|dekhna|site|saturday|sunday/i.test(msg)) {
    userStages.set(userId, 'site_visit');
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
  lastVisitSuggestion.delete(phone);
  res.json({ success: true, message: `Cleared: ${phone}` });
};

exports.clearAllChats = (req, res) => {
  const count = chatHistories.size;
  chatHistories.clear();
  userStages.clear();
  userNames.clear();
  userProjects.clear();
  userMessageCount.clear();
  lastVisitSuggestion.clear();
  res.json({ success: true, message: `Cleared ${count} sessions` });
};

// ────────────────────────────────────────────────
// MAIN WEBHOOK HANDLER
// ────────────────────────────────────────────────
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

    console.log('\n========== INCOMING ==========');

    if (body.object !== 'whatsapp_business_account') return;
    const value = body.entry?.[0]?.changes?.[0]?.value;
    if (!value || value.statuses) return;

    const messages = value.messages;
    if (!messages?.length) return;

    const message = messages[0];
    if (message.type !== 'text') return;

    const phoneNumber = message.from;
    const receivedText = message.text?.body?.trim() || '';
    const userName = value.contacts?.[0]?.profile?.name || 'Friend';
    const messageId = message.id;
    const msgTimestamp = new Date(parseInt(message.timestamp) * 1000);

    console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
    console.log(`💬 "${receivedText}"`);

    if (!receivedText || !phoneNumber) return;

    const inboundSaved = await saveMessage({
      phoneNumber, contactName: userName,
      direction: 'inbound', content: receivedText,
      waMessageId: messageId, timestamp: msgTimestamp,
    });

    if (inboundSaved && io) {
      io.emit('new_message', {
        conversation: inboundSaved.conversation,
        message: inboundSaved.newMessage,
      });
    }

    console.log('\n🤖 Generating reply...');
    const reply = await getGeminiReply(phoneNumber, userName, receivedText);
    console.log(`✅ Reply length: ${reply.length} chars`);

    const sent = await sendReply(phoneNumber, reply);

    if (sent) {
      const outboundSaved = await saveMessage({
        phoneNumber, direction: 'outbound',
        content: reply, timestamp: new Date(),
      });

      if (outboundSaved && io) {
        io.emit('new_message', {
          conversation: outboundSaved.conversation,
          message: outboundSaved.newMessage,
        });
      }
    }

    console.log('========== DONE ==========\n');

  } catch (error) {
    console.error('❌ Webhook Error:', error.message);
    console.error(error.stack);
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
// STARTUP LOGS
// ────────────────────────────────────────────────
const startupDate = getCurrentDateInfo();
console.log('\n====================================');
console.log('✅ Webhook Controller Loaded!');
console.log(`📅 Server Date: ${startupDate.today}`);
console.log(`⏰ Server Time: ${startupDate.time} IST`);
console.log(`🔑 GEMINI_API_KEY:  ${GEMINI_API_KEY ? 'SET ✅' : 'MISSING ❌'}`);
console.log(`📞 PHONE_NUMBER_ID: ${PHONE_NUMBER_ID ? 'SET ✅' : 'MISSING ❌'}`);
console.log(`🔐 ACCESS_TOKEN:    ${ACCESS_TOKEN ? 'SET ✅' : 'MISSING ❌'}`);
console.log(`🔒 VERIFY_TOKEN:    ${VERIFY_TOKEN}`);
console.log(`📡 META_API_URL:    ${META_API_URL}`);
console.log('====================================\n');