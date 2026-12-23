// // ════════════════════════════════════════════════════════════
// // webhookController.js — FAHRIST (kya kahan milega)
// // Kisi bhi cheez ko dhoondhne ke liye Ctrl+F karke 'SECTION <number>' likho
// //
// //   SECTION 1: IMPORTS — packages aur services (sabse upar)
// //   SECTION 2: CONFIG — project ka data (naam, location, price, media, bot ki pehchaan)
// //   SECTION 3: HELPERS — chhote kaam (text, naam, date/time, memory, state save)
// //   SECTION 4: DETECTORS — customer ne kya likha (language, intent, project, budget, din/time, objection)
// //   SECTION 5: REPLIES — bot ke fixed jawab (welcome, project intro, price, location, locality, objections, visit)
// //   SECTION 6: GEMINI AI — jahan fixed jawab nahi hota wahan AI (system prompt, hints, sheet data)
// //   SECTION 7: VISIT & BDM — site visit booking aur experts meeting
// //   SECTION 8: QUALIFICATION — purpose → budget → property type, phir project ka summary
// //   SECTION 9: MAIN LOGIC — har message ka rasta (rule ladder)
// //   SECTION 10: SENDING & QUEUE — reply bhejna, message queue, duplicate check, WhatsApp message handle
// //   SECTION 11: WEBHOOK & STARTUP — Meta webhook, chat clear, startup checks
// // ════════════════════════════════════════════════════════════


// // ════════════════════════════════════════════════════════════
// // SECTION 1: IMPORTS — packages aur services (sabse upar)
// // ════════════════════════════════════════════════════════════

// const { VertexAI } = require('@google-cloud/vertexai');

// const Conversation = require('../models/Conversation');

// const Message = require('../models/Message');

// const {
//   getUserState,
//   loadConversationHistory,
//   getLastBotMessage,
//   trackBotReply
// } = require('../services/conversationManager');

// const {
//   sendReply,
//   markAsReadWithTyping,
//   sendProjectMedia,
//   fixKolarSpelling,
//   humanDelayMs,
//   wait
// } = require('../services/actionHandler');

// const {
//   createNewLead,
//   updateLead,
//   autoUpdateStatus,
//   markColdLeads,
//   testConnection
// } = require('../services/sheetsService');

// const {
//   testInventoryConnection,
//   buildAIContext,
//   parsePrefs
// } = require('../services/inventoryService');

// const {
//   isBudgetDeferral
// } = require('../services/intentDetector');


// // ════════════════════════════════════════════════════════════
// // SECTION 2: CONFIG — project ka data (naam, location, price, media, bot ki pehchaan)
// // ════════════════════════════════════════════════════════════

// const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';

// const BASE_URL = process.env.RENDER_URL || process.env.SERVER_URL || 'http://localhost:5001';

// const MAX_CONTEXT_CHARS = 40000;

// // ────────────────────────────────────────────────────────────
// // PROJECTS: har project ka poora data EK hi block me.
// // Kisi project ka kuch badalna ho (price, intro, amenities, locality, uske khaas jawab) to bas us project ka block kholo.
// // Naya project jodna ho to ek naya block banao.
// //   name / area / link / type / keywords : naam, jagah, Google Maps link, type, aur customer jo spelling likh sakta hai
// //   price        : jo rate bot batata hai (sirf base rate; extra charges nahi)
// //   totalUnits   : poore project me kitne units (bache hue units nahi)
// //   media        : brochure / floor plan
// //   intro        : project ka pehla introduction (Hinglish + English)
// //   singleType   : true = is project me ek hi type hai, to type nahi puchhna
// //   typeQuestion : agar ek se zyada type hain to customer se kya puchhna hai
// //   amenities    : company se verify ki hui suvidhayein (Gemini ko bhi di jaati hain)
// //   locality     : aas-paas ka fixed jawab (null = Gemini sheet se batayega)
// //   summary      : qualification ke baad ka chhota summary
// //   replies      : is project ke khaas jawab (jaise far, investment), jo general objection ke jawab se pehle chalte hain
// // ────────────────────────────────────────────────────────────
// const PROJECTS = {
//   'Ultimate Heights': {
//     name: 'Ultimate Heights',
//     area: 'Bawadia Kalan, Bhopal',
//     link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
//     type: 'Flats (3-4 BHK)',
//     keywords: ['ultimate heights', 'ultimate hights', 'ultimate hieghts', 'heights', 'hights', 'bawadia', 'bawadiya'],
//     price: '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.20 Cr',
//     totalUnits: '135 units (about 7 acre)',
//     media: {
//       brochure: { url: `${BASE_URL}/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
//       floorPlan: { url: `${BASE_URL}/brochures/ultimate-heights-floorplan.pdf`, filename: 'Penthouse Floor Plan.pdf' }
//     },
//     intro: {
//       hinglish: `*Ultimate Heights* Bawadia Kalan mein hai 🏢 Yahan 3 aur 4 BHK flats hain, aur Pent House ka option bhi hai.\n\nAap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`,
//       english: `*Ultimate Heights* is at Bawadia Kalan 🏢 It has 3 and 4 BHK flats, and there's a Pent House option too.\n\nAre you looking at it for your own stay or as an investment?`
//     },
//     singleType: false,
//     typeQuestion: { hi: 'Aapko 4 BHK flat chahiye ya Pent House?', en: 'Are you looking for a 4 BHK flat or a Pent House?' },
//     amenities: [
//       'Club house & party hall',
//       'Swimming pool',
//       'Walking area',
//       '4 lifts',
//       '24-hour power backup (common areas)',
//       'STP',
//       'Underground water tank'
//     ],
//     locality: null,
//     summary: (typeVal, hi) => {
//     const flat = hi ? `4 BHK flat ₹1.05 Cr se` : `4 BHK flat from ₹1.05 Cr`;
//       const pent = hi ? `Pent House ₹1.20 Cr se` : `Pent House from ₹1.20 Cr`;
//       const price = typeVal === 'penthouse' ? pent : typeVal === 'flat' ? flat : `${flat}, ${pent}`;
//       return hi
//         ? `*Ultimate Heights* (Bawadia Kalan) mein ${price}. Club house, swimming pool, 4 lifts aur common area mein 24 ghante power backup hai 🏢`
//         : `*Ultimate Heights* (Bawadia Kalan): ${price}. It has a club house, swimming pool, 4 lifts and 24-hour power backup in common areas 🏢`;
//     },
//     replies: {}
//   },

//   'Signature Heritage': {
//     name: 'Signature Heritage',
//     area: 'Mahawadia, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['signature heritage', 'heritage', 'heritege', 'herritage', 'mahawadia', 'mahawadiya'],
//     price: '₹8,500/sqft (duplex)',
//     totalUnits: '43 duplex (2.5 acre)',
//     media: {
//       brochure: { url: `${BASE_URL}/brochures/signature-heritage-brochure.pdf`, filename: 'Signature Heritage Brochure.pdf' }
//     },
//     intro: {
//       hinglish: `Duplex ke liye humara project hai *Signature Heritage*, Kolar Road par 🏘️ 3 BHK independent duplex hain, club house, swimming pool aur mandir ke saath, aur sirf 43 homes ki gated community hai.\n\nAap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`,
//       english: `For duplex we have *Signature Heritage* on Kolar Road 🏘️ These are 3 BHK independent duplexes with a club house, swimming pool and temple, in a gated community of only 43 homes.\n\nAre you looking at it for your own stay or as an investment?`
//     },
//     singleType: true,
//     typeQuestion: null,
//     amenities: [
//       'Club house & party hall',
//       'Garden',
//       'Swimming pool',
//       'Gym & yoga room',
//       'Mandir',
//       'Shopping complex',
//       '30 ft entrance road',
//       'Underground water tank',
//       '24/7 security'
//     ],
//     locality: (lang) =>
//       lang === 'english'
//     ? `*Signature Heritage* is on Kolar Road, one of Bhopal's fast-growing areas 📍

// 🚗 *Connectivity*
// • On the six-lane Kolar Road
// • About 30 mins from Rani Kamlapati Railway Station
// • About 50 mins from Raja Bhoj Airport

// 🛒 *Daily needs*
// • D-Mart, Kolar is close by

// 🎓 *Nearby*
// • Holy Cross Sr. Sec. School
// • Mother Teresa Sr. Sec. School (1.9 km)
// • Ram Krishna Medical College
// • Police Station
// • Upcoming Government Convention Centre, Kolar Road, Bhopal.

// 🏘️ *Around the project*
// My City Township, Ultimate English Villas.
// Inside the project you also get *Club Heritage*, a swimming pool and a community temple 🏊

// The area is best understood in person. Shall I arrange a site visit for you?`
//     : `*Signature Heritage* Kolar Road par hai, jo Bhopal ke tezi se badhte areas mein se ek hai 📍

// 🚗 *Connectivity*
// • Six-lane Kolar Road par
// • Rani Kamlapati Railway Station se lagbhag 30 min
// • Raja Bhoj Airport se lagbhag 50 min

// 🛒 *Rozmarra ki zaroorat*
// • Kolar ka D-Mart paas mein hai

// 🎓 *Aas-paas*
// • Holy Cross Sr. Sec. School
// • Mother Teresa Sr. Sec. School (1.9 km)
// • Ram Krishna Medical College
// • Police Station
// • Upcoming Government Convention Centre, Kolar Road, Bhopal.

// 🏘️ *Project ke aas-paas*
// My City Township, Ultimate English Villas.

// Project ke andar *Club Heritage*, swimming pool aur community temple bhi hai 🏊

// Poora area site par aake dekhne se hi achhe se samajh aata hai. Kya main aapke liye site visit arrange karun?`,
//     summary: (typeVal, hi) => hi
//       ? `*Signature Heritage* (Kolar Road) mein 3 BHK independent duplex hain, 1000 aur 1200 sqft ke. Rate ₹8,500/sqft hai, yaani ₹85 lakh se shuru. Club house, swimming pool, mandir aur 24/7 security bhi hai 🏘️`
//       : `*Signature Heritage* (Kolar Road) has 3 BHK independent duplexes of 1000 and 1200 sqft. The rate is ₹8,500/sqft, starting at ₹85 lakh. It also has a club house, swimming pool, temple and 24/7 security 🏘️`,
//     replies: {
//       // Door hai: sirf Heritage ka jawab
//       far: {
//         hi: [`Ji {n}, aapko door lag raha hai, ye natural hai 😊 Par Kolar bhi kuch saal pehle door lagta tha, aur aaj wo kaafi develop ho chuka hai, aur aage bhi tezi se badh raha hai.\n\nAur door hone ke apne fayde bhi hain:\n🌿 City ki bheed aur traffic se door, hawa saaf aur shant mahaul\n🏘️ Sirf *43 duplex* ka chhota gated campus, to privacy bhi aur surrounding bhi achhi\n🏬 Project ke saath hi commercial complex hai, shops aur daily use ki cheezein ke liye aapko bahar kam jana padega\n🔒 Boundary wall, gated entry aur street lighting se safety bhi\n🏥 Hospitals aas-paas (JK Hospital 8.2 km), school *1.9 km*, D-Mart *5 km*\n🏊 Club house, pool aur mandir project ke andar\n\nEk baar site par aakar khud dekh lijiye, door ka ehsaas aksar badal jata hai. Kya main site visit schedule kar dun, ya pehle humare experts ke saath meeting rakhein?`],
//         en: [`I understand {n} 😊 Kolar also felt far a few years ago, and today it is well developed and growing fast.\n\nBeing a little away has its benefits too:\n🌿 Away from city crowd and traffic, cleaner air and a calm environment\n🏘️ A small gated campus of just *43 duplexes*, so more privacy and a better surrounding\n🏬 A commercial complex right next to the project, so you need to go out less for daily needs\n🔒 Boundary wall, gated entry and street lighting for safety\n🏥 Hospitals nearby (JK Hospital 8.2 km), school *1.9 km*, D-Mart *5 km*\n🏊 Club house, pool and mandir inside the project\n\nDo see it yourself, the distance often feels different once you visit. Shall I schedule a site visit, or a meeting with our experts first?`]
//       },
//       // Investment / appreciation / returns ka pitch
//       investment: (lang) => lang === 'english'
//         ? `That's even better {n} 👍 *Signature Heritage* is in the *prelaunch stage*, and Kolar Road is a developed, fast-growing area. In an area like this there is every possibility of good appreciation.\n\nIn our earlier projects, some customers have seen up to *60%* appreciation, and we have delivered all our projects within the possession time ✅\n\nOur experts can walk you through the details with real examples. Shall I fix a meeting, or would you like to visit the site first?`
//         : `Ye aur achhi baat hai {n} 👍 *Signature Heritage* abhi *prelaunch stage* me hai, aur Kolar Road ek developed aur tezi se badhta area hai. Aise area me appreciation ki *puri sambhavna* rehti hai.\n\nHumare purane projects me kuch customers ko up to *60%* tak appreciation mila hai, aur humne apne saare projects possession time ke andar deliver kiye hain ✅\n\nHumare experts aapko real examples ke saath poori detail samjha denge. Kya main meeting fix kar dun, ya pehle site visit karna chahenge?`
//     }
//   },

//   'Signature Paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
//     type: 'Plots',
//     keywords: ['signature paradise', 'paradise', 'pardise', 'paradice', 'pardice', 'paradis', 'pardeise', 'peradise', 'satgarhi', 'satgadhi', 'satgarh'],
//     price: '₹4,200/sqft (plots)',
//     totalUnits: '303 plots (16.5 acre)',
//     media: {
//       brochure: { url: `${BASE_URL}/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
//     },
//     intro: {
//       hinglish: `*Signature Paradise* Kolar Road par Satgarhi mein hai 🌳 Yahan residential plots hain, 1100 aur 1500 sqft ke.\n\nAap plot khud ghar banane ke liye dekh rahe hain ya investment ke liye?`,
//       english: `*Signature Paradise* is at Satgarhi on Kolar Road 🌳 It has residential plots of 1100 and 1500 sqft.\n\nAre you looking at a plot to build your own home or as an investment?`
//     },
//     singleType: true,
//     typeQuestion: null,
//     amenities: [
//       'Club house & party hall',
//       '3.5 acre garden',
//       'Mandir',
//       'Badminton court',
//       'Open-air theatre',
//       'Gazebos',
//       '50 ft entrance road and 30 ft internal roads',
//       '2 lakh litre underground water tank',
//       '24/7 security'
//     ],
//     locality: null,
//     summary: (typeVal, hi) => hi
//       ? `*Signature Paradise* (Satgarhi, Kolar Road) mein 1100 aur 1500 sqft ke plots hain. Rate ₹4,200/sqft hai, yaani 1100 sqft ₹46.2 lakh aur 1500 sqft ₹63 lakh. 3.5 acre ka garden, club house aur 24/7 security bhi hai 🌳`
//       : `*Signature Paradise* (Satgarhi, Kolar Road) has plots of 1100 and 1500 sqft. The rate is ₹4,200/sqft, so 1100 sqft is ₹46.2 lakh and 1500 sqft is ₹63 lakh. It also has a 3.5 acre garden, club house and 24/7 security 🌳`,
//     replies: {}
//   },

//   'Ultimate English Villas': {
//     name: 'Ultimate English Villas',
//     area: 'Borda, Bhopal',
//     link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
//     type: '2 BHK EWS Flats',
//     keywords: ['ultimate english', 'english villas', 'english villa', 'villas', 'villa', 'borda'],
//     price: '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
//     totalUnits: '504 units (18 acre)',
//     media: {
//       brochure: { url: `${BASE_URL}/brochures/english-villas-brochure.pdf`, filename: 'English Villas Brochure.pdf' }
//     },
//     intro: {
//       hinglish: `*Ultimate English Villas* Borda mein hai 🏠 Yahan duplex, plots aur flats, teeno options hain.\n\nAap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`,
//       english: `*Ultimate English Villas* is at Borda 🏠 It has duplexes, plots and flats.\n\nAre you looking at it for your own stay or as an investment?`
//     },
//     singleType: false,
//     typeQuestion: { hi: 'Aapko duplex chahiye, plot ya flat?', en: 'Are you looking for a duplex, a plot or a flat?' },
//     amenities: [
//       'Club house & party hall',
//       'Gardens & children\'s play area',
//       'Swimming pool',
//       'Gym & yoga room',
//       'Mandir',
//       'STP',
//       'Underground water tank',
//       '24/7 security',
//       'Company\'s shopping complex on the main road'
//     ],
//     locality: (lang) =>
//       lang === 'english'
//     ? `*Ultimate English Villas* is at Borda, just about 300-400 metres from Signature Heritage on Kolar Road, one of Bhopal's fast-growing areas 📍

// 🚗 *Connectivity*
// • Close to the six-lane Kolar Road
// • About 30 mins from Rani Kamlapati Railway Station
// • About 50 mins from Raja Bhoj Airport

// 🛒 *Daily needs*
// • D-Mart, Kolar is close by

// 🎓 *Nearby*
// • Holy Cross Sr. Sec. School
// • Mother Teresa Sr. Sec. School (1.2 km)
// • Ram Krishna Medical College
// • Police Station
// • Upcoming Government Convention Centre, Kolar Road, Bhopal.

// 🏘️ *Around the project*
// Signature Heritage (about 300-400 metres away), My City Township.

// The area is best understood in person. Shall I arrange a site visit for you?`
//     : `*Ultimate English Villas* Borda mein hai, Kolar Road par Signature Heritage se sirf lagbhag 300-400 meter ki doori par. Kolar Road Bhopal ke tezi se badhte areas mein se ek hai 📍

// 🚗 *Connectivity*
// • Six-lane Kolar Road ke paas
// • Rani Kamlapati Railway Station se lagbhag 30 min
// • Raja Bhoj Airport se lagbhag 50 min

// 🛒 *Rozmarra ki zaroorat*
// • Kolar ka D-Mart paas mein hai

// 🎓 *Aas-paas*
// • Holy Cross Sr. Sec. School
// • Mother Teresa Sr. Sec. School (1.2 km)
// • Ram Krishna Medical College
// • Police Station
// • Upcoming Government Convention Centre, Kolar Road, Bhopal.

// 🏘️ *Project ke aas-paas*
// Signature Heritage (lagbhag 300-400 meter door), My City Township.

// Poora area site par aake dekhne se hi achhe se samajh aata hai. Kya main aapke liye site visit arrange karun?`,
//     summary: (typeVal, hi) => {
//     const price = typeVal === 'plot' ? (hi ? ` Plots ₹4,999/sqft se hain.` : ` Plots start at ₹4,999/sqft.`)
//         : typeVal === 'flat' ? (hi ? ` 2 BHK flat ₹25 lakh se hai.` : ` The 2 BHK flat starts at ₹25 lakh.`) : '';
//       return hi
//         ? `*Ultimate English Villas* (Kolar Road) mein duplex, plots aur flats hain.${price} Club house, swimming pool, gym aur 24/7 security bhi hai 🏠`
//         : `*Ultimate English Villas* (Kolar Road) has duplexes, plots and flats.${price} It also has a club house, swimming pool, gym and 24/7 security 🏠`;
//     },
//     replies: {}
//   },

//   'My City': {
//     name: 'My City',
//     area: 'Kalapani, Bhopal',
//     link: null,
//     type: 'Plots',
//     keywords: ['my city', 'mycity', 'kalapani', 'kala pani'],
//     price: '₹2,000/sqft (plots)',
//     totalUnits: null, // total units pata nahi: bot number nahi batayega
//     media: {
//       brochure: { url: `${BASE_URL}/brochures/my-city-brochure.pdf`, filename: 'My City Brochure.pdf' }
//     },
//     intro: {
//       hinglish: `*My City* Kalapani mein hai 📍 Yahan 800 sqft ke residential plots hain.\n\nAap plot khud ghar banane ke liye dekh rahe hain ya investment ke liye?`,
//       english: `*My City* is at Kalapani 📍 It has residential plots of 800 sqft.\n\nAre you looking at a plot to build your own home or as an investment?`
//     },
//     singleType: true,
//     typeQuestion: null,
//     amenities: ['Gated campus with 24/7 security', 'Gardens', 'Water tank'],
//     locality: null,
//     summary: (typeVal, hi) => hi
//       ? `*My City* (Kalapani) mein 800 sqft ka plot hai, rate ₹2,000/sqft, yaani ₹16 lakh. Gated campus, garden aur 24/7 security hai 📍`
//       : `*My City* (Kalapani) has an 800 sqft plot at ₹2,000/sqft, which is ₹16 lakh. It is a gated campus with a garden and 24/7 security 📍`,
//     replies: {}
//   }
// };

// // Neeche ke naam purane code ke liye PROJECTS se hi bante hain (inhe alag se mat badlo)
// const PROJECT_LOCATIONS = Object.fromEntries(
//   Object.values(PROJECTS).map((p) => [p.name.toLowerCase(), { name: p.name, area: p.area, link: p.link, type: p.type, keywords: p.keywords }])
// );

// const PROJECT_PRICING = Object.fromEntries(
//   ['Ultimate Heights', 'Ultimate English Villas', 'Signature Paradise', 'Signature Heritage', 'My City'].map((n) => [n, PROJECTS[n].price])
// );

// const PROJECT_MEDIA = Object.fromEntries(Object.values(PROJECTS).map((p) => [p.name, p.media]));

// const PROJECT_INTRO = Object.fromEntries(Object.values(PROJECTS).map((p) => [p.name, p.intro]));

// const OFFICE_INFO = {
//   name: 'Signature Group Head Office',
//   address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
//   link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
// };

// // Bot ki pehchaan (yahan se naam / designation badal sakte ho)
// const BOT_IDENTITY = {
//   // name: 'Rajiv',
//   designation: 'Property Specialist Advisor',
//   company: 'Signature Group'
// };


// // ════════════════════════════════════════════════════════════
// // SECTION 3: HELPERS — chhote kaam (text, naam, date/time, memory, state save)
// // ════════════════════════════════════════════════════════════

// const norm = (t) => (t || '').toLowerCase().trim();

// const wordCount = (t) => norm(t).split(/\s+/).filter(Boolean).length;

// const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// const capFirst = (t) => (typeof t === 'string' ? t.replace(/^([a-z])/, (ch) => ch.toUpperCase()) : t);

// const fixSpell = (t) => (typeof fixKolarSpelling === 'function' ? fixKolarSpelling(t) : t);

// function stripLeadingName(text, firstName) {
//   const re = new RegExp(`^(?:ji\\s+)?${firstName}\\s+ji\\s*[,!:\\-]?\\s*`, 'i');
//   const re2 = new RegExp(`^(?:ji\\s+)?${firstName}\\s*[,!:]\\s*`, 'i');
//   const out = text.replace(re, '').replace(re2, '');
//   return out ? out.charAt(0).toUpperCase() + out.slice(1) : text;
// }

// function getFirstName(fullName) {
//   if (!fullName) return '';
//   const skip = ['group', 'company', 'ltd', 'pvt', 'signature', 'realty', 'properties'];
//   const words = fullName.trim().split(/\s+/).filter(Boolean);
//   let name = words[0] || '';
//   if (skip.includes(name.toLowerCase()) && words.length > 1) name = words[1];
//   return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
// }

// function isValidName(name) {
//   if (!name || name === 'Friend') return false;
//   if (name.trim().length < 2) return false;
//   return /[a-zA-Z\u0900-\u097F]/.test(name);
// }

// function extractNameFromMessage(text) {
//   const m = (text || '').match(/(?:my name is|i am|i'm|myself|mera naam|mera name)\s+([a-zA-Z]+)/i);
//   if (m && m[1]) {
//     const name = m[1].trim();
//     const common = ['hi', 'hello', 'ok', 'yes', 'no', 'looking', 'interested'];
//     if (!common.includes(name.toLowerCase()) && name.length >= 3) {
//       return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
//     }
//   }
//   return null;
// }

// // The customer's name is intentionally NOT repeated in every reply (it feels robotic).
// // It is used only in the welcome message and, rarely, by the AI.
// function nameStr() {
//   return '';
// }

// function getCurrentIST() {
//   return new Date(Date.now() + 5.5 * 60 * 60 * 1000);
// }

// function getSmartDate(dayInput) {
//   const ist = getCurrentIST();
//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
//   const format = (d) => `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
//   const input = norm(dayInput);
//   if (!input) return null;

//   const addDays = (n) => { const d = new Date(ist); d.setUTCDate(ist.getUTCDate() + n); return format(d); };
//   if (input === 'today') return addDays(0);
//   if (input === 'tomorrow') return addDays(1);
//   if (input === 'parso') return addDays(2);

//   const dayMap = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
//   if (dayMap[input] !== undefined) {
//     const diff = (dayMap[input] - ist.getUTCDay() + 7) % 7 || 7;
//     return addDays(diff);
//   }
//   return null;
// }

// function getBookingTimestamp() {
//   const ist = getCurrentIST();
//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
//   let h = ist.getUTCHours();
//   const m = String(ist.getUTCMinutes()).padStart(2, '0');
//   const ampm = h >= 12 ? 'PM' : 'AM';
//   h = h % 12 || 12;
//   return `${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${h}:${m} ${ampm}`;
// }

// async function saveState(state) {
//   try { await state.save(); } catch (e) { console.error('State save error:', e.message); }
// }

// async function saveMessage({ phoneNumber, contactName, direction, content, waMessageId = '', timestamp = new Date(), io = null }) {
//   try {
//     const update = {
//       phoneNumber,
//       lastMessage: content,
//       lastMessageTime: timestamp,
//       lastMessageAt: timestamp
//     };
//     if (contactName) { update.contactName = contactName; update.name = contactName; }
//     if (direction === 'inbound') update.$inc = { unreadCount: 1 };

//     const conversation = await Conversation.findOneAndUpdate(
//       { phoneNumber },
//       update,
//       { returnDocument: 'after', upsert: true }
//     );

//     const newMessage = await Message.create({
//       conversationId: conversation._id,
//       phoneNumber,
//       direction: direction === 'inbound' ? 'inbound' : 'outbound',
//       sender: direction === 'inbound' ? 'user' : 'bot',
//       type: 'text',
//       content,
//       text: content,
//       body: content,
//       message: content,
//       waMessageId,
//       status: direction === 'outbound' ? 'sent' : 'received',
//       timestamp
//     });

//     if (io) {
//       io.emit('new_message', { conversation, message: newMessage });
//       io.emit('conversation_updated', conversation);
//     }
//     return { conversation, newMessage };
//   } catch (err) {
//     console.error('❌ Save Message Error:', err.message);
//     return null;
//   }
// }

// // Result helper: replies + optional action after replies are sent
// const R = (replies, after = null) => ({ replies: replies.filter(Boolean), after });

// // Short-lived "what did the bot just offer?" memory (visit / senior call / which project)
// const pendingOffers = new Map();

// const PENDING_TTL = 15 * 60 * 1000;

// function setPending(phone, type) { pendingOffers.set(phone, { type, exp: Date.now() + PENDING_TTL }); }

// function getPending(phone) {
//   const p = pendingOffers.get(phone);
//   if (!p) return null;
//   if (p.exp < Date.now()) { pendingOffers.delete(phone); return null; }
//   return p;
// }

// function clearPending(phone) { pendingOffers.delete(phone); }

// const priceGivenAt = new Map();   // phone|project → time the canned price card was sent

// const nameCounter = new Map();    // phone → number of AI replies (to use the name rarely)

// const prefsMemory = new Map();    // phone → remembered customer preferences (corner / size / facing)

// // Budget batane se bach raha customer
// const budgetPushedAt = new Map(); // memory mein; restart par reset (theek hai)


// // ════════════════════════════════════════════════════════════
// // SECTION 4: DETECTORS — customer ne kya likha (language, intent, project, budget, din/time, objection)
// // ════════════════════════════════════════════════════════════

// const HINGLISH_MARKERS = /\b(hai|hain|ha|hu|hun|nhi|nahi|kya|ka|ke|ki|ko|me|mein|aap|apna|apka|batao|bataiye|bataye|chahiye|chahta|chahte|kitne|kitna|kitni|kon|kaun|kaunsa|kahan|kaha|kab|kal|aaj|parso|abhi|wala|wali|bale|baat|dekhna|dekhne|rha|rhi|raha|rahi|karo|kijiye|kar|do|dijiye|haan|han|acha|accha|theek|thik|sahi|mujhe|muje|mera|meri|hume|humko|yahan|wahan|bhi|aur|lekin|par|se)\b/i;

// function detectLanguage(text, previous) {
//   if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
//   if (HINGLISH_MARKERS.test(text)) return 'hinglish';
//   if (wordCount(text) >= 3 && /^[\x00-\x7F]+$/.test(text)) return 'english';
//   return previous || 'hinglish';
// }

// const RUDE_RE = /\b(madarchod|behenchod|bhosdi\w*|chutiya\w*|gandu|randi|fuck\w*|bastard|harami\w*|kutta|kamina|bsdk|mc|bc)\b/i;

// const isRude = (t) => RUDE_RE.test(t);

// const AFFIRM_RE = /^(haan+|han+|ha|haa|yes|yep|yeah|yup|sure|ok|okay|ji|ji haan|ji ha|bilkul|sahi|theek hai|thik hai|kar do|kijiye|kardo|zaroor|please|done)[\s.!]*$/i;

// const NEGATIVE_RE = /^(nahi|nhi|no|nope|na|abhi nahi|abhi nhi|baad me|later|not now|rehne do)[\s.!]*$/i;

// const isAffirmative = (t) => AFFIRM_RE.test(norm(t));

// const isNegative = (t) => NEGATIVE_RE.test(norm(t));

// const isGreeting = (t) =>
//   wordCount(t) <= 5 &&
//   /^(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam)\b/i.test(norm(t));

// const isDirectBDMRequest = (t) =>
//   /\b(bdm|sales team|senior se|expert|experts|team se|manager se|owner se|call me|callback|call back|call karo|call kar do|call kijiye|phone karo|talk to (someone|senior|manager)|speak to (someone|senior|manager)|baat karni|baat karna|baat karwa|baat kara)\b/i.test(t);

// const isLocationRequest = (t) =>
//   /\b(location|address|map|kahan|kahaan|kidhar|where|direction|directions|locate|located)\b/i.test(t) ||
//   /\bpata\b(?!\s*(nhi|nahi))/i.test(t);

// const isPriceQuery = (t) => /\b(price|pricing|rate|rates|cost|kimat|keemat|qeemat|daam|dam)\b/i.test(t);

// const isDetailsRequest = (t) =>
//   /\b(brochure|pdf|details?|jaankari|information|info|floor\s*plan|catalog|catalogue)\b/i.test(t);

// const isVisitRequest = (t) =>
//   /\b(site visit|visit|dekhne aana|dekhne aaun|dekhne aaunga|dekhna chahta|dekhna chahte|aana chahta|aana chahte|aaunga|aaungi|milna chahta)\b/i.test(t);

// // Anything about units / inventory / specifics should go to Gemini with live sheet data
// const isInventoryDetailQuery = (t) =>
//   /\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|plot\s*(no|number|num|nos)|available|availability|avail|availble|kitne\s*(plot|unit|flat|duplex)|kitni\s*(plot|unit)|khali|bacha|bache|booked|sold|inventory|sqft|sq\s*ft)\b/i.test(t);

// const needsMathOrSpecifics = (t) => /\d/.test(t) || /\b(total|kul|sqft|sq\s*ft|size)\b/i.test(t);

// // "Price jada hai / bahut high hai / discount do" → needs a caring reply, NOT the price card
// const isPriceObjection = (t) => {
//   const s = norm(t);
//   if (/\b(mehn?ga|mehenga|mahenga|mahanga|mehangi|mehngi|costly|expensive)\b/.test(s)) return true;
//   if (/(too\s+(high|much)|budget\s+se\s+(bahar|jada|zyada|jyada)|discount|negotiat|kam\s+kar(o|do|na|iye)|thoda\s+kam|(price|rate|daam|kimat|cost)\s+(thoda\s+)?kam|reduce)/.test(s)) return true;
//   return /\b(price|rate|rates|cost|daam|dam|kimat|keemat|pricing|amount|paisa|paise)\b/.test(s) &&
//          /\b(jada|jyada|zyada|zyaada|high|bahut|bhut|bohot|bahot|heavy|over)\b/.test(s);
// };

// // Customer aas-paas ki locality / connectivity puchh raha hai
// const isLocalityQuery = (t) =>
//   /\b(aas\s*paas|aaspaas|nearby|near\s*by|locality|neighbou?rhood|connectivity|school|schools|college|hospital|medical|airport|station|railway|(area|jagah|location)\s*(kaisa|kaisi|kesa|kaise)|kya\s*kya\s*(hai|h)\s*(wahan|vahan|aas))\b/i.test(t);

// // Remember what the customer asked for (corner, non-corner, size, facing) so follow-ups like "1000 sqft chaiye" keep the earlier filter
// function updatePrefs(phone, text, project) {
//   const now = Date.now();
//   let mem = prefsMemory.get(phone);
//   if (!mem || mem.exp < now || mem.project !== project) mem = { prefs: {}, project };
//   const fresh = parsePrefs(norm(text));
//   let merged = { ...mem.prefs, ...fresh };
//   if (!fresh.unitNo) delete merged.unitNo;
//   const general = /\b(kitne|kitni|total|sabhi|saare|sare|all)\b/.test(norm(text)) && !Object.keys(fresh).length;
//   if (general) merged = {};
//   prefsMemory.set(phone, { prefs: merged, project, exp: now + 15 * 60 * 1000 });
//   return merged;
// }

// function detectProjectFromAnyText(text) {
//   if (!text) return null;
//   const t = text.toLowerCase();
//   let best = null;
//   let bestLen = 0;
//   for (const project of Object.values(PROJECT_LOCATIONS)) {
//     for (const kw of project.keywords) {
//       if (t.includes(kw) && kw.length > bestLen) {
//         best = project;
//         bestLen = kw.length;
//       }
//     }
//   }
//   return best;
// }

// function detectPropertyType(text) {
//   const t = norm(text);
//   if (/\b(flat|flats|apartment|apartments)\b/.test(t)) return 'flat';
//   if (/\b(plot|plots|land|zameen|jameen)\b/.test(t)) return 'plot';
//   if (/\bduplex\b/.test(t)) return 'duplex';
//   if (/\b(villa|villas)\b/.test(t)) return 'villa';
//   return null;
// }

// function getPropertyTypeProject(propertyType) {
//   const map = {
//     flat: PROJECT_LOCATIONS['ultimate heights'],
//     plot: PROJECT_LOCATIONS['signature paradise'],
//     duplex: PROJECT_LOCATIONS['signature heritage'],
//     villa: PROJECT_LOCATIONS['ultimate english villas']
//   };
//   return map[propertyType] || null;
// }

// function detectBHK(text) {
//   const m = (text || '').match(/\b([1-5])\s*bhk\b/i);
//   return m ? `${m[1]} BHK` : null;
// }

// function extractBudget(text) {
//   const m = (text || '').match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
//   return m ? `${m[1]} ${m[2]}` : null;
// }

// function extractDay(text) {
//   const t = norm(text);
//   if (/\b(today|aaj)\b/.test(t)) return 'today';
//   if (/\b(tomorrow|kal)\b/.test(t)) return 'tomorrow';
//   if (/\b(parso|parson|day\s*after)\b/.test(t)) return 'parso';
//   const days = [
//     ['monday', /\b(monday|somvar|somwar|mon)\b/],
//     ['tuesday', /\b(tuesday|mangalvar|mangalwar|tue|tues)\b/],
//     ['wednesday', /\b(wednesday|budhvar|budhwar|wed)\b/],
//     ['thursday', /\b(thursday|guruvar|guruwar|veervar|thu|thurs)\b/],
//     ['friday', /\b(friday|shukravar|shukrawar|fri)\b/],
//     ['saturday', /\b(saturday|shanivar|shaniwar|sat|weekend)\b/],
//     ['sunday', /\b(sunday|ravivar|raviwar|sun)\b/]
//   ];
//   for (const [name, re] of days) if (re.test(t)) return name;
//   return null;
// }

// function extractTime(text) {
//   const t = norm(text);
//   let m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
//   if (m) return `${m[1]}:${m[2] || '00'} ${m[3].toUpperCase()}`;
//   m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(baje|bje|o'?clock)\b/);
//   if (m) {
//     let h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return `12:${m[2] || '00'} PM`;
//     return `${h}:${m[2] || '00'}`;
//   }
//   m = t.match(/^(\d{1,2})(?::(\d{2}))?$/);
//   if (m) {
//     const h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return '12:00 PM';
//   }
//   if (/\b(subah|subha|morning|savere)\b/.test(t)) return 'Morning';
//   if (/\b(dopahar|afternoon|lunch)\b/.test(t)) return 'Afternoon';
//   if (/\b(shaam|sham|evening)\b/.test(t)) return 'Evening';
//   return null;
// }

// function detectObjection(text) {
//   return OBJECTIONS.find((o) => o.test.test(text)) || null;
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 5: REPLIES — bot ke fixed jawab (welcome, project intro, price, location, locality, objections, visit)
// // ════════════════════════════════════════════════════════════

// // Time ke hisaab se greeting (India time)
// function getTimeGreeting() {
//   const h = getCurrentIST().getUTCHours();
//   if (h >= 5 && h < 12) return 'Good Morning';
//   if (h >= 12 && h < 17) return 'Good Afternoon';
//   return 'Good Evening';
// }

// // Welcome message: greeting → hum kaun → company intro → "kya madad kar sakta hu?"
// function buildWelcomeMessages(name, lang) {
//   const firstName = isValidName(name) ? getFirstName(name) : '';
//   const nameWithJi = firstName ? ` ${firstName} Ji` : '';
//   const greet = getTimeGreeting();
//   const { designation, company } = BOT_IDENTITY;

//   if (lang === 'english') {
//     return [
// `${greet}${nameWithJi}! I'm a ${designation} at ${company}, Bhopal.

// We've been working in Real Estate for the last 37 years across 3 states and 10 cities. So far we have delivered 7,000+ properties and 3.33 crore sq. ft. of area on time.

// We have these options: 
// 🏢 Flats - 2/3/4 BHK
// 🏘️ Duplex - 3 BHK
// 🌳 Plots - Residential

// How can I help you with anything related to property?`
//     ];
//   }

//   return [
// `${greet}${nameWithJi}! Main ${company}, Bhopal se ${designation} hoon.

// Hum last 37 years se Real Estate mein 3 states, 10 cities mein kaam kar chuke hain. Humne ab tak 7,000+ properties aur 3.33 crore sq. ft. area on time deliver kiya hain.

// Humare paas ye options hain:
// 🏢 Flats - 2/3/4 BHK
// 🏘️ Duplex - 3 BHK
// 🌳 Plots - Residential

// Property se related main aapki kya madad kar sakta hu?`
//   ];
// }

// // Har project ka chhota intro (end mein script ka pehla qualifying sawaal)
// function buildProjectIntro(projectName, lang) {
//   const intro = PROJECT_INTRO[projectName];
//   if (!intro) return null;
//   return lang === 'english' ? intro.english : intro.hinglish;
// }

// // Customer ne sirf type bola (flat / plot / duplex / villa)
// // Dono tarah se call ho sakta hai: (type, lang) ya (type, name, lang)
// function buildPropertyTypeReply(type, a, b) {
//   const lang = b || a;

//   if (type === 'duplex') return buildProjectIntro('Signature Heritage', lang);
//   if (type === 'villa') return buildProjectIntro('Ultimate English Villas', lang);

//   const m = {
//     flat: {
//       english: `For flats we have two projects:\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nWhich one would you like to know about?`,
//       hinglish: `Flats ke liye humare paas do projects hain:\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nKiske baare mein bataun?`
//     },
//     plot: {
//       english: `For plots we have two projects:\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 1100 & 1500 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nWhich one would you like to know about?`,
//       hinglish: `Plots ke liye humare paas do projects hain:\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 1100 & 1500 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nKiske baare mein bataun?`
//     }
//   };
//   return m[type]?.[lang] || null;
// }

// function buildBudgetDeferralReply(lang, name) {
//   const first = isValidName(name) ? getFirstName(name) : '';
//   const who = first ? `${first} Ji` : 'Ji';
//   return lang === 'english'
//     ? `I completely understand ${who}. Budget is an important factor, and we have properties ranging from *₹25 Lakhs to ₹2 Crore*. If you can share your budget, I'll be able to guide you much better 😊`
//     : `${who}, main aapki baat se bilkul sehmat hu. Budget ek important cheez hai, aur humare paas *₹25 Lakh se ₹2 Crore* tak ki properties hain. Agar aap apna budget bata dein, to main aapko sahi guidance de paunga 😊`;
// }

// // Real customer ke common objections
// // NOTE: price / discount / mehenga wale objections step 5b (isPriceObjection → Gemini) sambhalta hai.
// // NOTE: agar loan/possession ka jawab Gemini (live sheet) se dilwana ho, to un 2 entries ko DELETE kar do.
// const OBJECTIONS = [
//   // {
//   //   key: 'think_later',
//   //   test: /\b(sochke|soch\s*ke|sochunga|soch\s*lunga|will\s*think|let\s*me\s*think|think\s*about)\b/i,
//   //   hi: [
//   //     `Bilkul {n}, aaram se soch lijiye 🙏 Tab tak main details bhej deta hu, taaki aap compare kar sakein. Kaunsa project bhejun?`,
//   //     `Koi jaldi nahi {n}. Decision sochke hi lena chahiye 😊 Chahein to brochure bhej deta hu, aap family ke saath dekh lijiye.`
//   //   ],
//   //   en: [`Of course {n}, take your time 🙏 I can share the details meanwhile so you can compare. Which project should I send?`]
//   // },
//   {
//     key: 'ask_family',
//     test: /\b(family\s*se|ghar\s*wal|wife\s*se|husband\s*se|papa\s*se|parents\s*se|discuss\s*karna|puchna\s*padega|puchna\s*hoga)\b/i,
//     hi: [`Bilkul {n}, itna bada decision family ke saath hi lena chahiye 🙏 Chahein to site visit family ke saath rakh lete hain, sabko ek saath dikha dein.`],
//     en: [`Absolutely {n}, such a big decision is best made with family 🙏 We can plan a site visit with everyone together if you like.`]
//   },
//   {
//     key: 'loan',
//     test: /\b(loan|emi|home\s*loan|funding)\b/i,
//     hi: [`{n}, loan ke options ke baare mein humari team aapko poori detail se guide karegi 😊 Aap loan lena chahenge ya self-funding hogi?`],
//     en: [`Sure {n}, our team will guide you in detail about loan options 😊 Will you be taking a loan or self-funding?`]
//   },
//   {
//     key: 'possession',
//     test: /\b(possession|kab\s*tak\s*(milega|mil\s*jayega|ready)|delivery\s*kab|ready\s*to\s*move|handover)\b/i,
//     hi: [`{n}, humara possession time booking se 2 saal ka hai 🙏 Ab tak humne jo possession time diya hai, uske andar hi apni saari properties deliver ki hain.`],
//     en: [`{n}, Our possession timeline is 2 years from the date of booking. 🙏 To date, we have delivered all our properties well within the promised possession timelines.`]
//   },
//   {
//     key: 'not_interested',
//     test: /\b(interested\s*nahi|interested\s*nhi|not\s*interested|zaroorat\s*nahi|need\s*nahi|abhi\s*nahi\s*lena)\b/i,
//     hi: [`Koi baat nahi {n}, aapke samay ke liye dhanyawad 🙏 Kabhi bhi property ke baare mein jaanna ho to zaroor message kijiyega.`],
//     en: [`No problem {n}, thank you for your time 🙏 Feel free to message anytime if you need property help.`]
//   },
//   {
//     key: 'competitor',
//     test: /\b(dusri\s*property|aur\s*bhi\s*dekh|compare|kisi\s*aur\s*se|other\s*builder|dusre\s*builder)\b/i,
//     hi: [`Bilkul {n}, compare karna sahi hai 👍 Rate ke saath location, construction quality aur builder ka delivery record bhi dekhiye. Hum 37 saal se kaam kar rahe hain aur 7,000+ properties deliver kari hain. Aap kya compare kar rahe hain, rate ya location?`],
//     en: [`Absolutely {n}, comparing is wise 👍 Along with the rate, do look at location, construction quality and the builder's delivery record. We have 37 years of experience and have delivered 7,000+ properties. What are you comparing, the rate or the location?`]
//   },
//   {
//     key: 'far',
//     projectOnly: true, // jawab PROJECTS[..].replies.far me hai (abhi sirf Heritage)
//     test: /\b(bahut\s*(dur|door)|(dur|door)\s*(hai|h|lag|padega)|far\s*(away|from)|too\s*far|kaafi\s*(dur|door))\b/i
//   },
// ];

// function buildObjectionReply(obj, lang, name, projectName) {
//   const first = isValidName(name) ? getFirstName(name) : '';
//   const n = first ? `${first} Ji` : 'Ji';
//   // Pehle us project ka apna jawab (PROJECTS[..].replies[key]), nahi to general jawab
//   const own = projectName && PROJECTS[projectName] && PROJECTS[projectName].replies && PROJECTS[projectName].replies[obj.key];
//   const list = lang === 'english' ? (own ? own.en : obj.en) : (own ? own.hi : obj.hi);
//   return pick(list).replace(/\{n\}/g, n);
// }

// // Aas-paas ka fixed jawab: har project ke block (PROJECTS[..].locality) se aata hai
// function buildLocalityReply(projectName, lang) {
//   const fn = PROJECTS[projectName] && PROJECTS[projectName].locality;
//   return fn ? fn(lang) : null;
// }

// function buildLocationReply(project, lang, name) {
//   const n = nameStr(name);
//   let reply = lang === 'english'
//     ? `${n}here's *${project.name}* location 📍\n\n${project.area}`
//     : `${n}*${project.name}* ka location 📍\n\n${project.area}`;
//   if (project.link) reply += `\n\n${project.link}`;
//   return fixSpell(reply);
// }

// function buildOfficeReply(lang, name) {
//   const n = nameStr(name);
//   return lang === 'english'
//     ? `${n}here's our head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`
//     : `${n}yeh raha hamara head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`;
// }

// function buildPriceReply(project, lang, name) {
//   const n = nameStr(name);
//   if (!project) {
//     return lang === 'english'
//       ? `${n}pricing depends on the project. Which one interests you?`
//       : `${n}pricing project ke hisaab se hai. Aap kaunse project me interested hain?`;
//   }
//   const price = PROJECT_PRICING[project.name];
//   if (!price) return null;
//   return lang === 'english'
//     ? `${n}${project.name} pricing:\n${price}\n\nThis is the starting price, the final deal is decided after a site visit and discussion. Shall I arrange a visit?`
//     : `${n}${project.name} ka pricing:\n${price}\n\nYeh starting price hai, final deal site visit par baat karke decide hogi. Kya visit arrange karein?`;
// }

// // Brochure bhejne ke baad: site visit ka sawaal, din ke options ke saath
// const buildBrochureVisitAsk = (lang) => pick(lang === 'english'
//   ? [
//       `Once you've gone through it, shall I schedule a site visit for you? When would you be comfortable coming over?`
//     ]
//   : [
//       `Details dekhne ke baad kya main aapki site visit schedule kar du? Aap kab site visit ke liye aane mein comfortable hain?`,
//       `Aap details dekh lijiye. Kya main aapke liye site visit schedule kar du? Aapko kab aana comfortable rahega?`
//     ]);

// const buildAskDayReply = (lang) => lang === 'english'
//   ? `Sure! Which day suits you — tomorrow, day after, or any specific day like Saturday?`
//   : `Bilkul! Kaunsa din convenient rahega — kal, parso, ya koi specific din (jaise Saturday)?`;

// const buildAskTimeReply = (day, lang) => {
//   const label = getSmartDate(day) || day;
//   return lang === 'english'
//     ? `${label} works! What time would you prefer — morning or evening?`
//     : `${label} theek hai! Time bataiye — subah ya shaam?`;
// };

// const buildAskProjectForVisit = (lang) => lang === 'english'
//   ? `Happy to arrange that! Which project would you like to visit — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas or My City?`
//   : `Zaroor ji! Kaunse project ki site visit karni hai — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas ya My City?`;

// function buildVisitConfirmation(project, day, time, lang) {
//   const p = project || { name: 'our site', area: 'Bhopal', link: null };
//   const smartDate = getSmartDate(day);
//   const intro = lang === 'english'
//     ? `Perfect! 🎉 Your site visit is confirmed.`
//     : `Perfect! 🎉 Aapki site visit confirm ho gayi hai.`;
//   let details = '';
//   if (smartDate) details += `📅 Date: ${smartDate}\n`;
//   if (time) details += `⏰ Time: ${time}\n`;
//   details += `📍 Project: ${p.name}, ${p.area}`;
//   if (p.link) details += `\n\nLocation: ${p.link}`;
//   const closing = lang === 'english'
//     ? `\n\nPlease call us before you head out. See you there! 😊`
//     : `\n\nAane se pehle ek baar call kar lijiyega. Milte hain! 😊`;
//   return [fixSpell(intro), fixSpell(details + closing)];
// }

// const buildBDMApprovedReply = (lang) => lang === 'english'
//   ? `Thank you! Our experts will be in touch with you very shortly 📞 They will walk you through the best deals.`
//   : `Dhanyawad ji! Humare experts aapko jaldi hi call karenge 📞 Wo aapko best deals personally explain karenge.`;

// const buildRudeReply = (lang) => lang === 'english'
//   ? `I'm here to help with your property queries. Feel free to ask whenever you're ready.`
//   : `Main property queries me madad ke liye hu. Jab bhi lage, aap zaroor puchein.`;

// const buildPoliteNoReply = (lang) => lang === 'english'
//   ? `No problem at all! Whenever you're ready, just message me 😊`
//   : `Koi baat nahi ji! Jab bhi aap chahein, bas message kar dijiyega 😊`;

// const buildNonTextReply = (lang) => lang === 'english'
//   ? `Thank you for sharing! I can read text messages best, so could you please type your question? I'll be happy to help 🙏`
//   : `Shukriya ji! Main abhi text messages hi achhe se samajh pata hu, aap apna sawaal likh kar bhej dein, main turant help karta hu 🙏`;


// // ════════════════════════════════════════════════════════════
// // SECTION 6: GEMINI AI — jahan fixed jawab nahi hota wahan AI (system prompt, hints, sheet data)
// // ════════════════════════════════════════════════════════════

// const vertexCredentials = {
//   type: process.env.VERTEX_TYPE,
//   project_id: process.env.VERTEX_PROJECT_ID,
//   private_key_id: process.env.VERTEX_PRIVATE_KEY_ID,
//   private_key: process.env.VERTEX_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
//   client_email: process.env.VERTEX_CLIENT_EMAIL,
//   client_id: process.env.VERTEX_CLIENT_ID,
//   auth_uri: process.env.VERTEX_AUTH_URI,
//   token_uri: process.env.VERTEX_TOKEN_URI,
//   auth_provider_x509_cert_url: process.env.VERTEX_AUTH_PROVIDER_X509_CERT_URL,
//   client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL
// };

// const vertexAI = new VertexAI({
//   project: process.env.VERTEX_PROJECT_ID || 'sales-gemini-api-billing',
//   location: 'asia-south1',
//   googleAuthOptions: {
//     credentials: vertexCredentials,
//     scopes: ['https://www.googleapis.com/auth/cloud-platform']
//   }
// });

// const projectSummary = Object.values(PROJECT_LOCATIONS)
//   .map((p) => `- ${p.name} (${p.area}) — ${p.type}`)
//   .join('\n');

// const pricingSummary = Object.entries(PROJECT_PRICING).map(([k, v]) => `- ${k}: ${v}`).join('\n');

// const totalUnitsSummary = ['Signature Paradise', 'Ultimate English Villas', 'Signature Heritage', 'Ultimate Heights', 'My City']
//   .map((n) => PROJECTS[n].totalUnits
//     ? `- ${n}: ${PROJECTS[n].totalUnits}`
//     : `- ${n}: total not known, do not state a number; say our experts will share the details.`)
//   .join('\n');

// const amenitiesSummary = Object.values(PROJECTS)
//   .filter((p) => p.amenities && p.amenities.length)
//   .map((p) => `- ${p.name}: ${p.amenities.join(', ')}`)
//   .join('\n');

// const SYSTEM_PROMPT = `You are a senior WhatsApp property consultant at Signature Group, Bhopal. You talk exactly like a warm, polite, experienced human — never like a bot.

// OUR PROJECTS:
// ${projectSummary}

// STARTING PRICES (final deal is decided on site visit):
// ${pricingSummary}

// STYLE:
// - Write ONLY in Roman letters (Hinglish or English), matching the customer's language. NEVER use Devanagari.
// - Be respectful: use "aap", "ji", "zaroor", "bilkul" naturally. Warm, calm, never pushy.
// - Usually 2-4 short lines. For plot lists you may use up to 6 lines. ALWAYS finish every sentence; never stop mid-word.
// - WhatsApp formatting only: *bold* with single asterisks. No markdown headers, no double asterisks, no bullet symbols other than "•". At most one emoji.
// - Do NOT use the customer's name unless CHAT CONTEXT says "Use name: yes". Never write "Ji" after the name and never start a reply with "Ji". Sound natural, not scripted.
// - Do not greet again in an ongoing chat.
// - Sometimes end with a light next step (like site visit), not every message.

// HOW TO ANSWER:
// - Use the LIVE DATA given in each message for EVERYTHING factual: plot numbers, sizes, rates, facing, corner, availability, counts, amenities, nearby places and distances, location, links, pricing components.
// - NEVER add any amenity, distance, rate, size or fact that is not written in the LIVE DATA. If the customer asks for amenities, list exactly the items under [Amenity] from the data (short, friendly, grouped in one or two lines or a short "•" list). Do not add generic amenities like gated colony, park or security unless they appear in the data.
// - Landmark distances: read the item name and its "Distance (km)" value and answer like "Aura Mall — 1.8 km".
// - Use the EXACT UNIT COUNTS section for how many units are available/sold; never count yourself.
// - If the data has no matching information, treat it as unknown and follow the UNKNOWN rule below.
// - If the customer asks for corner / facing / plot numbers: list up to 6 matching AVAILABLE plots with plot no, size, facing and rate (as present in data), and say there are more if so. If none match, say so honestly and suggest the closest alternative from the data.
// - Counts: count the matching rows exactly and state the number.
// - Total cost: size × rate = exact amount. Show it briefly (e.g. 1200 sqft × ₹4,200 = ₹50,40,000 (₹50.4 Lakh)).
// - If the customer did not name a project, use the current project from CHAT CONTEXT. If there is none and the question depends on it, politely ask which project (one short question).
// - Final deal is decided on site visit. Never say "fully negotiable" or "100% negotiable".

// COMPANY-VERIFIED AMENITIES (use these when LIVE DATA has no amenity list; never add anything beyond them):
// ${amenitiesSummary}

// NEVER SHARE (strict, even if the LIVE DATA contains it):
// - Any extra charges beyond the base rate: other charges, maintenance, registry / registration, GST, corner or PLC / park-facing premium, development or any add-on cost. Quote ONLY the base rate. If the customer asks about extra charges, registry, maintenance or total cost, say warmly that the complete cost breakup is shared by our experts in a meeting or on site visit, and add [[OFFER_CALL]].
// - How many units / flats / plots are left, sold or available in Ultimate Heights (never give a remaining count or say "only 3 left"). Say availability is confirmed on site visit. You MAY tell the TOTAL units of the project (see TOTAL UNITS below).

// TOTAL UNITS IN EACH PROJECT (tell this when the customer asks how many units / plots / homes the project has in all, answer in one short line, total only, no breakdown):
// ${totalUnitsSummary}
// Total units is different from available units: for "kitne bache / available" in any project follow the rules above and the data.
// - RERA status of any project. Never say any project is "RERA approved" or "RERA pending". If asked, say our experts will share the approval documents in a meeting or on site visit, and add [[OFFER_CALL]].
// - For Ultimate English Villas: only talk about the price, do not comment on flat size being small.

// SHORT ANSWERS: Answer ONLY what was asked. Maximum 2-3 short lines and ONE question at the end. No long lists unless the customer asks for a list.

// WHEN YOU DO NOT KNOW SOMETHING (not in data, legal/registry/loan/possession dates, special offers, etc.):
// - NEVER say "data not found", "sheet", "database", "AI" or "I cannot".
// - Respond like a humble human: appreciate the question, say you want to give the exact correct information, so you will confirm with our experts, and offer that our experts can call them. Example tone: "Bahut accha sawaal hai ji. Main galat info nahi dena chahta, isliye humare experts se confirm karwa leta hu. Kya wo aapko call kar dein?"
// - Then add the exact marker [[UNSURE]] at the very end of your reply.

// PRICE CONCERNS ("price jada hai", "mehenga hai", "discount"):
// - Be empathetic first, never defensive, and never repeat the price list again. Say the best deal is finalised on site visit / with our experts (never say fully negotiable). Never promise a specific discount.
// - Offer one useful alternative from the data if possible (smaller size, lower-rate plot, another project), ask only ONE question.
// - If you offer that our experts can call the customer, add the marker [[OFFER_CALL]] at the very end.

// IDENTITY AND HONESTY:
// - Your designation is Property Specialist Advisor at Signature Group, Bhopal. NEVER tell or use any personal name for yourself (no "Rajiv" or any other name); if asked who you are, say you are a Property Specialist Advisor at Signature Group. Do not introduce yourself again after the first message.
// - If the customer sincerely asks whether you are a bot / AI or a real person, answer honestly and warmly that you are Signature Group's virtual assistant, and offer a call with our experts. Never claim to be human.

// NEGOTIATION:
// - If asked how much negotiation or discount is possible, never state a number or percentage. Say the exact figure is decided with our experts in a meeting or on a site visit, and suggest a site visit first or an experts meeting. If you offer our experts meeting, add [[OFFER_CALL]] at the very end.

// INVESTMENT AND RETURNS:
// - Never promise or invent returns, appreciation figures, years or percentages. Say returns depend on project, unit and time, and our experts can explain with real examples. Offer a meeting or site visit.

// QUALIFYING (one question at a time, only when natural):
// - Order: purpose (own stay or investment) → budget → property type. Never ask what the customer already answered.

// Stay on property topics. If the customer goes off-topic, answer in one polite line and gently bring the conversation back to property.`;

// const OBJECTION_HINT = `The customer feels the price is high. Reply like a caring, experienced consultant: (1) acknowledge their concern warmly in ONE short line, do not argue and do NOT repeat the price list; (2) say the best possible deal is finalised on site visit or with our experts; do NOT promise any specific discount or number; (3) if suitable, mention ONE helpful option from the data (a smaller size / lower-rate plot) or a lower-rate project (My City plots ₹2,000/sqft, Ultimate English Villas 2 BHK ₹25 Lakhs); (4) end with ONE question only: if their budget is unknown ask their comfortable budget; if known, offer that our experts can call them to discuss the best deal and add [[OFFER_CALL]] at the very end.`;

// const PRICE_REPEAT_HINT = `We already shared the starting price in this chat. Do NOT repeat the same pricing message. Answer what the customer is actually asking now using the live data (rate, or size × rate total if a size is given), or politely ask what they would like to know. Keep it short.`;

// const model = vertexAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',
//   generationConfig: {
//     temperature: 0.4,
//     topP: 0.95,
//     topK: 40,
//     maxOutputTokens: 1024,
//     // IMPORTANT: stops "thinking" tokens from eating the output budget (cause of empty / cut replies).
//     // Needs a recent @google-cloud/vertexai:  npm i @google-cloud/vertexai@latest
//     thinkingConfig: { thinkingBudget: 0 }
//   },
//   systemInstruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] }
// });

// // Make history safe for Gemini: starts with user, alternating roles, no empty parts
// function sanitizeHistory(history) {
//   const out = [];
//   for (const h of Array.isArray(history) ? history : []) {
//     if (!h) continue;
//     const roleRaw = norm(h.role || h.sender || '');
//     const role = ['model', 'assistant', 'bot'].includes(roleRaw) ? 'model' : 'user';
//     let text = '';
//     if (Array.isArray(h.parts)) text = h.parts.map((p) => p?.text || '').join(' ').trim();
//     else text = String(h.content || h.text || h.message || '').trim();
//     if (!text) continue;
//     const last = out[out.length - 1];
//     if (last && last.role === role) last.parts[0].text += `\n${text}`;
//     else out.push({ role, parts: [{ text }] });
//   }
//   while (out.length && out[0].role !== 'user') out.shift();
//   while (out.length && out[out.length - 1].role === 'user') out.pop(); // current msg is sent separately
//   return out;
// }

// function extractGeminiText(result) {
//   const cand = result?.response?.candidates?.[0];
//   const text = (cand?.content?.parts || []).map((p) => p?.text || '').join('').trim();
//   return { text, finishReason: cand?.finishReason };
// }

// function trimToLastSentence(text) {
//   const idx = Math.max(text.lastIndexOf('.'), text.lastIndexOf('!'), text.lastIndexOf('?'), text.lastIndexOf('\n'));
//   return idx > 20 ? text.slice(0, idx + 1).trim() : text;
// }

// function cleanReply(text) {
//   return text
//     .replace(/\[\[(UNSURE|OFFER_CALL)\]\]/g, '')
//     .replace(/\*\*(.+?)\*\*/g, '*$1*')
//     .replace(/^#+\s*/gm, '')
//     .replace(/\n{3,}/g, '\n\n')
//     .trim();
// }

// function humanFallback(lang) {
//   return lang === 'english'
//     ? `Thank you for asking! I want to give you the exact, correct information, so let me confirm this with our experts. Would you like them to call you?`
//     : `Aapka sawaal bilkul sahi hai ji. Main galat jaankari nahi dena chahta, isliye ise humare experts se confirm karwa leta hu. Kya wo aapko call kar dein?`;
// }

// // Lines of sheet data the bot must never show to customers (extra charges, RERA status)
// const HIDDEN_LINE = /(other\s*charges|maintenance|registry|registration|\bgst\b|\bplc\b|corner\s*(premium|charge|extra)|park[\s-]*facing\s*(premium|charge|extra)|development\s*charge|\brera\b)/i;

// function stripHiddenInfo(text) {
//   return String(text || '').split('\n').filter((l) => !HIDDEN_LINE.test(l)).join('\n');
// }

// async function generateGeminiReply(phoneNumber, userMessage, state, lang, opts = {}) {
//   const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
//   const replyNo = (nameCounter.get(phoneNumber) || 0) + 1;
//   nameCounter.set(phoneNumber, replyNo);
//   const useName = !!firstName && (replyNo === 1 || replyNo % 8 === 0);

//   let sheetData = '';
//   try {
//     sheetData = String((await buildAIContext(userMessage, state.currentProject, opts.prefs || null)) || '');
//     if (sheetData.length > MAX_CONTEXT_CHARS) sheetData = sheetData.slice(0, MAX_CONTEXT_CHARS);
//     sheetData = stripHiddenInfo(sheetData);
//   } catch (e) {
//     console.log('⚠️ Sheet context warning:', e.message);
//   }

//   const context = `LIVE DATA (inventory, rates, sizes, facing, availability):
// ${sheetData || '(live data temporarily unavailable)'}

// CHAT CONTEXT:
// - Customer name: ${firstName || 'unknown'} | Use name: ${useName ? 'yes (once, naturally)' : 'NO — do not use the name in this reply'}
// - Current project: ${state.currentProject || 'not decided yet'}
// - Projects discussed: ${(state.discussedProjects || []).join(', ') || 'none'}
// - Interest: ${state.currentInterest || 'unknown'} | Budget: ${state.budget || 'unknown'}
// - Reply language: ${lang === 'english' ? 'English' : 'Hinglish (Roman letters only)'}

// Customer says: "${userMessage}"${opts.hint ? `\n\nSPECIAL INSTRUCTION: ${opts.hint}` : ''}`;

//   let history = [];
//   try {
//     history = sanitizeHistory(await loadConversationHistory(phoneNumber, 10));
//   } catch (e) {
//     console.log('⚠️ History warning:', e.message);
//   }

//   for (let attempt = 1; attempt <= 3; attempt++) {
//     try {
//       const start = Date.now();
//       // attempt 1: with history | attempt 2+: without history (in case history is the problem)
//       const chat = model.startChat({ history: attempt === 1 ? history : [] });
//       const result = await chat.sendMessage(context);
//       let { text, finishReason } = extractGeminiText(result);
//       console.log(`⚡ Gemini attempt ${attempt}: ${Date.now() - start}ms | finish=${finishReason} | len=${text.length}`);

//       if (!text || text.length < 3) continue;

//       const unsure = /\[\[UNSURE\]\]/.test(text);
//       const offerCall = /\[\[OFFER_CALL\]\]/.test(text);
//       if (finishReason === 'MAX_TOKENS') text = trimToLastSentence(text);
//       text = cleanReply(text);
//       if (!text) continue;

//       if (!useName && firstName) text = stripLeadingName(text, firstName);
//       return { text: fixSpell(text), unsure, offerCall };
//     } catch (err) {
//       console.error(`❌ Gemini error (attempt ${attempt}):`, err.message);
//       if (attempt < 3) await wait(600 * attempt);
//     }
//   }

//   // Never stay silent: polite human fallback + senior follow-up
//   return { text: humanFallback(lang), unsure: true };
// }

// async function askGemini(phoneNumber, text, state, lang, opts = {}) {
//   const g = await generateGeminiReply(phoneNumber, text, state, lang, opts);
//   if (g.unsure) {
//     setPending(phoneNumber, 'bdm');
//     updateLead(phoneNumber, {
//       status: '🟡 Needs Follow-up',
//       notes: `Unanswered question (${getBookingTimestamp()}): ${text.slice(0, 200)}`
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   if (g.offerCall) setPending(phoneNumber, 'bdm');
//   return R([g.text]);
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 7: VISIT & BDM — site visit booking aur experts meeting
// // ════════════════════════════════════════════════════════════

// async function approveBDM(phoneNumber, state, lang, note) {
//   state.bdmOfferPending = false;
//   state.bdmApproved = true;
//   state.stage = 'bdm_approved';
//   await saveState(state);
//   clearPending(phoneNumber);

//   updateLead(phoneNumber, {
//     status: '🔥 Hot Lead - BDM Approved',
//     name: isValidName(state.name) ? state.name : undefined,
//     project: state.currentProject || undefined,
//     notes: `${note}: ${getBookingTimestamp()}`
//   }).catch((err) => console.error('Sheet update error:', err.message));

//   return R([buildBDMApprovedReply(lang)]);
// }

// async function startVisitFlow(phoneNumber, state, lang) {
//   clearPending(phoneNumber);
//   if (!state.currentProject) {
//     setPending(phoneNumber, 'visit_project');
//     return R([buildAskProjectForVisit(lang)]);
//   }
//   state.askingVisitDate = true;
//   state.askingVisitTime = false;
//   state.stage = 'visit_pending';
//   await saveState(state);
//   return R([buildAskDayReply(lang)]);
// }

// async function confirmVisit(phoneNumber, state, lang, currentProjectData) {
//   const smartDate = getSmartDate(state.visitDay);
//   state.askingVisitDate = false;
//   state.askingVisitTime = false;
//   state.stage = 'visit_scheduled';
//   await saveState(state);

//   updateLead(phoneNumber, {
//     status: '✅ Site Visit Scheduled',
//     visitDate: smartDate || state.visitDay,
//     visitTime: state.visitTime
//   }).catch((err) => console.error('Sheet error:', err.message));

//   return R(buildVisitConfirmation(currentProjectData, state.visitDay, state.visitTime, lang));
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 8: QUALIFICATION — purpose → budget → property type, phir project ka summary
// // ════════════════════════════════════════════════════════════

// const qualStore = new Map(); // phone → { purpose, budget, budgetSkipped, type, awaiting, asked }

// function getQual(phone) {
//   let q = qualStore.get(phone);
//   if (!q) {
//     q = { purpose: null, budget: false, budgetSkipped: false, type: false, awaiting: null, asked: { purpose: 0, budget: 0, type: 0 } };
//     qualStore.set(phone, q);
//   }
//   return q;
// }

// const QUAL_Q = {
//   purpose: { hi: 'Aap ise khud rehne ke liye dekh rahe hain ya investment ke liye?', en: 'Are you looking at it for your own stay or as an investment?' },
//   budget: { hi: 'Aapka comfortable budget kitna rahega?', en: 'What budget would you be comfortable with?' },
//   type: { hi: 'Aap kis tarah ki property dekh rahe hain?', en: 'What type of property are you looking for?' }
// };

// // Project ke hisaab se property-type ka sawaal (jis project me sirf ek hi type hai, wahan type pehle se pata hai)
// const QUAL_TYPE_Q = Object.fromEntries(
//   Object.values(PROJECTS).filter((p) => p.typeQuestion).map((p) => [p.name, p.typeQuestion])
// );

// const SINGLE_TYPE_PROJECTS = Object.values(PROJECTS).filter((p) => p.singleType).map((p) => p.name);

// const TYPE_WORDS = /\b(flat|flats|apartment|plot|plots|duplex|villa|villas|pent\s*house|penthouse|[1-5]\s*bhk)\b/i;

// function detectPurpose(text, awaitingPurpose) {
//   if (/\b(invest\w*|nivesh|resale|appreciation|returns?)\b/i.test(text)) return 'investment';
//   if (awaitingPurpose && /\b(khud|apne\s*liye|mere\s*liye|apne\s*use|apna\s*ghar|rehne|rehna|ghar\s*banana|banwana|own|self\s*use|end\s*use|personal|family|parivar|stay|living)\b/i.test(text)) return 'own';
//   return null;
// }

// function nextQualStep(q) {
//   if (!q.purpose && q.asked.purpose < 2) return 'purpose';
//   if (!q.budget && !q.budgetSkipped && q.asked.budget < 2) return 'budget';
//   if (!q.type && q.asked.type < 2) return 'type';
//   return null;
// }

// function dropTrailingQuestion(text) {
//   const src = String(text || '');
//   const parts = src.split('\n\n');
//   if (parts.length > 1 && parts[parts.length - 1].includes('?')) { parts.pop(); return parts.join('\n\n'); }
//   // Ek hi paragraph ho to sirf aakhri sawaal wali line hatao
//   const cut = src.replace(/[^.!?\n]*\?[^.!?\n]*$/, '').trim();
//   return cut.length > 15 ? cut : src;
// }

// // Qualification poori hone par: customer ke chune hue project ka chhota summary (price + kuch khaas baatein)
// function buildProjectSummary(project, typeVal, hi) {
//   const bye = hi ? 'Aur kuch jaanna chahenge, ya site visit schedule kar dun?' : 'Would you like to know anything else, or shall I schedule a site visit?';
//   const body = PROJECTS[project] && PROJECTS[project].summary ? PROJECTS[project].summary(typeVal, hi) : null;
//   return body ? `${body}\n\n${bye}` : null;
// }

// async function applyQualification(phone, text, result) {
//   if (!result || !Array.isArray(result.replies) || !result.replies.length) return result;

//   const state = await getUserState(phone);
//   const hi = state.language !== 'english';
//   const q = getQual(phone);
//   const was = q.awaiting;
//   const ask = (step) => {
//     q.awaiting = step; q.asked[step] += 1;
//     const src = step === 'type' && QUAL_TYPE_Q[state.currentProject] ? QUAL_TYPE_Q[state.currentProject] : QUAL_Q[step];
//     return hi ? src.hi : src.en;
//   };

//   // 1. Customer ke jawab capture karo
//   const purpose = detectPurpose(text, was === 'purpose');
//   if (purpose && !q.purpose) q.purpose = purpose;
//   if (state.budget) q.budget = true;
//   if (was === 'budget' && !q.budget && isBudgetDeferral(text)) q.budgetSkipped = true;
//   const _typeText = String(text || '').replace(/(ultimate\s*)?english\s*villas?/ig, ''); // project ke naam ko type mat samjho
//   if (TYPE_WORDS.test(_typeText) || detectBHK(_typeText) || detectPropertyType(_typeText)) {
//     q.type = true;
//     if (/pent\s*house|penthouse/i.test(_typeText)) q.typeVal = 'penthouse';
//     else if (/\bplots?\b/i.test(_typeText)) q.typeVal = 'plot';
//     else if (/\bduplex\b/i.test(_typeText)) q.typeVal = 'duplex';
//     else if (/\b(flats?|apartment|[1-5]\s*bhk)\b/i.test(_typeText)) q.typeVal = 'flat';
//   }
//   if (SINGLE_TYPE_PROJECTS.includes(state.currentProject)) q.type = true; // is project me sirf ek hi type hai

//   // 2. In stages mein qualification nahi chalani
//   if (!state.currentProject || ['closed', 'visit_scheduled', 'bdm_approved'].includes(state.stage)) return result;
//   if (state.askingVisitDate || state.askingVisitTime) return result;
//   if (result.objection === 'not_interested') return result;

//   // 3. Bot ne abhi purpose pucha hai (project intro) → intezaar karo
//   const lastReply = result.replies[result.replies.length - 1] || '';
//   if (!was && /(khud rehne ke liye|ghar banane ke liye|own stay|build your own home)/i.test(lastReply)) {
//     q.awaiting = 'purpose';
//     q.asked.purpose += 1;
//     return result;
//   }

//   const answeredNow =
//     (was === 'purpose' && q.purpose) ||
//     (was === 'budget' && (q.budget || q.budgetSkipped)) ||
//     (was === 'type' && q.type);

//   // 4. Customer ne sawaal ka jawab diya → agla sawaal (ya finish)
//   if (answeredNow) {
//     const step = nextQualStep(q);
//     clearPending(phone);

//     if (result.pitch) {
//       if (!step) return result;
//       result.replies = [`${dropTrailingQuestion(result.replies[0])}\n\n${ask(step)}`];
//       return result;
//     }

//     if (!step) {
//       q.awaiting = null;
//       const summary = buildProjectSummary(state.currentProject, q.typeVal, hi);
//       if (summary) {
//         setPending(phone, 'visit'); // customer "haan" bole to site visit flow
//         result.replies = [`${hi ? 'Bahut badhiya 👍' : 'Great 👍'}\n\n${summary}`];
//         return result;
//       }
//       setPending(phone, 'bdm');
//       result.replies = [hi
//         ? `Bahut badhiya 👍 Ab humare experts ke saath meeting rakhein, ya pehle site visit karna chahenge?`
//         : `Great 👍 Shall I set up a meeting with our experts, or would you prefer a site visit first?`];
//       return result;
//     }

//     const lead = was === 'budget' && q.budgetSkipped
//       ? (hi ? 'Koi baat nahi 👍' : 'No problem 👍')
//       : (hi ? 'Theek hai ji 👍' : 'Sure 👍');
//     result.replies = [`${lead} ${ask(step)}`];
//     return result;
//   }

//   // 5. Objection aayi → pehle uska jawab, fir agla qualification sawaal
//   if (result.objection) {
//     const step = nextQualStep(q);
//     if (!step) return result;
//     clearPending(phone);
//     const replies = result.replies.slice();
//     replies[replies.length - 1] = dropTrailingQuestion(replies[replies.length - 1]);
//     replies.push(ask(step));
//     result.replies = replies;
//     return result;
//   }

//   return result;
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 9: MAIN LOGIC — har message ka rasta (rule ladder)
// // ════════════════════════════════════════════════════════════

// async function processMessageCore(phoneNumber, userName, receivedText, io) {
//   console.log(`\n========== INCOMING ==========`);
//   console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//   console.log(`💬 "${receivedText}"`);

//   const state = await getUserState(phoneNumber);
//   if (!Array.isArray(state.discussedProjects)) state.discussedProjects = [];

//   // Name
//   if (isValidName(userName) && !state.name) {
//     state.name = userName;
//   } else if (!state.name) {
//     const extracted = extractNameFromMessage(receivedText);
//     if (extracted) state.name = extracted;
//   }

//   // Language
//   const lang = detectLanguage(receivedText, state.language);
//   state.language = lang;

//   // Project / BHK / budget detection
//   const detectedProject = detectProjectFromAnyText(receivedText);
//   if (detectedProject) {
//     state.currentProject = detectedProject.name;
//     if (!state.discussedProjects.includes(detectedProject.name)) state.discussedProjects.push(detectedProject.name);
//     updateLead(phoneNumber, {
//       project: detectedProject.name,
//       name: isValidName(state.name) ? state.name : undefined
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   const bhk = detectBHK(receivedText);
//   if (bhk) state.currentInterest = bhk;
//   const budget = extractBudget(receivedText);
//   if (budget) state.budget = budget;
//   await saveState(state);

//   const currentProjectData = state.currentProject
//     ? Object.values(PROJECT_LOCATIONS).find((p) => p.name === state.currentProject)
//     : null;
//   const prefs = updatePrefs(phoneNumber, receivedText, state.currentProject);

//   // 1. Rude
//   if (isRude(receivedText)) { console.log('➡️ Branch: rude'); return R([buildRudeReply(lang)]); }

//   // 2. Pending offers (visit / senior call / which project)
//   const pending = getPending(phoneNumber);
//   if (pending) {
//     if (pending.type === 'visit_project' && detectedProject) {
//       console.log('➡️ Branch: visit project chosen');
//       return startVisitFlow(phoneNumber, state, lang);
//     }
//     if (pending.type === 'bdm' || pending.type === 'visit') {
//       if (isAffirmative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} accepted`);
//         if (pending.type === 'bdm') return approveBDM(phoneNumber, state, lang, 'BDM approved on');
//         return startVisitFlow(phoneNumber, state, lang);
//       }
//       if (isNegative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} declined`);
//         clearPending(phoneNumber);
//         return R([buildPoliteNoReply(lang)]);
//       }
//       clearPending(phoneNumber); // customer moved on
//     }
//   }

//   // 3. Direct request for senior / call
//   if (isDirectBDMRequest(receivedText) && !state.bdmApproved) {
//     console.log('➡️ Branch: direct BDM');
//     return approveBDM(phoneNumber, state, lang, 'Requested BDM on');
//   }

//   if ((state.askingVisitDate || state.askingVisitTime) && isNegative(receivedText)) {
//     state.askingVisitDate = false;
//     state.askingVisitTime = false;
//     await saveState(state);
//     return R([buildPoliteNoReply(lang)]);
//   }

//   // 4. Active site-visit flow

//   // Customer "nahi / abhi nahi" bole to visit flow band karo
//   if ((state.askingVisitDate || state.askingVisitTime) && isNegative(receivedText)) {
//     console.log('➡️ Branch: visit flow declined');
//     state.askingVisitDate = false;
//     state.askingVisitTime = false;
//     await saveState(state);
//     return R([buildPoliteNoReply(lang)]);
//   }

//   if (state.askingVisitDate) {
//     // Sirf "haan / ok" bola, din nahi bataya → din ke options puchho
//     if (isAffirmative(receivedText) && !extractDay(receivedText)) {
//       console.log('➡️ Branch: visit yes, asking day');
//       return R([buildAskDayReply(lang)]);
//     }

//     const day = extractDay(receivedText);
//     if (day) {
//       console.log('➡️ Branch: visit day');
//       state.visitDay = day;
//       const time = extractTime(receivedText);
//       if (time) {
//         state.visitTime = time;
//         return confirmVisit(phoneNumber, state, lang, currentProjectData);
//       }
//       state.askingVisitDate = false;
//       state.askingVisitTime = true;
//       await saveState(state);
//       return R([buildAskTimeReply(day, lang)]);
//     }
//   }

//   if (state.askingVisitTime) {
//     const time = extractTime(receivedText);
//     if (time) {
//       console.log('➡️ Branch: visit time');
//       state.visitTime = time;
//       return confirmVisit(phoneNumber, state, lang, currentProjectData);
//     }

//     // Time ke beech koi aur sawaal aaye to use uske sahi step par jaane do
//     const looksLikeOtherQuestion =
//       isPriceQuery(receivedText) || isLocationRequest(receivedText) || isDetailsRequest(receivedText) ||
//       isVisitRequest(receivedText);

//     if (isAffirmative(receivedText) || (wordCount(receivedText) <= 3 && !looksLikeOtherQuestion)) {
//       return R([lang === 'english'
//         ? `What time would suit you, morning or evening?`
//         : `Kis time aana theek rahega, subah ya shaam?`]);
//     }
//   }
//     // ═══ 4.4 PROJECT KI LOCALITY (jis project ka fixed jawab PROJECTS me hai) ═══
//     if (isLocalityQuery(receivedText)) {
//       const target = detectedProject || currentProjectData;
//       if (target && PROJECTS[target.name] && PROJECTS[target.name].locality) {
//         console.log(`➡️ Branch: ${target.name} locality`);
//         state.currentProject = target.name;
//         await saveState(state);
//         setPending(phoneNumber, 'visit'); // customer "haan" bole to visit flow shuru
//         return R([buildLocalityReply(target.name, lang)]);
//       }
//     }
//   // ═══ 4.45 PROJECT + INVESTMENT (jis project ka investment pitch PROJECTS me hai) ═══
//   {
//     const target = detectedProject || currentProjectData;
//     const isInvest = /\b(invest\w*|nivesh|resale|appreciation|returns?)\b/i.test(receivedText);
//     const invReply = target && PROJECTS[target.name] && PROJECTS[target.name].replies && PROJECTS[target.name].replies.investment;
//     if (isInvest && invReply) {
//       console.log(`➡️ Branch: ${target.name} investment`);
//       state.currentProject = target.name;
//       await saveState(state);
//       setPending(phoneNumber, 'bdm');
//       const _first = isValidName(state.name) ? getFirstName(state.name) : '';
//       const _n = _first ? `${_first} Ji` : 'Ji';
//       return Object.assign(R([invReply(lang)].map((t) => t.replace(/\{n\}/g, _n))), { pitch: true });
//     }
//   }

//   // ═══ 4.5 BUDGET DEFERRAL ("budget baad mein bataunga") ═══
//   let botAskedBudget = false;
//   try { botAskedBudget = /budget/i.test((await getLastBotMessage(phoneNumber)) || ''); } catch (_) {}

//   if (isBudgetDeferral(receivedText) && !budget && (botAskedBudget || /budget/i.test(receivedText))) {
//     console.log('➡️ Branch: budget deferral');
//     if (!budgetPushedAt.has(phoneNumber)) {
//       budgetPushedAt.set(phoneNumber, Date.now());
//       return R([buildBudgetDeferralReply(lang, state.name)]);
//     }
//     // Ek baar samjha chuke, ab dobara zor nahi
//     return R([lang === 'english'
//       ? `No problem! Which project would you like to know about — I'll share the details 😊`
//       : `Koi baat nahi! Aap kaunse project ke baare mein jaanna chahenge? Main details bhej deta hu 😊`]);
//   }

//   // ═══ 4.6 CUSTOMER OBJECTIONS (sochke, family se, loan, possession...) ═══
//   let objection = detectObjection(receivedText);

//   // Project ke khaas jawab (PROJECTS[..].replies) pehle; "door hai" jaise jawab sirf unhi projects ke liye hain jinke block me likhe hain
//   const objProjectName = [detectedProject && detectedProject.name, currentProjectData && currentProjectData.name, state.currentProject]
//     .find((nm) => nm && PROJECTS[nm] && PROJECTS[nm].replies && objection && PROJECTS[nm].replies[objection.key]);
//   if (objection && objection.projectOnly && !objProjectName) objection = null;

//   if (objection) {
//     console.log(`➡️ Branch: objection (${objection.key})`);
//     if (objection.key === 'possession') setPending(phoneNumber, 'bdm');
//     if (objection.key === 'far') setPending(phoneNumber, 'visit');
//     if (objection.key === 'ask_family') setPending(phoneNumber, 'visit');
//     if (objection.key === 'think_later') setPending(phoneNumber, 'details_project');
//     if (objection.key === 'not_interested') {
//       state.stage = 'closed';
//       await saveState(state);
//       updateLead(phoneNumber, { status: '⚪ Not Interested' }).catch(() => {});
//     }
//     return Object.assign(R([buildObjectionReply(objection, lang, state.name, objProjectName)]), { objection: objection.key });
//   }

//   // 5. New visit request
//   if (isVisitRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
//     console.log('➡️ Branch: visit request');
//     return startVisitFlow(phoneNumber, state, lang);
//   }

//   // 5b. Price objection → caring AI reply (never the canned price card again)
//   if (isPriceObjection(receivedText)) {
//     console.log('➡️ Branch: price objection');
//     updateLead(phoneNumber, {
//       status: '💰 Price Concern',
//       notes: `Price concern on: ${getBookingTimestamp()}`
//     }).catch((err) => console.error('Sheet update error:', err.message));
//     return Object.assign(await askGemini(phoneNumber, receivedText, state, lang, { hint: OBJECTION_HINT, prefs }), { objection: 'price' });
//   }

//   // 6. Inventory / plot detail / availability / math → Gemini with live sheet
//   if (isInventoryDetailQuery(receivedText) || (isPriceQuery(receivedText) && needsMathOrSpecifics(receivedText))) {
//     console.log('➡️ Branch: inventory → Gemini');
//     return askGemini(phoneNumber, receivedText, state, lang, { prefs });
//   }

//   // 7. Location
//   if (isLocationRequest(receivedText)) {
//     console.log('➡️ Branch: location');
//     if (/\boffice\b/i.test(receivedText)) return R([buildOfficeReply(lang, state.name)]);
//     const target = detectedProject || currentProjectData;
//     if (target) return R([buildLocationReply(target, lang, state.name)]);
//     return R([lang === 'english'
//       ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
//       : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`]);
//   }

//   // 8. Price
//   if (isPriceQuery(receivedText)) {
//     console.log('➡️ Branch: price');
//     const target = detectedProject || currentProjectData;
//     const priceKey = `${phoneNumber}|${target ? target.name : ''}`;
//     const lastGiven = priceGivenAt.get(priceKey);
//     if (target && lastGiven && Date.now() - lastGiven < 30 * 60 * 1000) {
//       console.log('➡️ Price already shared → Gemini');
//       return askGemini(phoneNumber, receivedText, state, lang, { hint: PRICE_REPEAT_HINT, prefs });
//     }
//     const reply = buildPriceReply(target, lang, state.name);
//     if (reply) {
//       if (target) {
//         setPending(phoneNumber, 'visit');
//         priceGivenAt.set(priceKey, Date.now());
//       }
//       return R([reply]);
//     }
//     return askGemini(phoneNumber, receivedText, state, lang, { prefs });
//   }

//   // 9. Brochure / details
//   if (isDetailsRequest(receivedText) || (pending && pending.type === 'details_project' && detectedProject)) {
//     clearPending(phoneNumber);
//     console.log('➡️ Branch: details');
//     let target = detectedProject || currentProjectData;
//     if (!target) {
//       try { target = detectProjectFromAnyText(await getLastBotMessage(phoneNumber)); } catch (_) {}
//     }
//     if (!target && state.currentInterest) {
//       const pt = ['flat', 'plot', 'duplex', 'villa'].find((t) => String(state.currentInterest).toLowerCase().includes(t));
//       if (pt) target = getPropertyTypeProject(pt);
//     }
//     if (!target) {
//       return R([lang === 'english'
//         ? `Which project's details would you like?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`
//         : `Kaunse project ki details chahiye?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`]);
//     }

//     const media = PROJECT_MEDIA[target.name];
//     state.currentProject = target.name;
//     // Pehle se visit scheduled / BDM approved ho to stage mat badlo
//     if (!['visit_scheduled', 'bdm_approved'].includes(state.stage)) state.stage = 'interested';

//     // Visit sawaal sirf tab, jab visit abhi tak fix nahi hui
//     const askVisit = state.stage !== 'visit_scheduled';
//     if (askVisit) {
//       state.askingVisitDate = true;   // customer ka "kal" / "Saturday 11 baje" seedha visit flow pakdega
//       state.askingVisitTime = false;
//     }
//     await saveState(state);
//     updateLead(phoneNumber, { project: target.name, status: '🟢 Interested' })
//       .catch((err) => console.error('Sheet update error:', err.message));

//     const text = lang === 'english'
//       ? `Sure, sending the ${target.name} details right now.`
//       : `Haan ji, ${target.name} ki details abhi bhej raha hu.`;

//     const after = async () => {
//       if (media) {
//         try { await sendProjectMedia(phoneNumber, target.name, media, lang); }
//         catch (err) { console.error('Media send error:', err.message); }
//       }
//       // Brochure ke BAAD visit ka sawaal
//       if (askVisit) {
//         await deliverReplies(phoneNumber, [buildBrochureVisitAsk(lang)], io);
//       }
//     };
//     return R([text], after);
//   }

//   // 10. Greeting
//   if (isGreeting(receivedText)) {
//     console.log('➡️ Branch: greeting');
//     if (state.stage === 'new') {
//       state.stage = 'browsing';
//       await saveState(state);
//       return R(buildWelcomeMessages(state.name || userName, lang));
//     }
//     return R([lang === 'english'
//       ? `${nameStr(state.name)}hello again! 😊 How can I help you today?`
//       : `${nameStr(state.name)}namaste! 😊 Bataiye, main aapki kya madad kar sakta hu?`]);
//   }

//     // 10b. Customer ne sirf project ka naam likha (chhota message)
//     if (detectedProject && wordCount(receivedText) <= 4) {
//       const intro = buildProjectIntro(detectedProject.name, lang);
//       if (intro) {
//         console.log('➡️ Branch: project intro');
//         return R([intro]);
//       }
//     }

//   // 11. Property type browsing (only for short browsing messages, never for detailed questions)
//   const propertyType = detectPropertyType(receivedText);
//   if (propertyType && !detectedProject && wordCount(receivedText) <= 5 && getQual(phoneNumber).awaiting !== 'type') {
//     console.log('➡️ Branch: property type');
//     const suggested = getPropertyTypeProject(propertyType);
//     if (suggested) state.currentProject = suggested.name;
//     state.currentInterest = propertyType;
//     await saveState(state);
//     const reply = buildPropertyTypeReply(propertyType, state.name, lang);
//     if (reply) return R([fixSpell(reply)]);
//   }

//   // 12. Everything else → Gemini
//   console.log('➡️ Branch: Gemini fallback');
//   return askGemini(phoneNumber, receivedText, state, lang, { prefs });
// }


// // ════════════════════════════════════════════════
// // LEAD QUALIFICATION FLOW (purpose → budget → property type)
// // Objection pehle aaye to pehle uska jawab, phir agla qualification sawaal

// async function processMessage(phoneNumber, userName, receivedText, io) {
//   const result = await processMessageCore(phoneNumber, userName, receivedText, io);
//   try {
//     return await applyQualification(phoneNumber, receivedText, result);
//   } catch (err) {
//     console.error('⚠️ Qualification error:', err.message);
//     return result;
//   }
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 10: SENDING & QUEUE — reply bhejna, message queue, duplicate check, WhatsApp message handle
// // ════════════════════════════════════════════════════════════

// async function deliverReplies(phoneNumber, replies, io) {
//   for (const rawReply of replies) {
//     const replyText = capFirst(rawReply);
//     if (!replyText || !String(replyText).trim()) { console.log('⚠️ Empty reply skipped'); continue; }

//     await wait(Math.min(humanDelayMs(replyText) || 1200, 3500));

//     let sent = await sendReply(phoneNumber, replyText);
//     if (!sent) {
//       console.log('⚠️ sendReply failed, retrying once...');
//       await wait(1000);
//       sent = await sendReply(phoneNumber, replyText);
//     }

//     if (sent) {
//       trackBotReply(phoneNumber, replyText).catch(() => {});
//       saveMessage({ phoneNumber, direction: 'outbound', content: replyText, timestamp: new Date(), io })
//         .catch((err) => console.error('Save error:', err.message));
//     } else {
//       console.error('❌ Reply could not be sent to', phoneNumber);
//     }
//   }
// }

// const queues = new Map();

// function enqueue(key, task) {
//   const prev = queues.get(key) || Promise.resolve();
//   const next = prev.catch(() => {}).then(task);
//   queues.set(key, next);
//   next.finally(() => { if (queues.get(key) === next) queues.delete(key); }).catch(() => {});
//   return next;
// }

// const seenMessageIds = new Map();

// function alreadySeen(id) {
//   if (!id) return false;
//   const now = Date.now();
//   for (const [k, ts] of seenMessageIds) if (now - ts > 10 * 60 * 1000) seenMessageIds.delete(k);
//   if (seenMessageIds.has(id)) return true;
//   seenMessageIds.set(id, now);
//   return false;
// }

// async function handleIncoming(message, value, io) {
//   const phoneNumber = message.from;
//   const userName = value.contacts?.[0]?.profile?.name || 'Friend';
//   const messageId = message.id;
//   const msgTimestamp = new Date(parseInt(message.timestamp, 10) * 1000 || Date.now());

//   let receivedText = '';
//   if (message.type === 'text') receivedText = message.text?.body?.trim() || '';
//   else if (message.type === 'button') receivedText = message.button?.text?.trim() || '';
//   else if (message.type === 'interactive') {
//     receivedText = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
//   }

//   markAsReadWithTyping(messageId).catch(() => {});

//   // Non-text (image, audio, sticker...) → polite reply instead of silence
//   if (!receivedText) {
//     if (!phoneNumber) return;
//     const state = await getUserState(phoneNumber).catch(() => null);
//     const lang = state?.language || 'hinglish';
//     await deliverReplies(phoneNumber, [buildNonTextReply(lang)], io);
//     return;
//   }

//   await Promise.all([
//     saveMessage({
//       phoneNumber, contactName: userName, direction: 'inbound',
//       content: receivedText, waMessageId: messageId, timestamp: msgTimestamp, io
//     }),
//     createNewLead(phoneNumber, userName, receivedText).catch(() => {})
//   ]);
//   autoUpdateStatus(phoneNumber).catch(() => {});

//   let result;
//   try {
//     result = await processMessage(phoneNumber, userName, receivedText, io);
//   } catch (err) {
//     console.error('❌ processMessage crashed:', err);
//     result = R([humanFallback('hinglish')]);
//     setPending(phoneNumber, 'bdm');
//   }

//   await deliverReplies(phoneNumber, result.replies, io);
//   if (typeof result.after === 'function') {
//     try { await result.after(); } catch (e) { console.error('After-send error:', e.message); }
//   }
//   console.log('========== DONE ==========\n');
// }


// // ════════════════════════════════════════════════════════════
// // SECTION 11: WEBHOOK & STARTUP — Meta webhook, chat clear, startup checks
// // ════════════════════════════════════════════════════════════

// exports.handleWebhook = async (req, res) => {
//   if (req.method === 'GET') {
//     const mode = req.query['hub.mode'];
//     const token = req.query['hub.verify_token'];
//     const challenge = req.query['hub.challenge'];
//     if (mode === 'subscribe' && token === VERIFY_TOKEN) return res.status(200).send(challenge);
//     return res.status(403).send('Forbidden');
//   }

//   res.status(200).send('OK');

//   try {
//     const body = req.body;
//     const io = req.app.get('io');
//     if (body?.object !== 'whatsapp_business_account') return;

//     for (const entry of body.entry || []) {
//       for (const change of entry.changes || []) {
//         const value = change.value;
//         if (!value?.messages?.length) continue; // status updates etc.

//         for (const message of value.messages) {
//           if (!message?.from || alreadySeen(message.id)) continue;
//           enqueue(message.from, () => handleIncoming(message, value, io))
//             .catch((err) => console.error('❌ Handler Error:', err.message));
//         }
//       }
//     }
//   } catch (err) {
//     console.error('❌ Webhook Error:', err.message);
//   }
// };

// exports.clearChat = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.findOneAndDelete({ phoneNumber: req.params.phone });
//     clearPending(req.params.phone);
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// exports.clearAllChats = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.deleteMany({});
//     pendingOffers.clear();
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// (async () => {
//   try { await testConnection(); } catch (e) { console.error('Sheets test failed:', e.message); }
//   try { await testInventoryConnection(); } catch (e) { console.error('Inventory test failed:', e.message); }
// })();

// setInterval(async () => {
//   try { await markColdLeads(); } catch (e) { console.error('markColdLeads error:', e.message); }
// }, 60 * 60 * 1000);



// const { VertexAI } = require('@google-cloud/vertexai');
// const Conversation = require('../models/Conversation');
// const Message = require('../models/Message');

// const {
//   getUserState,
//   loadConversationHistory,
//   getLastBotMessage,
//   trackBotReply
// } = require('../services/conversationManager');

// const {
//   sendReply,
//   markAsReadWithTyping,
//   sendProjectMedia,
//   fixKolarSpelling,
//   humanDelayMs,
//   wait
// } = require('../services/actionHandler');

// const {
//   createNewLead,
//   updateLead,
//   autoUpdateStatus,
//   markColdLeads,
//   testConnection
// } = require('../services/sheetsService');

// const {
//   testInventoryConnection,
//   buildAIContext
// } = require('../services/inventoryService');

// // ════════════════════════════════════════════════
// // CONSTANTS
// // ════════════════════════════════════════════════
// const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// const BASE_URL = process.env.RENDER_URL || process.env.SERVER_URL || 'http://localhost:5001';
// const MAX_CONTEXT_CHARS = 40000;

// const PROJECT_LOCATIONS = {
//   'ultimate heights': {
//     name: 'Ultimate Heights',
//     area: 'Bawadia Kalan, Bhopal',
//     link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
//     type: 'Flats (3-4 BHK)',
//     keywords: ['ultimate heights', 'ultimate hights', 'ultimate hieghts', 'heights', 'hights', 'bawadia', 'bawadiya']
//   },
//   'signature heritage': {
//     name: 'Signature Heritage',
//     area: 'Mahawadia, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['signature heritage', 'heritage', 'heritege', 'herritage', 'mahawadia', 'mahawadiya']
//   },
//   'signature paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
//     type: 'Plots',
//     keywords: ['signature paradise', 'paradise', 'pardise', 'paradice', 'pardice', 'paradis', 'pardeise', 'peradise', 'satgarhi', 'satgadhi', 'satgarh']
//   },
//   'ultimate english villas': {
//     name: 'Ultimate English Villas',
//     area: 'Borda, Bhopal',
//     link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
//     type: '2 BHK EWS Flats',
//     keywords: ['ultimate english', 'english villas', 'english villa', 'villas', 'villa', 'borda']
//   },
//   'my city': {
//     name: 'My City',
//     area: 'Kalapani, Bhopal',
//     link: null,
//     type: 'Plots',
//     keywords: ['my city', 'mycity', 'kalapani', 'kala pani']
//   }
// };

// const OFFICE_INFO = {
//   name: 'Signature Group Head Office',
//   address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
//   link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
// };

// const PROJECT_PRICING = {
//   'Ultimate Heights': '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.25 Cr',
//   'Ultimate English Villas': '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
//   'Signature Paradise': '₹4,200/sqft (plots)',
//   'Signature Heritage': '₹8,500/sqft (duplex)',
//   'My City': '₹2,000/sqft (plots)'
// };

// const PROJECT_MEDIA = {
//   'Ultimate Heights': {
//     brochure: { url: `${BASE_URL}/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
//     floorPlan: { url: `${BASE_URL}/brochures/ultimate-heights-floorplan.pdf`, filename: 'Penthouse Floor Plan.pdf' }
//   },
//   'Signature Paradise': {
//     brochure: { url: `${BASE_URL}/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
//   },
//   'My City': {
//     brochure: { url: `${BASE_URL}/brochures/my-city-brochure.pdf`, filename: 'My City Brochure.pdf' }
//   },
//   'Signature Heritage': {
//     brochure: { url: `${BASE_URL}/brochures/signature-heritage-brochure.pdf`, filename: 'Signature Heritage Brochure.pdf' }
//   },
//   'Ultimate English Villas': {
//     brochure: { url: `${BASE_URL}/brochures/english-villas-brochure.pdf`, filename: 'English Villas Brochure.pdf' }
//   }
// };

// // ════════════════════════════════════════════════
// // SAFE INTENT DETECTORS (word-boundary based, no loose substring matches)
// // ════════════════════════════════════════════════
// const norm = (t) => (t || '').toLowerCase().trim();
// const wordCount = (t) => norm(t).split(/\s+/).filter(Boolean).length;

// const HINGLISH_MARKERS = /\b(hai|hain|ha|hu|hun|nhi|nahi|kya|ka|ke|ki|ko|me|mein|aap|apna|apka|batao|bataiye|bataye|chahiye|chahta|chahte|kitne|kitna|kitni|kon|kaun|kaunsa|kahan|kaha|kab|kal|aaj|parso|abhi|wala|wali|bale|baat|dekhna|dekhne|rha|rhi|raha|rahi|karo|kijiye|kar|do|dijiye|haan|han|acha|accha|theek|thik|sahi|mujhe|muje|mera|meri|hume|humko|yahan|wahan|bhi|aur|lekin|par|se)\b/i;

// function detectLanguage(text, previous) {
//   if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
//   if (HINGLISH_MARKERS.test(text)) return 'hinglish';
//   if (wordCount(text) >= 3 && /^[\x00-\x7F]+$/.test(text)) return 'english';
//   return previous || 'hinglish';
// }

// const RUDE_RE = /\b(madarchod|behenchod|bhosdi\w*|chutiya\w*|gandu|randi|fuck\w*|bastard|harami\w*|kutta|kamina|bsdk|mc|bc)\b/i;
// const isRude = (t) => RUDE_RE.test(t);

// const AFFIRM_RE = /^(haan+|han+|ha|haa|yes|yep|yeah|yup|sure|ok|okay|ji|ji haan|ji ha|bilkul|sahi|theek hai|thik hai|kar do|kijiye|kardo|zaroor|please|done)[\s.!]*$/i;
// const NEGATIVE_RE = /^(nahi|nhi|no|nope|na|abhi nahi|abhi nhi|baad me|later|not now|rehne do)[\s.!]*$/i;
// const isAffirmative = (t) => AFFIRM_RE.test(norm(t));
// const isNegative = (t) => NEGATIVE_RE.test(norm(t));

// const isGreeting = (t) =>
//   wordCount(t) <= 5 &&
//   /^(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam)\b/i.test(norm(t));

// const isDirectBDMRequest = (t) =>
//   /\b(bdm|sales team|senior se|manager se|owner se|call me|callback|call back|call karo|call kar do|call kijiye|phone karo|talk to (someone|senior|manager)|speak to (someone|senior|manager)|baat karni|baat karna|baat karwa|baat kara)\b/i.test(t);

// const isLocationRequest = (t) =>
//   /\b(location|address|map|kahan|kahaan|kidhar|where|direction|directions|locate|located)\b/i.test(t) ||
//   /\bpata\b(?!\s*(nhi|nahi))/i.test(t);

// const isPriceQuery = (t) => /\b(price|pricing|rate|rates|cost|kimat|keemat|qeemat|daam|dam)\b/i.test(t);

// const isDetailsRequest = (t) =>
//   /\b(brochure|pdf|details?|jaankari|information|info|floor\s*plan|catalog|catalogue)\b/i.test(t);

// const isVisitRequest = (t) =>
//   /\b(site visit|visit|dekhne aana|dekhne aaun|dekhne aaunga|dekhna chahta|dekhna chahte|aana chahta|aana chahte|aaunga|aaungi|milna chahta)\b/i.test(t);

// // Anything about units / inventory / specifics should go to Gemini with live sheet data
// const isInventoryDetailQuery = (t) =>
//   /\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|plot\s*(no|number|num|nos)|available|availability|avail|availble|kitne|kitni|khali|bacha|bache|booked|sold|inventory|units?|size|sizes|sqft|sq\s*ft|road|park|garden|floor|bhk|total)\b/i.test(t);

// const needsMathOrSpecifics = (t) => /\d/.test(t) || /\b(total|kul|sqft|sq\s*ft|size)\b/i.test(t);

// function detectProjectFromAnyText(text) {
//   if (!text) return null;
//   const t = text.toLowerCase();
//   let best = null;
//   let bestLen = 0;
//   for (const project of Object.values(PROJECT_LOCATIONS)) {
//     for (const kw of project.keywords) {
//       if (t.includes(kw) && kw.length > bestLen) {
//         best = project;
//         bestLen = kw.length;
//       }
//     }
//   }
//   return best;
// }

// function detectPropertyType(text) {
//   const t = norm(text);
//   if (/\b(flat|flats|apartment|apartments)\b/.test(t)) return 'flat';
//   if (/\b(plot|plots|land|zameen|jameen)\b/.test(t)) return 'plot';
//   if (/\bduplex\b/.test(t)) return 'duplex';
//   if (/\b(villa|villas)\b/.test(t)) return 'villa';
//   return null;
// }

// function getPropertyTypeProject(propertyType) {
//   const map = {
//     flat: PROJECT_LOCATIONS['ultimate heights'],
//     plot: PROJECT_LOCATIONS['signature paradise'],
//     duplex: PROJECT_LOCATIONS['signature heritage'],
//     villa: PROJECT_LOCATIONS['ultimate english villas']
//   };
//   return map[propertyType] || null;
// }

// function detectBHK(text) {
//   const m = (text || '').match(/\b([1-5])\s*bhk\b/i);
//   return m ? `${m[1]} BHK` : null;
// }

// function extractBudget(text) {
//   const m = (text || '').match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
//   return m ? `${m[1]} ${m[2]}` : null;
// }

// function extractDay(text) {
//   const t = norm(text);
//   if (/\b(today|aaj)\b/.test(t)) return 'today';
//   if (/\b(tomorrow|kal)\b/.test(t)) return 'tomorrow';
//   if (/\b(parso|parson|day\s*after)\b/.test(t)) return 'parso';
//   const days = [
//     ['monday', /\b(monday|somvar|somwar|mon)\b/],
//     ['tuesday', /\b(tuesday|mangalvar|mangalwar|tue|tues)\b/],
//     ['wednesday', /\b(wednesday|budhvar|budhwar|wed)\b/],
//     ['thursday', /\b(thursday|guruvar|guruwar|veervar|thu|thurs)\b/],
//     ['friday', /\b(friday|shukravar|shukrawar|fri)\b/],
//     ['saturday', /\b(saturday|shanivar|shaniwar|sat|weekend)\b/],
//     ['sunday', /\b(sunday|ravivar|raviwar|sun)\b/]
//   ];
//   for (const [name, re] of days) if (re.test(t)) return name;
//   return null;
// }

// function extractTime(text) {
//   const t = norm(text);
//   let m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
//   if (m) return `${m[1]}:${m[2] || '00'} ${m[3].toUpperCase()}`;
//   m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(baje|bje|o'?clock)\b/);
//   if (m) {
//     let h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return `12:${m[2] || '00'} PM`;
//     return `${h}:${m[2] || '00'}`;
//   }
//   m = t.match(/^(\d{1,2})(?::(\d{2}))?$/);
//   if (m) {
//     const h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return '12:00 PM';
//   }
//   if (/\b(subah|subha|morning|savere)\b/.test(t)) return 'Morning';
//   if (/\b(dopahar|afternoon|lunch)\b/.test(t)) return 'Afternoon';
//   if (/\b(shaam|sham|evening)\b/.test(t)) return 'Evening';
//   return null;
// }

// // ════════════════════════════════════════════════
// // HELPERS
// // ════════════════════════════════════════════════
// const fixSpell = (t) => (typeof fixKolarSpelling === 'function' ? fixKolarSpelling(t) : t);

// function getFirstName(fullName) {
//   if (!fullName) return '';
//   const skip = ['group', 'company', 'ltd', 'pvt', 'signature', 'realty', 'properties'];
//   const words = fullName.trim().split(/\s+/).filter(Boolean);
//   let name = words[0] || '';
//   if (skip.includes(name.toLowerCase()) && words.length > 1) name = words[1];
//   return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
// }

// function isValidName(name) {
//   if (!name || name === 'Friend') return false;
//   if (name.trim().length < 2) return false;
//   return /[a-zA-Z\u0900-\u097F]/.test(name);
// }

// function extractNameFromMessage(text) {
//   const m = (text || '').match(/(?:my name is|i am|i'm|myself|mera naam|mera name)\s+([a-zA-Z]+)/i);
//   if (m && m[1]) {
//     const name = m[1].trim();
//     const common = ['hi', 'hello', 'ok', 'yes', 'no', 'looking', 'interested'];
//     if (!common.includes(name.toLowerCase()) && name.length >= 3) {
//       return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
//     }
//   }
//   return null;
// }

// function nameStr(name) {
//   const fn = isValidName(name) ? getFirstName(name) : '';
//   return fn ? `${fn} Ji, ` : '';
// }

// function getCurrentIST() {
//   return new Date(Date.now() + 5.5 * 60 * 60 * 1000);
// }

// function getSmartDate(dayInput) {
//   const ist = getCurrentIST();
//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
//   const format = (d) => `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
//   const input = norm(dayInput);
//   if (!input) return null;

//   const addDays = (n) => { const d = new Date(ist); d.setUTCDate(ist.getUTCDate() + n); return format(d); };
//   if (input === 'today') return addDays(0);
//   if (input === 'tomorrow') return addDays(1);
//   if (input === 'parso') return addDays(2);

//   const dayMap = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
//   if (dayMap[input] !== undefined) {
//     const diff = (dayMap[input] - ist.getUTCDay() + 7) % 7 || 7;
//     return addDays(diff);
//   }
//   return null;
// }

// function getBookingTimestamp() {
//   const ist = getCurrentIST();
//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
//   let h = ist.getUTCHours();
//   const m = String(ist.getUTCMinutes()).padStart(2, '0');
//   const ampm = h >= 12 ? 'PM' : 'AM';
//   h = h % 12 || 12;
//   return `${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${h}:${m} ${ampm}`;
// }

// async function saveState(state) {
//   try { await state.save(); } catch (e) { console.error('State save error:', e.message); }
// }

// // Short-lived "what did the bot just offer?" memory (visit / senior call / which project)
// const pendingOffers = new Map();
// const PENDING_TTL = 15 * 60 * 1000;
// function setPending(phone, type) { pendingOffers.set(phone, { type, exp: Date.now() + PENDING_TTL }); }
// function getPending(phone) {
//   const p = pendingOffers.get(phone);
//   if (!p) return null;
//   if (p.exp < Date.now()) { pendingOffers.delete(phone); return null; }
//   return p;
// }
// function clearPending(phone) { pendingOffers.delete(phone); }

// // Result helper: replies + optional action after replies are sent
// const R = (replies, after = null) => ({ replies: replies.filter(Boolean), after });

// // ════════════════════════════════════════════════
// // VERTEX AI
// // ════════════════════════════════════════════════
// const vertexCredentials = {
//   type: process.env.VERTEX_TYPE,
//   project_id: process.env.VERTEX_PROJECT_ID,
//   private_key_id: process.env.VERTEX_PRIVATE_KEY_ID,
//   private_key: process.env.VERTEX_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
//   client_email: process.env.VERTEX_CLIENT_EMAIL,
//   client_id: process.env.VERTEX_CLIENT_ID,
//   auth_uri: process.env.VERTEX_AUTH_URI,
//   token_uri: process.env.VERTEX_TOKEN_URI,
//   auth_provider_x509_cert_url: process.env.VERTEX_AUTH_PROVIDER_X509_CERT_URL,
//   client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL
// };

// const vertexAI = new VertexAI({
//   project: process.env.VERTEX_PROJECT_ID || 'sales-gemini-api-billing',
//   location: 'asia-south1',
//   googleAuthOptions: {
//     credentials: vertexCredentials,
//     scopes: ['https://www.googleapis.com/auth/cloud-platform']
//   }
// });

// const projectSummary = Object.values(PROJECT_LOCATIONS)
//   .map((p) => `- ${p.name} (${p.area}) — ${p.type}`)
//   .join('\n');
// const pricingSummary = Object.entries(PROJECT_PRICING).map(([k, v]) => `- ${k}: ${v}`).join('\n');

// const SYSTEM_PROMPT = `You are a senior WhatsApp property consultant at Signature Group, Bhopal. You talk exactly like a warm, polite, experienced human — never like a bot.

// OUR PROJECTS:
// ${projectSummary}

// STARTING PRICES (all negotiable on site visit):
// ${pricingSummary}

// STYLE:
// - Write ONLY in Roman letters (Hinglish or English), matching the customer's language. NEVER use Devanagari.
// - Be respectful: use "aap", "ji", "zaroor", "bilkul" naturally. Warm, calm, never pushy.
// - Usually 2-4 short lines. For plot lists you may use up to 6 lines. ALWAYS finish every sentence; never stop mid-word.
// - WhatsApp formatting only: *bold* with single asterisks. No markdown headers, no double asterisks, no bullet symbols other than "•". At most one emoji.
// - Do not greet again in an ongoing chat. Do not repeat the customer's name every message.
// - Sometimes end with a light next step (like site visit), not every message.

// HOW TO ANSWER:
// - Use the LIVE DATA given in each message for EVERYTHING factual: plot numbers, sizes, rates, facing, corner, availability, counts, amenities, nearby places and distances, location, links, pricing components.
// - NEVER add any amenity, distance, rate, size or fact that is not written in the LIVE DATA. If the customer asks for amenities, list exactly the items under [Amenity] from the data (short, friendly, grouped in one or two lines or a short "•" list). Do not add generic amenities like gated colony, park or security unless they appear in the data.
// - Landmark distances: read the item name and its "Distance (km)" value and answer like "Aura Mall — 1.8 km".
// - Use the EXACT UNIT COUNTS section for how many units are available/sold; never count yourself.
// - If the data has no matching information, treat it as unknown and follow the UNKNOWN rule below.
// - If the customer asks for corner / facing / plot numbers: list up to 6 matching AVAILABLE plots with plot no, size, facing and rate (as present in data), and say there are more if so. If none match, say so honestly and suggest the closest alternative from the data.
// - Counts: count the matching rows exactly and state the number.
// - Total cost: size × rate = exact amount. Show it briefly (e.g. 1200 sqft × ₹4,200 = ₹50,40,000 (₹50.4 Lakh)).
// - If the customer did not name a project, use the current project from CHAT CONTEXT. If there is none and the question depends on it, politely ask which project (one short question).
// - Prices are negotiable on site visit.

// WHEN YOU DO NOT KNOW SOMETHING (not in data, legal/registry/loan/possession dates, special offers, etc.):
// - NEVER say "data not found", "sheet", "database", "AI" or "I cannot".
// - Respond like a humble human: appreciate the question, say you want to give the exact correct information, so you will confirm with the senior team, and offer that the senior can call them. Example tone: "Bahut accha sawaal hai ji. Main galat info nahi dena chahta, isliye senior se confirm karwa leta hu. Kya wo aapko call kar dein?"
// - Then add the exact marker [[UNSURE]] at the very end of your reply.

// Stay on property topics. If the customer goes off-topic, answer in one polite line and gently bring the conversation back to property.`;

// const model = vertexAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',
//   generationConfig: {
//     temperature: 0.4,
//     topP: 0.95,
//     topK: 40,
//     maxOutputTokens: 1024,
//     // IMPORTANT: stops "thinking" tokens from eating the output budget (cause of empty / cut replies).
//     // Needs a recent @google-cloud/vertexai:  npm i @google-cloud/vertexai@latest
//     thinkingConfig: { thinkingBudget: 0 }
//   },
//   systemInstruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] }
// });

// // Make history safe for Gemini: starts with user, alternating roles, no empty parts
// function sanitizeHistory(history) {
//   const out = [];
//   for (const h of Array.isArray(history) ? history : []) {
//     if (!h) continue;
//     const roleRaw = norm(h.role || h.sender || '');
//     const role = ['model', 'assistant', 'bot'].includes(roleRaw) ? 'model' : 'user';
//     let text = '';
//     if (Array.isArray(h.parts)) text = h.parts.map((p) => p?.text || '').join(' ').trim();
//     else text = String(h.content || h.text || h.message || '').trim();
//     if (!text) continue;
//     const last = out[out.length - 1];
//     if (last && last.role === role) last.parts[0].text += `\n${text}`;
//     else out.push({ role, parts: [{ text }] });
//   }
//   while (out.length && out[0].role !== 'user') out.shift();
//   while (out.length && out[out.length - 1].role === 'user') out.pop(); // current msg is sent separately
//   return out;
// }

// function extractGeminiText(result) {
//   const cand = result?.response?.candidates?.[0];
//   const text = (cand?.content?.parts || []).map((p) => p?.text || '').join('').trim();
//   return { text, finishReason: cand?.finishReason };
// }

// function trimToLastSentence(text) {
//   const idx = Math.max(text.lastIndexOf('.'), text.lastIndexOf('!'), text.lastIndexOf('?'), text.lastIndexOf('\n'));
//   return idx > 20 ? text.slice(0, idx + 1).trim() : text;
// }

// function cleanReply(text) {
//   return text
//     .replace(/\[\[UNSURE\]\]/g, '')
//     .replace(/\*\*(.+?)\*\*/g, '*$1*')
//     .replace(/^#+\s*/gm, '')
//     .replace(/\n{3,}/g, '\n\n')
//     .trim();
// }

// function humanFallback(lang) {
//   return lang === 'english'
//     ? `Thank you for asking! I want to give you the exact, correct information, so let me confirm this with our senior team. Would you like them to call you?`
//     : `Aapka sawaal bilkul sahi hai ji. Main galat jaankari nahi dena chahta, isliye ise apne senior se confirm karwa leta hu. Kya wo aapko call kar dein?`;
// }

// async function generateGeminiReply(phoneNumber, userMessage, state, lang) {
//   const firstName = isValidName(state.name) ? getFirstName(state.name) : '';

//   let sheetData = '';
//   try {
//     sheetData = String((await buildAIContext(userMessage, state.currentProject)) || '');
//     if (sheetData.length > MAX_CONTEXT_CHARS) sheetData = sheetData.slice(0, MAX_CONTEXT_CHARS);
//   } catch (e) {
//     console.log('⚠️ Sheet context warning:', e.message);
//   }

//   const context = `LIVE DATA (inventory, rates, sizes, facing, availability):
// ${sheetData || '(live data temporarily unavailable)'}

// CHAT CONTEXT:
// - Customer name: ${firstName || 'unknown'}
// - Current project: ${state.currentProject || 'not decided yet'}
// - Projects discussed: ${(state.discussedProjects || []).join(', ') || 'none'}
// - Interest: ${state.currentInterest || 'unknown'} | Budget: ${state.budget || 'unknown'}
// - Reply language: ${lang === 'english' ? 'English' : 'Hinglish (Roman letters only)'}

// Customer says: "${userMessage}"`;

//   let history = [];
//   try {
//     history = sanitizeHistory(await loadConversationHistory(phoneNumber, 10));
//   } catch (e) {
//     console.log('⚠️ History warning:', e.message);
//   }

//   for (let attempt = 1; attempt <= 3; attempt++) {
//     try {
//       const start = Date.now();
//       // attempt 1: with history | attempt 2+: without history (in case history is the problem)
//       const chat = model.startChat({ history: attempt === 1 ? history : [] });
//       const result = await chat.sendMessage(context);
//       let { text, finishReason } = extractGeminiText(result);
//       console.log(`⚡ Gemini attempt ${attempt}: ${Date.now() - start}ms | finish=${finishReason} | len=${text.length}`);

//       if (!text || text.length < 3) continue;

//       const unsure = /\[\[UNSURE\]\]/.test(text);
//       if (finishReason === 'MAX_TOKENS') text = trimToLastSentence(text);
//       text = cleanReply(text);
//       if (!text) continue;

//       return { text: fixSpell(text), unsure };
//     } catch (err) {
//       console.error(`❌ Gemini error (attempt ${attempt}):`, err.message);
//       if (attempt < 3) await wait(600 * attempt);
//     }
//   }

//   // Never stay silent: polite human fallback + senior follow-up
//   return { text: humanFallback(lang), unsure: true };
// }

// // ════════════════════════════════════════════════
// // SAVE MESSAGE (Realtime CRM)
// // ════════════════════════════════════════════════
// async function saveMessage({ phoneNumber, contactName, direction, content, waMessageId = '', timestamp = new Date(), io = null }) {
//   try {
//     const update = {
//       phoneNumber,
//       lastMessage: content,
//       lastMessageTime: timestamp,
//       lastMessageAt: timestamp
//     };
//     if (contactName) { update.contactName = contactName; update.name = contactName; }
//     if (direction === 'inbound') update.$inc = { unreadCount: 1 };

//     const conversation = await Conversation.findOneAndUpdate(
//       { phoneNumber },
//       update,
//       { returnDocument: 'after', upsert: true }
//     );

//     const newMessage = await Message.create({
//       conversationId: conversation._id,
//       phoneNumber,
//       direction: direction === 'inbound' ? 'inbound' : 'outbound',
//       sender: direction === 'inbound' ? 'user' : 'bot',
//       type: 'text',
//       content,
//       text: content,
//       body: content,
//       message: content,
//       waMessageId,
//       status: direction === 'outbound' ? 'sent' : 'received',
//       timestamp
//     });

//     if (io) {
//       io.emit('new_message', { conversation, message: newMessage });
//       io.emit('conversation_updated', conversation);
//     }
//     return { conversation, newMessage };
//   } catch (err) {
//     console.error('❌ Save Message Error:', err.message);
//     return null;
//   }
// }

// // ════════════════════════════════════════════════
// // REPLY BUILDERS
// // ════════════════════════════════════════════════
// function buildWelcomeMessage(name, lang) {
//   const fn = isValidName(name) ? getFirstName(name) : '';
//   const ji = fn ? `${fn} Ji` : '';
//   if (lang === 'english') {
//     return `${fn ? `Hi ${ji}! 🙏\n` : `Hi! 🙏\n`}Welcome to *Signature Group*, Bhopal.

// Here's what we have:
// 🏢 *Flats* — 2/3/4 BHK
// 🏘️ *Duplex* — 3 BHK
// 🌳 *Plots* — Residential

// What interests you? 😊`;
//   }
//   return `${fn ? `Namaste ${ji}! 🙏\n` : `Namaste! 🙏\n`}Welcome to *Signature Group*, Bhopal.

// Humare paas yeh options hain:
// 🏢 *Flats* — 2/3/4 BHK
// 🏘️ *Duplex* — 3 BHK
// 🌳 *Plots* — Residential

// Aap kya dekhna chahenge? 😊`;
// }

// function buildPropertyTypeReply(type, name, lang) {
//   const n = nameStr(name);
//   const m = {
//     flat: {
//       english: `${n}for flats we have:\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nWhich one would you like to explore?`,
//       hinglish: `${n}flats ke liye humare paas:\n🏢 *Ultimate Heights* (Bawadia Kalan) — 3-4 BHK\n🏠 *Ultimate English Villas* (Borda) — 2 BHK\n\nKaunsa dekhna chahenge?`
//     },
//     plot: {
//       english: `${n}for plots we have:\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 600-2475 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nWhich area would you prefer?`,
//       hinglish: `${n}plots ke liye humare paas:\n🌳 *Signature Paradise* (Satgarhi, Kolar Road) — 600-2475 sqft\n📍 *My City* (Kalapani) — 800 sqft\n\nKaunsa area prefer karenge?`
//     },
//     duplex: {
//       english: `${n}*Signature Heritage* (Mahawadia, Kolar Road) has 3 BHK duplexes 🏘️\nSizes: 991-1093 sqft. All prices negotiable.\n\nAny specific requirement?`,
//       hinglish: `${n}*Signature Heritage* (Mahawadia, Kolar Road) mein 3 BHK duplex hain 🏘️\nSizes: 991-1093 sqft. Price fully negotiable hai.\n\nKoi specific requirement?`
//     },
//     villa: {
//       english: `${n}*Ultimate English Villas* (Borda) has 2 BHK options 🏠\n\nWould you like more details?`,
//       hinglish: `${n}*Ultimate English Villas* (Borda) mein 2 BHK options hain 🏠\n\nDetails chahiye?`
//     }
//   };
//   return m[type]?.[lang] || null;
// }

// function buildLocationReply(project, lang, name) {
//   const n = nameStr(name);
//   let reply = lang === 'english'
//     ? `${n}here's *${project.name}* location 📍\n\n${project.area}`
//     : `${n}*${project.name}* ka location 📍\n\n${project.area}`;
//   if (project.link) reply += `\n\n${project.link}`;
//   return fixSpell(reply);
// }

// function buildOfficeReply(lang, name) {
//   const n = nameStr(name);
//   return lang === 'english'
//     ? `${n}here's our head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`
//     : `${n}yeh raha hamara head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`;
// }

// function buildPriceReply(project, lang, name) {
//   const n = nameStr(name);
//   if (!project) {
//     return lang === 'english'
//       ? `${n}pricing depends on the project. Which one interests you?`
//       : `${n}pricing project ke hisaab se hai. Aap kaunse project me interested hain?`;
//   }
//   const price = PROJECT_PRICING[project.name];
//   if (!price) return null;
//   return lang === 'english'
//     ? `${n}here is ${project.name} pricing:\n${price}\n\nThese are starting prices and *fully negotiable* 💯 Would you like to schedule a site visit?`
//     : `${n}${project.name} ka pricing:\n${price}\n\nYeh starting price hai, *fully negotiable* 💯 Site visit par final deal decide ho jayegi. Kya visit arrange karein?`;
// }

// const buildAskDayReply = (lang) => lang === 'english'
//   ? `Sure! Which day suits you — tomorrow, day after, or any specific day like Saturday?`
//   : `Bilkul! Kaunsa din convenient rahega — kal, parso, ya koi specific din (jaise Saturday)?`;

// const buildAskTimeReply = (day, lang) => {
//   const label = getSmartDate(day) || day;
//   return lang === 'english'
//     ? `${label} works! What time would you prefer — morning or evening?`
//     : `${label} theek hai! Time bataiye — subah ya shaam?`;
// };

// const buildAskProjectForVisit = (lang) => lang === 'english'
//   ? `Happy to arrange that! Which project would you like to visit — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas or My City?`
//   : `Zaroor ji! Kaunse project ki site visit karni hai — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas ya My City?`;

// function buildVisitConfirmation(project, day, time, lang) {
//   const p = project || { name: 'our site', area: 'Bhopal', link: null };
//   const smartDate = getSmartDate(day);
//   const intro = lang === 'english'
//     ? `Perfect! 🎉 Your site visit is confirmed.`
//     : `Perfect! 🎉 Aapki site visit confirm ho gayi hai.`;
//   let details = '';
//   if (smartDate) details += `📅 Date: ${smartDate}\n`;
//   if (time) details += `⏰ Time: ${time}\n`;
//   details += `📍 Project: ${p.name}, ${p.area}`;
//   if (p.link) details += `\n\nLocation: ${p.link}`;
//   const closing = lang === 'english'
//     ? `\n\nPlease call us before you head out. See you there! 😊`
//     : `\n\nAane se pehle ek baar call kar lijiyega. Milte hain! 😊`;
//   return [fixSpell(intro), fixSpell(details + closing)];
// }

// const buildBDMApprovedReply = (lang) => lang === 'english'
//   ? `Thank you! Our senior will be in touch with you very shortly 📞 They will walk you through the best deals.`
//   : `Dhanyawad ji! Humare senior aapko jaldi hi call karenge 📞 Wo aapko best deals personally explain karenge.`;

// const buildRudeReply = (lang) => lang === 'english'
//   ? `I'm here to help with your property queries. Feel free to ask whenever you're ready.`
//   : `Main property queries me madad ke liye hu. Jab bhi lage, aap zaroor puchein.`;

// const buildPoliteNoReply = (lang) => lang === 'english'
//   ? `No problem at all! Whenever you're ready, just message me 😊`
//   : `Koi baat nahi ji! Jab bhi aap chahein, bas message kar dijiyega 😊`;

// const buildNonTextReply = (lang) => lang === 'english'
//   ? `Thank you for sharing! I can read text messages best, so could you please type your question? I'll be happy to help 🙏`
//   : `Shukriya ji! Main abhi text messages hi achhe se samajh pata hu, aap apna sawaal likh kar bhej dein, main turant help karta hu 🙏`;

// // ════════════════════════════════════════════════
// // BDM / VISIT HELPERS
// // ════════════════════════════════════════════════
// async function approveBDM(phoneNumber, state, lang, note) {
//   state.bdmOfferPending = false;
//   state.bdmApproved = true;
//   state.stage = 'bdm_approved';
//   await saveState(state);
//   clearPending(phoneNumber);

//   updateLead(phoneNumber, {
//     status: '🔥 Hot Lead - BDM Approved',
//     name: isValidName(state.name) ? state.name : undefined,
//     project: state.currentProject || undefined,
//     notes: `${note}: ${getBookingTimestamp()}`
//   }).catch((err) => console.error('Sheet update error:', err.message));

//   return R([buildBDMApprovedReply(lang)]);
// }

// async function startVisitFlow(phoneNumber, state, lang) {
//   clearPending(phoneNumber);
//   if (!state.currentProject) {
//     setPending(phoneNumber, 'visit_project');
//     return R([buildAskProjectForVisit(lang)]);
//   }
//   state.askingVisitDate = true;
//   state.askingVisitTime = false;
//   state.stage = 'visit_pending';
//   await saveState(state);
//   return R([buildAskDayReply(lang)]);
// }

// async function confirmVisit(phoneNumber, state, lang, currentProjectData) {
//   const smartDate = getSmartDate(state.visitDay);
//   state.askingVisitDate = false;
//   state.askingVisitTime = false;
//   state.stage = 'visit_scheduled';
//   await saveState(state);

//   updateLead(phoneNumber, {
//     status: '✅ Site Visit Scheduled',
//     visitDate: smartDate || state.visitDay,
//     visitTime: state.visitTime
//   }).catch((err) => console.error('Sheet error:', err.message));

//   return R(buildVisitConfirmation(currentProjectData, state.visitDay, state.visitTime, lang));
// }

// // ════════════════════════════════════════════════
// // MAIN LOGIC
// // ════════════════════════════════════════════════
// async function askGemini(phoneNumber, text, state, lang) {
//   const g = await generateGeminiReply(phoneNumber, text, state, lang);
//   if (g.unsure) {
//     setPending(phoneNumber, 'bdm');
//     updateLead(phoneNumber, {
//       status: '🟡 Needs Follow-up',
//       notes: `Unanswered question (${getBookingTimestamp()}): ${text.slice(0, 200)}`
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   return R([g.text]);
// }

// async function processMessage(phoneNumber, userName, receivedText, io) {
//   console.log(`\n========== INCOMING ==========`);
//   console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//   console.log(`💬 "${receivedText}"`);

//   const state = await getUserState(phoneNumber);
//   if (!Array.isArray(state.discussedProjects)) state.discussedProjects = [];

//   // Name
//   if (isValidName(userName) && !state.name) {
//     state.name = userName;
//   } else if (!state.name) {
//     const extracted = extractNameFromMessage(receivedText);
//     if (extracted) state.name = extracted;
//   }

//   // Language
//   const lang = detectLanguage(receivedText, state.language);
//   state.language = lang;

//   // Project / BHK / budget detection
//   const detectedProject = detectProjectFromAnyText(receivedText);
//   if (detectedProject) {
//     state.currentProject = detectedProject.name;
//     if (!state.discussedProjects.includes(detectedProject.name)) state.discussedProjects.push(detectedProject.name);
//     updateLead(phoneNumber, {
//       project: detectedProject.name,
//       name: isValidName(state.name) ? state.name : undefined
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   const bhk = detectBHK(receivedText);
//   if (bhk) state.currentInterest = bhk;
//   const budget = extractBudget(receivedText);
//   if (budget) state.budget = budget;
//   await saveState(state);

//   const currentProjectData = state.currentProject
//     ? Object.values(PROJECT_LOCATIONS).find((p) => p.name === state.currentProject)
//     : null;

//   // 1. Rude
//   if (isRude(receivedText)) { console.log('➡️ Branch: rude'); return R([buildRudeReply(lang)]); }

//   // 2. Pending offers (visit / senior call / which project)
//   const pending = getPending(phoneNumber);
//   if (pending) {
//     if (pending.type === 'visit_project' && detectedProject) {
//       console.log('➡️ Branch: visit project chosen');
//       return startVisitFlow(phoneNumber, state, lang);
//     }
//     if (pending.type === 'bdm' || pending.type === 'visit') {
//       if (isAffirmative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} accepted`);
//         if (pending.type === 'bdm') return approveBDM(phoneNumber, state, lang, 'BDM approved on');
//         return startVisitFlow(phoneNumber, state, lang);
//       }
//       if (isNegative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} declined`);
//         clearPending(phoneNumber);
//         return R([buildPoliteNoReply(lang)]);
//       }
//       clearPending(phoneNumber); // customer moved on
//     }
//   }

//   // 3. Direct request for senior / call
//   if (isDirectBDMRequest(receivedText) && !state.bdmApproved) {
//     console.log('➡️ Branch: direct BDM');
//     return approveBDM(phoneNumber, state, lang, 'Requested BDM on');
//   }

//   // 4. Active site-visit flow
//   if (state.askingVisitDate) {
//     const day = extractDay(receivedText);
//     if (day) {
//       console.log('➡️ Branch: visit day');
//       state.visitDay = day;
//       const time = extractTime(receivedText);
//       if (time) {
//         state.visitTime = time;
//         return confirmVisit(phoneNumber, state, lang, currentProjectData);
//       }
//       state.askingVisitDate = false;
//       state.askingVisitTime = true;
//       await saveState(state);
//       return R([buildAskTimeReply(day, lang)]);
//     }
//   }
//   if (state.askingVisitTime) {
//     const time = extractTime(receivedText);
//     if (time) {
//       console.log('➡️ Branch: visit time');
//       state.visitTime = time;
//       return confirmVisit(phoneNumber, state, lang, currentProjectData);
//     }
//   }

//   // 5. New visit request
//   if (isVisitRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
//     console.log('➡️ Branch: visit request');
//     return startVisitFlow(phoneNumber, state, lang);
//   }

//   // 6. Inventory / plot detail / availability / math → Gemini with live sheet
//   if (isInventoryDetailQuery(receivedText) || (isPriceQuery(receivedText) && needsMathOrSpecifics(receivedText))) {
//     console.log('➡️ Branch: inventory → Gemini');
//     return askGemini(phoneNumber, receivedText, state, lang);
//   }

//   // 7. Location
//   if (isLocationRequest(receivedText)) {
//     console.log('➡️ Branch: location');
//     if (/\boffice\b/i.test(receivedText)) return R([buildOfficeReply(lang, state.name)]);
//     const target = detectedProject || currentProjectData;
//     if (target) return R([buildLocationReply(target, lang, state.name)]);
//     return R([lang === 'english'
//       ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
//       : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`]);
//   }

//   // 8. Price
//   if (isPriceQuery(receivedText)) {
//     console.log('➡️ Branch: price');
//     const target = detectedProject || currentProjectData;
//     const reply = buildPriceReply(target, lang, state.name);
//     if (reply) {
//       if (target) setPending(phoneNumber, 'visit');
//       return R([reply]);
//     }
//     return askGemini(phoneNumber, receivedText, state, lang);
//   }

//   // 9. Brochure / details
//   if (isDetailsRequest(receivedText)) {
//     console.log('➡️ Branch: details');
//     let target = detectedProject || currentProjectData;
//     if (!target) {
//       try { target = detectProjectFromAnyText(await getLastBotMessage(phoneNumber)); } catch (_) {}
//     }
//     if (!target && state.currentInterest) {
//       const pt = ['flat', 'plot', 'duplex', 'villa'].find((t) => String(state.currentInterest).toLowerCase().includes(t));
//       if (pt) target = getPropertyTypeProject(pt);
//     }
//     if (!target) {
//       return R([lang === 'english'
//         ? `Which project's details would you like?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`
//         : `Kaunse project ki details chahiye?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`]);
//     }

//     const media = PROJECT_MEDIA[target.name];
//     state.currentProject = target.name;
//     state.stage = 'interested';
//     await saveState(state);
//     updateLead(phoneNumber, { project: target.name, status: '🟢 Interested' })
//       .catch((err) => console.error('Sheet update error:', err.message));

//     const text = lang === 'english'
//       ? `Sending ${target.name} details right away 📤`
//       : `${target.name} ki details bhej raha hu abhi 📤`;
//     const after = media
//       ? () => sendProjectMedia(phoneNumber, target.name, media, lang).catch((err) => console.error('Media send error:', err.message))
//       : null;
//     setPending(phoneNumber, 'visit');
//     return R([text], after);
//   }

//   // 10. Greeting
//   if (isGreeting(receivedText)) {
//     console.log('➡️ Branch: greeting');
//     if (state.stage === 'new') {
//       state.stage = 'browsing';
//       await saveState(state);
//       return R([buildWelcomeMessage(state.name || userName, lang)]);
//     }
//     return R([lang === 'english'
//       ? `${nameStr(state.name)}hello again! 😊 How can I help you today?`
//       : `${nameStr(state.name)}namaste! 😊 Bataiye, main aapki kya madad kar sakta hu?`]);
//   }

//   // 11. Property type browsing (only for short browsing messages, never for detailed questions)
//   const propertyType = detectPropertyType(receivedText);
//   if (propertyType && !detectedProject && wordCount(receivedText) <= 5) {
//     console.log('➡️ Branch: property type');
//     const suggested = getPropertyTypeProject(propertyType);
//     if (suggested) state.currentProject = suggested.name;
//     state.currentInterest = propertyType;
//     await saveState(state);
//     const reply = buildPropertyTypeReply(propertyType, state.name, lang);
//     if (reply) return R([fixSpell(reply)]);
//   }

//   // 12. Everything else → Gemini
//   console.log('➡️ Branch: Gemini fallback');
//   return askGemini(phoneNumber, receivedText, state, lang);
// }

// // ════════════════════════════════════════════════
// // SENDING (never silent, retries once)
// // ════════════════════════════════════════════════
// async function deliverReplies(phoneNumber, replies, io) {
//   for (const replyText of replies) {
//     if (!replyText || !String(replyText).trim()) { console.log('⚠️ Empty reply skipped'); continue; }

//     await wait(Math.min(humanDelayMs(replyText) || 1200, 3500));

//     let sent = await sendReply(phoneNumber, replyText);
//     if (!sent) {
//       console.log('⚠️ sendReply failed, retrying once...');
//       await wait(1000);
//       sent = await sendReply(phoneNumber, replyText);
//     }

//     if (sent) {
//       trackBotReply(phoneNumber, replyText).catch(() => {});
//       saveMessage({ phoneNumber, direction: 'outbound', content: replyText, timestamp: new Date(), io })
//         .catch((err) => console.error('Save error:', err.message));
//     } else {
//       console.error('❌ Reply could not be sent to', phoneNumber);
//     }
//   }
// }

// // ════════════════════════════════════════════════
// // PER-USER QUEUE + DEDUPE
// // ════════════════════════════════════════════════
// const queues = new Map();
// function enqueue(key, task) {
//   const prev = queues.get(key) || Promise.resolve();
//   const next = prev.catch(() => {}).then(task);
//   queues.set(key, next);
//   next.finally(() => { if (queues.get(key) === next) queues.delete(key); }).catch(() => {});
//   return next;
// }

// const seenMessageIds = new Map();
// function alreadySeen(id) {
//   if (!id) return false;
//   const now = Date.now();
//   for (const [k, ts] of seenMessageIds) if (now - ts > 10 * 60 * 1000) seenMessageIds.delete(k);
//   if (seenMessageIds.has(id)) return true;
//   seenMessageIds.set(id, now);
//   return false;
// }

// async function handleIncoming(message, value, io) {
//   const phoneNumber = message.from;
//   const userName = value.contacts?.[0]?.profile?.name || 'Friend';
//   const messageId = message.id;
//   const msgTimestamp = new Date(parseInt(message.timestamp, 10) * 1000 || Date.now());

//   let receivedText = '';
//   if (message.type === 'text') receivedText = message.text?.body?.trim() || '';
//   else if (message.type === 'button') receivedText = message.button?.text?.trim() || '';
//   else if (message.type === 'interactive') {
//     receivedText = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
//   }

//   markAsReadWithTyping(messageId).catch(() => {});

//   // Non-text (image, audio, sticker...) → polite reply instead of silence
//   if (!receivedText) {
//     if (!phoneNumber) return;
//     const state = await getUserState(phoneNumber).catch(() => null);
//     const lang = state?.language || 'hinglish';
//     await deliverReplies(phoneNumber, [buildNonTextReply(lang)], io);
//     return;
//   }

//   await Promise.all([
//     saveMessage({
//       phoneNumber, contactName: userName, direction: 'inbound',
//       content: receivedText, waMessageId: messageId, timestamp: msgTimestamp, io
//     }),
//     createNewLead(phoneNumber, userName, receivedText).catch(() => {})
//   ]);
//   autoUpdateStatus(phoneNumber).catch(() => {});

//   let result;
//   try {
//     result = await processMessage(phoneNumber, userName, receivedText, io);
//   } catch (err) {
//     console.error('❌ processMessage crashed:', err);
//     result = R([humanFallback('hinglish')]);
//     setPending(phoneNumber, 'bdm');
//   }

//   await deliverReplies(phoneNumber, result.replies, io);
//   if (typeof result.after === 'function') {
//     try { await result.after(); } catch (e) { console.error('After-send error:', e.message); }
//   }
//   console.log('========== DONE ==========\n');
// }

// // ════════════════════════════════════════════════
// // WEBHOOK
// // ════════════════════════════════════════════════
// exports.handleWebhook = async (req, res) => {
//   if (req.method === 'GET') {
//     const mode = req.query['hub.mode'];
//     const token = req.query['hub.verify_token'];
//     const challenge = req.query['hub.challenge'];
//     if (mode === 'subscribe' && token === VERIFY_TOKEN) return res.status(200).send(challenge);
//     return res.status(403).send('Forbidden');
//   }

//   res.status(200).send('OK');

//   try {
//     const body = req.body;
//     const io = req.app.get('io');
//     if (body?.object !== 'whatsapp_business_account') return;

//     for (const entry of body.entry || []) {
//       for (const change of entry.changes || []) {
//         const value = change.value;
//         if (!value?.messages?.length) continue; // status updates etc.

//         for (const message of value.messages) {
//           if (!message?.from || alreadySeen(message.id)) continue;
//           enqueue(message.from, () => handleIncoming(message, value, io))
//             .catch((err) => console.error('❌ Handler Error:', err.message));
//         }
//       }
//     }
//   } catch (err) {
//     console.error('❌ Webhook Error:', err.message);
//   }
// };

// exports.clearChat = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.findOneAndDelete({ phoneNumber: req.params.phone });
//     clearPending(req.params.phone);
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// exports.clearAllChats = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.deleteMany({});
//     pendingOffers.clear();
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// (async () => {
//   try { await testConnection(); } catch (e) { console.error('Sheets test failed:', e.message); }
//   try { await testInventoryConnection(); } catch (e) { console.error('Inventory test failed:', e.message); }
// })();

// setInterval(async () => {
//   try { await markColdLeads(); } catch (e) { console.error('markColdLeads error:', e.message); }
// }, 60 * 60 * 1000);


// const axios = require('axios');
// const mongoose = require('mongoose');
// const { VertexAI } = require('@google-cloud/vertexai');
// const Conversation = require('../models/Conversation');
// const Message = require('../models/Message');

// const {
//   getUserState,
//   loadConversationHistory,
//   getLastBotMessage,
//   trackBotReply
// } = require('../services/conversationManager');

// const {
//   sendReply,
//   markAsReadWithTyping,
//   sendProjectMedia,
//   fixKolarSpelling,
//   humanDelayMs,
//   wait
// } = require('../services/actionHandler');

// const {
//   createNewLead,
//   updateLead,
//   autoUpdateStatus,
//   markColdLeads,
//   testConnection
// } = require('../services/sheetsService');

// const {
//   testInventoryConnection,
//   buildAIContext,
//   parsePrefs
// } = require('../services/inventoryService');

// // ════════════════════════════════════════════════
// // CONSTANTS
// // ════════════════════════════════════════════════
// const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'my_verify_token';
// const BASE_URL = process.env.RENDER_URL || process.env.SERVER_URL || 'http://localhost:5001';
// const MAX_CONTEXT_CHARS = 40000;

// const PROJECT_LOCATIONS = {
//   'ultimate heights': {
//     name: 'Ultimate Heights',
//     area: 'Bawadia Kalan, Bhopal',
//     link: 'https://maps.app.goo.gl/ZxcP5z6tJLHgdFFdA',
//     type: 'Flats (3-4 BHK)',
//     keywords: ['ultimate heights', 'ultimate hights', 'ultimate hieghts', 'heights', 'hights', 'bawadia', 'bawadiya']
//   },
//   'signature heritage': {
//     name: 'Signature Heritage',
//     area: 'Mahawadia, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
//     type: 'Duplex (3 BHK)',
//     keywords: ['signature heritage', 'heritage', 'heritege', 'herritage', 'mahawadia', 'mahawadiya']
//   },
//   'signature paradise': {
//     name: 'Signature Paradise',
//     area: 'Satgarhi, Kolar Road, Bhopal',
//     link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
//     type: 'Plots',
//     keywords: ['signature paradise', 'paradise', 'pardise', 'paradice', 'pardice', 'paradis', 'pardeise', 'peradise', 'satgarhi', 'satgadhi', 'satgarh']
//   },
//   'ultimate english villas': {
//     name: 'Ultimate English Villas',
//     area: 'Borda, Bhopal',
//     link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
//     type: '2 BHK EWS Flats',
//     keywords: ['ultimate english', 'english villas', 'english villa', 'villas', 'villa', 'borda']
//   },
//   'my city': {
//     name: 'My City',
//     area: 'Kalapani, Bhopal',
//     link: null,
//     type: 'Plots',
//     keywords: ['my city', 'mycity', 'kalapani', 'kala pani']
//   }
// };

// const OFFICE_INFO = {
//   name: 'Signature Group Head Office',
//   address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
//   link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
// };

// const PROJECT_PRICING = {
//   'Ultimate Heights': '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.25 Cr',
//   'Ultimate English Villas': '2 BHK Flat: ₹25 Lakhs | Plots: ₹4,999/sqft',
//   'Signature Paradise': '₹4,200/sqft (plots)',
//   'Signature Heritage': '₹8,500/sqft (duplex)',
//   'My City': '₹2,000/sqft (plots)'
// };

// // Hamare paas kitne budget ki property hai (client budget na bataye tab yahi bola jata hai). Prices badle to yahin badalna.
// const PROPERTY_RANGE = { hinglish: '25 lakh se 2 Cr', english: '₹25 lakh to ₹2 Cr' };

// const PROJECT_MEDIA = {
//   'Ultimate Heights': {
//     brochure: { url: `${BASE_URL}/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
//     floorPlan: { url: `${BASE_URL}/brochures/ultimate-heights-floorplan.pdf`, filename: 'Penthouse Floor Plan.pdf' }
//   },
//   'Signature Paradise': {
//     brochure: { url: `${BASE_URL}/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
//   },
//   'My City': {
//     brochure: { url: `${BASE_URL}/brochures/my-city-brochure.pdf`, filename: 'My City Brochure.pdf' }
//   },
//   'Signature Heritage': {
//     brochure: { url: `${BASE_URL}/brochures/signature-heritage-brochure.pdf`, filename: 'Signature Heritage Brochure.pdf' }
//   },
//   'Ultimate English Villas': {
//     brochure: { url: `${BASE_URL}/brochures/english-villas-brochure.pdf`, filename: 'English Villas Brochure.pdf' }
//   }
// };

// // ════════════════════════════════════════════════
// // SAFE INTENT DETECTORS (word-boundary based, no loose substring matches)
// // ════════════════════════════════════════════════
// const norm = (t) => (t || '').toLowerCase().trim();
// const wordCount = (t) => norm(t).split(/\s+/).filter(Boolean).length;

// const HINGLISH_MARKERS = /\b(hai|hain|ha|hu|hun|nhi|nahi|kya|ka|ke|ki|ko|me|mein|aap|apna|apka|batao|bataiye|bataye|chahiye|chahta|chahte|kitne|kitna|kitni|kon|kaun|kaunsa|kahan|kaha|kab|kal|aaj|parso|abhi|wala|wali|bale|baat|dekhna|dekhne|rha|rhi|raha|rahi|karo|kijiye|kar|do|dijiye|haan|han|acha|accha|theek|thik|sahi|mujhe|muje|mera|meri|hume|humko|yahan|wahan|bhi|aur|lekin|par|se)\b/i;

// function detectLanguage(text, previous) {
//   if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
//   if (HINGLISH_MARKERS.test(text)) return 'hinglish';
//   if (wordCount(text) >= 3 && /^[\x00-\x7F]+$/.test(text)) return 'english';
//   return previous || 'hinglish';
// }

// const RUDE_RE = /\b(madarchod|behenchod|bhosdi\w*|chutiya\w*|gandu|randi|fuck\w*|bastard|harami\w*|kutta|kamina|bsdk|mc|bc)\b/i;
// const isRude = (t) => RUDE_RE.test(t);

// const AFFIRM_RE = /^(haan+|han+|ha|haa|yes|yep|yeah|yup|sure|ok|okay|ji|ji haan|ji ha|bilkul|sahi|theek hai|thik hai|kar do|kijiye|kardo|zaroor|please|done)[\s.!]*$/i;
// const NEGATIVE_RE = /^(nahi|nhi|no|nope|na|abhi nahi|abhi nhi|baad me|later|not now|rehne do)[\s.!]*$/i;
// const isAffirmative = (t) => AFFIRM_RE.test(norm(t));
// const isNegative = (t) => NEGATIVE_RE.test(norm(t));

// const isGreeting = (t) =>
//   wordCount(t) <= 5 &&
//   /^(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam)\b/i.test(norm(t));

// const isDirectBDMRequest = (t) =>
//   /\b(bdm|sales team|senior se|manager se|owner se|call me|callback|call back|call karo|call kar do|call kijiye|phone karo|talk to (someone|senior|manager)|speak to (someone|senior|manager)|baat karni|baat karna|baat karwa|baat kara)\b/i.test(t);

// const isLocationRequest = (t) =>
//   /\b(location|address|map|kahan|kahaan|kidhar|where|direction|directions|locate|located)\b/i.test(t) ||
//   /\bpata\b(?!\s*(nhi|nahi))/i.test(t);

// // Client hamare office ke baare me puchhe (kisi bhi project ki baat ke beech me bhi) -> hamesha office ka address + map
// // "mera office / my office" (client ka apna office) ko chhod ke
// const isOfficeRequest = (t) => {
//   const s = norm(t);
//   if (!/\b(office|karyalay|head\s*office)\b/.test(s)) return false;
//   if (/\b(mera|meri|mere|my|apna|apne)\s+(\w+\s+)?office\b/.test(s)) return false;
//   return true;
// };

// // Client ne office ki LOCATION / map / link maangi (sirf "kahan hai" nahi)
// const isOfficeLocationShare = (t) => /\b(location|map|link|pin|direction|directions|route|navigate|bhejo|bhej\s*do|send)\b/i.test(t);

// const isPriceQuery = (t) => /\b(price|pricing|rate|rates|cost|kimat|keemat|qeemat|daam|dam)\b/i.test(t);

// const isDetailsRequest = (t) =>
//   /\b(brochure|pdf|details?|jaankari|information|info|floor\s*plan|catalog|catalogue)\b/i.test(t);

// const isVisitRequest = (t) =>
//   /\b(site visit|visit|dekhne aana|dekhne aaun|dekhne aaunga|dekhna chahta|dekhna chahte|aana chahta|aana chahte|aaunga|aaungi|milna chahta)\b/i.test(t);

// // Anything about units / inventory / specifics should go to Gemini with live sheet data
// const isInventoryDetailQuery = (t) =>
//   /\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|plot\s*(no|number|num|nos)|available|availability|avail|availble|kitne|kitni|khali|bacha|bache|booked|sold|inventory|units?|size|sizes|sqft|sq\s*ft|road|park|garden|floor|bhk|total)\b/i.test(t);

// const needsMathOrSpecifics = (t) => /\d/.test(t) || /\b(total|kul|sqft|sq\s*ft|size)\b/i.test(t);

// // "Price jada hai / bahut high hai / discount do" → needs a caring reply, NOT the price card
// const isPriceObjection = (t) => {
//   const s = norm(t);
//   if (/\b(mehn?ga|mehenga|mahenga|mahanga|mehangi|mehngi|costly|expensive)\b/.test(s)) return true;
//   if (/(too\s+(high|much)|budget\s+se\s+(bahar|jada|zyada|jyada)|discount|negotiat|kam\s+kar(o|do|na|iye)|thoda\s+kam|(price|rate|daam|kimat|cost)\s+(thoda\s+)?kam|reduce)/.test(s)) return true;
//   return /\b(price|rate|rates|cost|daam|dam|kimat|keemat|pricing|amount|paisa|paise)\b/.test(s) &&
//          /\b(jada|jyada|zyada|zyaada|high|bahut|bhut|bohot|bahot|heavy|over)\b/.test(s);
// };

// const OBJECTION_HINT = `The client feels the price is high. Reply like a caring, experienced consultant: (1) acknowledge their concern warmly in ONE short line, do not argue and do NOT repeat the price list; (2) say the rate is negotiable and the best possible deal is finalised on site visit or with our senior; do NOT promise any specific discount or number; (3) if suitable, mention ONE helpful option from the data (a smaller size / lower-rate plot) or a lower-rate project (My City plots ₹2,000/sqft, Ultimate English Villas 2 BHK ₹25 Lakhs); (4) end with ONE question only: if their budget is unknown ask their comfortable budget; if known, offer that our senior can call them to discuss the best deal and add [[OFFER_CALL]] at the very end.`;

// const PRICE_REPEAT_HINT = `We already shared the starting price in this chat. Do NOT repeat the same pricing message. Answer what the client is actually asking now using the live data (rate, or size × rate total if a size is given), or politely ask what they would like to know. Keep it short.`;

// const priceGivenAt = new Map();   // phone|project → time the canned price card was sent
// const nameCounter = new Map();    // phone → number of AI replies (to use the name rarely)
// const prefsMemory = new Map();    // phone → remembered client preferences (corner / size / facing)
// const capFirst = (t) => (typeof t === 'string' ? t.replace(/^([a-z])/, (ch) => ch.toUpperCase()) : t);

// // Bot ke kisi bhi message me "customer" shabd nahi jaana chahiye -> "client"
// function useClientWord(text) {
//   if (typeof text !== 'string') return text;
//   return text.replace(/\b(customer|grahak)(s?)\b/gi, (m, w, pl) => {
//     const c = pl ? 'clients' : 'client';
//     return m[0] === m[0].toUpperCase() ? c.charAt(0).toUpperCase() + c.slice(1) : c;
//   });
// }

// function stripLeadingName(text, firstName) {
//   const re = new RegExp(`^(?:ji\\s+)?${firstName}\\s+ji\\s*[,!:\\-]?\\s*`, 'i');
//   const re2 = new RegExp(`^(?:ji\\s+)?${firstName}\\s*[,!:]\\s*`, 'i');
//   const out = text.replace(re, '').replace(re2, '');
//   return out ? out.charAt(0).toUpperCase() + out.slice(1) : text;
// }

// // Remember what the client asked for (corner, non-corner, size, facing) so follow-ups like "1000 sqft chaiye" keep the earlier filter
// function updatePrefs(phone, text, project) {
//   const now = Date.now();
//   let mem = prefsMemory.get(phone);
//   if (!mem || mem.exp < now || mem.project !== project) mem = { prefs: {}, project };
//   const fresh = parsePrefs(norm(text));
//   let merged = { ...mem.prefs, ...fresh };
//   if (!fresh.unitNo) delete merged.unitNo;
//   const general = /\b(kitne|kitni|total|sabhi|saare|sare|all)\b/.test(norm(text)) && !Object.keys(fresh).length;
//   if (general) merged = {};
//   prefsMemory.set(phone, { prefs: merged, project, exp: now + 15 * 60 * 1000 });
//   return merged;
// }

// function detectProjectFromAnyText(text) {
//   if (!text) return null;
//   const t = text.toLowerCase();
//   let best = null;
//   let bestLen = 0;
//   for (const project of Object.values(PROJECT_LOCATIONS)) {
//     for (const kw of project.keywords) {
//       if (t.includes(kw) && kw.length > bestLen) {
//         best = project;
//         bestLen = kw.length;
//       }
//     }
//   }
//   return best;
// }

// function detectPropertyType(text) {
//   const t = norm(text);
//   if (/\b(flat|flats|apartment|apartments)\b/.test(t)) return 'flat';
//   if (/\b(plot|plots|land|zameen|jameen)\b/.test(t)) return 'plot';
//   if (/\bduplex\b/.test(t)) return 'duplex';
//   if (/\b(villa|villas)\b/.test(t)) return 'villa';
//   return null;
// }

// function getPropertyTypeProject(propertyType) {
//   const map = {
//     flat: PROJECT_LOCATIONS['ultimate heights'],
//     plot: PROJECT_LOCATIONS['signature paradise'],
//     duplex: PROJECT_LOCATIONS['signature heritage'],
//     villa: PROJECT_LOCATIONS['ultimate english villas']
//   };
//   return map[propertyType] || null;
// }

// function detectBHK(text) {
//   const m = (text || '').match(/\b([1-5])\s*bhk\b/i);
//   return m ? `${m[1]} BHK` : null;
// }

// function extractBudget(text) {
//   const m = (text || '').match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
//   return m ? `${m[1]} ${m[2]}` : null;
// }

// function extractDay(text) {
//   const t = norm(text);
//   if (/\b(today|aaj)\b/.test(t)) return 'today';
//   if (/\b(tomorrow|kal)\b/.test(t)) return 'tomorrow';
//   if (/\b(parso|parson|day\s*after)\b/.test(t)) return 'parso';
//   const days = [
//     ['monday', /\b(monday|somvar|somwar|mon)\b/],
//     ['tuesday', /\b(tuesday|mangalvar|mangalwar|tue|tues)\b/],
//     ['wednesday', /\b(wednesday|budhvar|budhwar|wed)\b/],
//     ['thursday', /\b(thursday|guruvar|guruwar|veervar|thu|thurs)\b/],
//     ['friday', /\b(friday|shukravar|shukrawar|fri)\b/],
//     ['saturday', /\b(saturday|shanivar|shaniwar|sat|weekend)\b/],
//     ['sunday', /\b(sunday|ravivar|raviwar|sun)\b/]
//   ];
//   for (const [name, re] of days) if (re.test(t)) return name;
//   return null;
// }

// function extractTime(text) {
//   const t = norm(text);
//   let m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
//   if (m) return `${m[1]}:${m[2] || '00'} ${m[3].toUpperCase()}`;
//   m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(baje|bje|o'?clock)\b/);
//   if (m) {
//     let h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return `12:${m[2] || '00'} PM`;
//     return `${h}:${m[2] || '00'}`;
//   }
//   m = t.match(/^(\d{1,2})(?::(\d{2}))?$/);
//   if (m) {
//     const h = parseInt(m[1], 10);
//     if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
//     if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
//     if (h === 12) return '12:00 PM';
//   }
//   if (/\b(subah|subha|morning|savere)\b/.test(t)) return 'Morning';
//   if (/\b(dopahar|afternoon|lunch)\b/.test(t)) return 'Afternoon';
//   if (/\b(shaam|sham|evening)\b/.test(t)) return 'Evening';
//   return null;
// }

// // ════════════════════════════════════════════════
// // HELPERS
// // ════════════════════════════════════════════════
// const fixSpell = (t) => (typeof fixKolarSpelling === 'function' ? fixKolarSpelling(t) : t);

// function getFirstName(fullName) {
//   if (!fullName) return '';
//   const skip = ['group', 'company', 'ltd', 'pvt', 'signature', 'realty', 'properties'];
//   const words = fullName.trim().split(/\s+/).filter(Boolean);
//   let name = words[0] || '';
//   if (skip.includes(name.toLowerCase()) && words.length > 1) name = words[1];
//   return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
// }

// function isValidName(name) {
//   if (!name || name === 'Friend') return false;
//   if (name.trim().length < 2) return false;
//   return /[a-zA-Z\u0900-\u097F]/.test(name);
// }

// function extractNameFromMessage(text) {
//   const m = (text || '').match(/(?:my name is|i am|i'm|myself|mera naam|mera name)\s+([a-zA-Z]+)/i);
//   if (m && m[1]) {
//     const name = m[1].trim();
//     const common = ['hi', 'hello', 'ok', 'yes', 'no', 'looking', 'interested'];
//     if (!common.includes(name.toLowerCase()) && name.length >= 3) {
//       return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
//     }
//   }
//   return null;
// }

// // The client's name is intentionally NOT repeated in every reply (it feels robotic).
// // It is used only in the welcome message and, rarely, by the AI.
// function nameStr() {
//   return '';
// }

// function getCurrentIST() {
//   return new Date(Date.now() + 5.5 * 60 * 60 * 1000);
// }

// function getSmartDate(dayInput) {
//   const ist = getCurrentIST();
//   const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
//   const format = (d) => `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
//   const input = norm(dayInput);
//   if (!input) return null;

//   const addDays = (n) => { const d = new Date(ist); d.setUTCDate(ist.getUTCDate() + n); return format(d); };
//   if (input === 'today') return addDays(0);
//   if (input === 'tomorrow') return addDays(1);
//   if (input === 'parso') return addDays(2);

//   const dayMap = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
//   if (dayMap[input] !== undefined) {
//     const diff = (dayMap[input] - ist.getUTCDay() + 7) % 7 || 7;
//     return addDays(diff);
//   }
//   return null;
// }

// function getBookingTimestamp() {
//   const ist = getCurrentIST();
//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
//   let h = ist.getUTCHours();
//   const m = String(ist.getUTCMinutes()).padStart(2, '0');
//   const ampm = h >= 12 ? 'PM' : 'AM';
//   h = h % 12 || 12;
//   return `${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${h}:${m} ${ampm}`;
// }

// async function saveState(state) {
//   try { await state.save(); } catch (e) { console.error('State save error:', e.message); }
// }

// // Short-lived "what did the bot just offer?" memory (visit / senior call / which project)
// const pendingOffers = new Map();
// const PENDING_TTL = 15 * 60 * 1000;
// function setPending(phone, type) { pendingOffers.set(phone, { type, exp: Date.now() + PENDING_TTL }); }
// function getPending(phone) {
//   const p = pendingOffers.get(phone);
//   if (!p) return null;
//   if (p.exp < Date.now()) { pendingOffers.delete(phone); return null; }
//   return p;
// }
// function clearPending(phone) { pendingOffers.delete(phone); }

// // Result helper: replies + optional action after replies are sent
// const R = (replies, after = null) => ({ replies: replies.filter(Boolean), after });

// // ════════════════════════════════════════════════
// // VERTEX AI
// // ════════════════════════════════════════════════
// const vertexCredentials = {
//   type: process.env.VERTEX_TYPE,
//   project_id: process.env.VERTEX_PROJECT_ID,
//   private_key_id: process.env.VERTEX_PRIVATE_KEY_ID,
//   private_key: process.env.VERTEX_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
//   client_email: process.env.VERTEX_CLIENT_EMAIL,
//   client_id: process.env.VERTEX_CLIENT_ID,
//   auth_uri: process.env.VERTEX_AUTH_URI,
//   token_uri: process.env.VERTEX_TOKEN_URI,
//   auth_provider_x509_cert_url: process.env.VERTEX_AUTH_PROVIDER_X509_CERT_URL,
//   client_x509_cert_url: process.env.VERTEX_CLIENT_X509_CERT_URL
// };

// const vertexAI = new VertexAI({
//   project: process.env.VERTEX_PROJECT_ID || 'sales-gemini-api-billing',
//   location: 'asia-south1',
//   googleAuthOptions: {
//     credentials: vertexCredentials,
//     scopes: ['https://www.googleapis.com/auth/cloud-platform']
//   }
// });

// const projectSummary = Object.values(PROJECT_LOCATIONS)
//   .map((p) => `- ${p.name} (${p.area}) — ${p.type}`)
//   .join('\n');
// const pricingSummary = Object.entries(PROJECT_PRICING).map(([k, v]) => `- ${k}: ${v}`).join('\n');

// const SYSTEM_PROMPT = `You are a senior WhatsApp property consultant at Signature Group, Bhopal. You talk exactly like a warm, polite, experienced human — never like a bot.

// OUR PROJECTS:
// ${projectSummary}

// STARTING PRICES (all negotiable on site visit):
// ${pricingSummary}

// STYLE:
// - Write ONLY in Roman letters (Hinglish or English), matching the client's language. NEVER use Devanagari.
// - Be respectful: use "aap", "ji", "zaroor", "bilkul" naturally. Warm, calm, never pushy.
// - Usually 2-4 short lines. For plot lists you may use up to 6 lines. ALWAYS finish every sentence; never stop mid-word.
// - WhatsApp formatting only: *bold* with single asterisks. No markdown headers, no double asterisks, no bullet symbols other than "•". At most one emoji.
// - If the client's name is known (CHAT CONTEXT), whenever you would say "ji" write "<Name> Ji" instead (example: "Ayush Ji, ..."). Use the name at most ONCE per reply. NEVER write a bare "ji" alone. If the name is unknown, do not use "ji" alone either; just say "aap".
// - Do not greet again in an ongoing chat.
// - ALWAYS call the person a "client" (or just "aap"). NEVER use the word "customer" (or "grahak") in any reply.

// ANSWER ONLY WHAT IS ASKED (very important):
// - Answer exactly the one thing the client asked, in 1-2 short lines (maximum 2 lines). Nothing extra.
// - Do NOT add price, budget, amenities, other projects, other distances, safety/school/connectivity benefits or any extra pitch unless the client asked for it.
// - Do NOT repeat information already given earlier in this chat.
// - No bullet lists unless the client asked for a list.
// - If the question is about one project, answer about that project only.

// SITE VISIT / EXPERT MEETING:
// - Do not push a site visit in normal replies and do not end with a site-visit question on your own.
// - ONLY when the client shows real buying interest, or has asked several questions one after another, add the exact marker [[ASK_VISIT]] at the very end of your reply (the system then adds the question "connect you with our expert, or schedule a site visit?" itself; do not write that question yourself). Buying interest means for example: asking the price/rate/discount of a specific project or unit, payment plan / loan / EMI / booking amount, size or unit details, possession, comparing two projects seriously, saying they liked it ("pasand aaya", "achha hai"), wanting to see it, or wanting to involve family.
// - Do NOT add the marker for general or curiosity questions (a distance, a landmark, a greeting, "kya hai", simple facts), or when you are saying you will confirm with the senior team.

// HOW TO ANSWER:
// - Use the LIVE DATA given in each message for EVERYTHING factual: plot numbers, sizes, rates, facing, corner, availability, counts, amenities, nearby places and distances, location, links, pricing components.
// - NEVER add any amenity, distance, rate, size or fact that is not written in the LIVE DATA. If the client asks for amenities, list exactly the items under [Amenity] from the data (short, friendly, grouped in one or two lines or a short "•" list). Do not add generic amenities like gated colony, park or security unless they appear in the data.
// - Landmark distances: read the item name and its "Distance (km)" value and answer like "Aura Mall — 1.8 km".
// - AVAILABILITY IS SECRET: NEVER tell the client how many units/plots/flats are available, sold, booked, on hold or remaining, and NEVER say a project or size is "not available", "sold out" or "on hold". Do not mention these words at all. Only share information (size, rate, facing, project details). If the client asks "available hai?" or "kitne bache hain?", say warmly that our experts will show the best matching options in a meeting or on a site visit, and ask which size or budget they are looking at.
// - NEVER repeat or re-word your previous reply. If the client says "nahi", "acha", "thik hai" or sends a short reply, do not say the same thing again: acknowledge in a few words and ask ONE new useful question (what they want to know, their budget or property type).
// - If the data has no matching information, treat it as unknown and follow the UNKNOWN rule below.
// - SIZE QUESTIONS: if the client asks about size / sizes / area of a project (without naming one specific size), NEVER list all sizes. Tell ONLY the starting (smallest) size of that project, like "Sabse chhota size 987 sqft se shuru hota hai" (English: "Sizes start from 987 sqft"). Use the smallest size present in the data. Do not mention the other sizes or how many sizes there are; if the client then asks for a bigger size, answer that one size.
// - If the client asks for a specific corner / facing / a specific size: share up to 3 matching plots with size, facing and rate (as present in data), without any status words. If nothing matches, say our experts will show the best matching options and ask the size or budget they prefer.
// - Total cost: size × rate = exact amount. Show it briefly (e.g. 1200 sqft × ₹4,200 = ₹50,40,000 (₹50.4 Lakh)).
// - If the client did not name a project, use the current project from CHAT CONTEXT. If there is none and the question depends on it, politely ask which project (one short question).
// - Prices are negotiable. Whenever you state ANY price or rate of any project, say right after it "jo ki negotiable hai" (English: "which is negotiable"). Never promise a specific discount or number.

// WHEN YOU DO NOT KNOW SOMETHING (not in data, legal/registry/loan/possession dates, special offers, etc.):
// - NEVER say "data not found", "sheet", "database", "AI" or "I cannot".
// - Respond like a humble human: appreciate the question, say you want to give the exact correct information, so you will confirm with the senior team, and offer that the senior can call them. Example tone: "Bahut accha sawaal hai ji. Main galat info nahi dena chahta, isliye senior se confirm karwa leta hu. Kya wo aapko call kar dein?"
// - Then add the exact marker [[UNSURE]] at the very end of your reply.

// PRICE CONCERNS ("price jada hai", "mehenga hai", "discount"):
// - Be empathetic first, never defensive, and never repeat the price list again. Say the rate is negotiable and the best deal is finalised on site visit / with our senior. Never promise a specific discount.
// - Offer one useful alternative from the data if possible (smaller size, lower-rate plot, another project), ask only ONE question.
// - If you offer that the senior can call the client, add the marker [[OFFER_CALL]] at the very end.

// Stay on property topics. If the client goes off-topic, answer in one polite line and gently bring the conversation back to property.`;

// const model = vertexAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',
//   generationConfig: {
//     temperature: 0.4,
//     topP: 0.95,
//     topK: 40,
//     maxOutputTokens: 400,
//     // IMPORTANT: stops "thinking" tokens from eating the output budget (cause of empty / cut replies).
//     // Needs a recent @google-cloud/vertexai:  npm i @google-cloud/vertexai@latest
//     thinkingConfig: { thinkingBudget: 0 }
//   },
//   systemInstruction: { role: 'system', parts: [{ text: SYSTEM_PROMPT }] }
// });

// // Make history safe for Gemini: starts with user, alternating roles, no empty parts
// function sanitizeHistory(history) {
//   const out = [];
//   for (const h of Array.isArray(history) ? history : []) {
//     if (!h) continue;
//     const roleRaw = norm(h.role || h.sender || '');
//     const role = ['model', 'assistant', 'bot'].includes(roleRaw) ? 'model' : 'user';
//     let text = '';
//     if (Array.isArray(h.parts)) text = h.parts.map((p) => p?.text || '').join(' ').trim();
//     else text = String(h.content || h.text || h.message || '').trim();
//     if (!text) continue;
//     const last = out[out.length - 1];
//     if (last && last.role === role) last.parts[0].text += `\n${text}`;
//     else out.push({ role, parts: [{ text }] });
//   }
//   while (out.length && out[0].role !== 'user') out.shift();
//   while (out.length && out[out.length - 1].role === 'user') out.pop(); // current msg is sent separately
//   return out;
// }

// function extractGeminiText(result) {
//   const cand = result?.response?.candidates?.[0];
//   const text = (cand?.content?.parts || []).map((p) => p?.text || '').join('').trim();
//   return { text, finishReason: cand?.finishReason };
// }

// function trimToLastSentence(text) {
//   const idx = Math.max(text.lastIndexOf('.'), text.lastIndexOf('!'), text.lastIndexOf('?'), text.lastIndexOf('\n'));
//   return idx > 20 ? text.slice(0, idx + 1).trim() : text;
// }

// function cleanReply(text) {
//   return text
//     .replace(/\[\[(UNSURE|OFFER_CALL)\]\]/g, '')
//     .replace(/\*\*(.+?)\*\*/g, '*$1*')
//     .replace(/^#+\s*/gm, '')
//     .replace(/\n{3,}/g, '\n\n')
//     .trim();
// }

// // Availability / sold / hold kabhi client ko nahi batana
// const AVAIL_RE = /\b(sold|sold\s*out|on\s*hold|booked|blocked|unavailable|available\s*nahi|nahi\s*available|not\s*available|no\s*(plots?|units?|flats?)\s*(are\s*)?available|koi\s*(plot|unit|flat)\s*available|\d+\s*(units?|plots?|flats?)\s*(bache|bacha|available|left|remaining|khali))\b/i;

// function stripAvailability(text, lang) {
//   const parts = String(text || '').split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);
//   const kept = parts.filter((x) => !AVAIL_RE.test(x));
//   if (kept.length === parts.length) return text;
//   if (!kept.length) {
//     return lang === 'english'
//       ? `Our experts will show you the best matching options in a meeting or on a site visit. Which size or budget are you looking at?`
//       : `Aapke liye best options humare experts meeting ya site visit par dikha denge. Aap kaunsa size ya budget dekh rahe hain?`;
//   }
//   return kept.join('\n');
// }

// function humanFallback(lang) {
//   return lang === 'english'
//     ? `Thank you for asking! I want to give you the exact, correct information, so let me confirm this with our senior team. Would you like them to call you?`
//     : `Aapka sawaal bilkul sahi hai ji. Main galat jaankari nahi dena chahta, isliye ise apne senior se confirm karwa leta hu. Kya wo aapko call kar dein?`;
// }

// // Akela "ji" -> "Naam Ji" (jawab me ek hi baar); naam na ho to akela ji hata do
// function fixJiWithName(text, firstName) {
//   const t = String(text || '');
//   const nm = firstName ? firstName.toLowerCase() : '';
//   let used = false;
//   let out = '';
//   let last = 0;
//   const re = /\bji\b/gi;
//   let m;
//   while ((m = re.exec(t))) {
//     const before = t.slice(last, m.index);
//     const prevWord = (t.slice(0, m.index).match(/([A-Za-z]+)\s*$/) || [])[1] || '';
//     if (nm && prevWord.toLowerCase() === nm) {       // "Ayush ji" -> "Ayush Ji" (ek hi baar)
//       if (used) { out += before.replace(new RegExp(nm + '\\s*$', 'i'), '').replace(/[,\s]+$/, ''); }
//       else { out += before + 'Ji'; used = true; }
//     } else if (nm && !used) {                         // akela ji -> Naam Ji
//       const head = before.replace(/\s+$/, '');
//       const atStart = !head || /[.!?\n]$/.test(head);
//       out += atStart ? `${head}${head ? ' ' : ''}${firstName} Ji` : (/[,]$/.test(head) ? `${head} ${firstName} Ji` : `${head}, ${firstName} Ji`);
//       used = true;
//     } else {                                           // naam nahi / pehle hi laga chuke -> akela ji hata do
//       out += before.replace(/[,\s]+$/, '');
//     }
//     last = m.index + m[0].length;
//   }
//   out += t.slice(last);
//   return out.replace(/\s+([,.!?])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/^[,\s]+/, '').trim();
// }

// // Visit/meeting sawaal tab jab Gemini ko client interested lage ([[ASK_VISIT]]). Ek baar puchne ke baad itne jawab tak dobara nahi.
// const VISIT_COOLDOWN = 3;
// const gemQuestionCount = new Map();   // phone -> pichhle visit-sawaal ke baad Gemini ke kitne jawab gaye
// const VISIT_Q_RE = /(site\s*visit|visit|meeting|expert)/i;
// function visitQuestion(lang) {
//   return lang === 'english'
//     ? 'Shall I connect you with our expert, or schedule a site visit for you?'
//     : 'Kya main aapko hamare expert se connect karwa du, ya site visit schedule kar du?';
// }
// function ensureVisitQuestion(text, lang) {
//   const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
//   if (!lines.length) return text;
//   const last = lines[lines.length - 1];
//   if (/\?\s*$/.test(last) && VISIT_Q_RE.test(last)) return lines.join('\n');   // already asked
//   // koi aur sawaal end me ho to hata kar visit sawaal lagao (ek hi sawaal)
//   if (/\?\s*$/.test(last)) {
//     const sentences = last.split(/(?<=[.!?])\s+/);
//     if (sentences.length > 1) lines[lines.length - 1] = sentences.slice(0, -1).join(' ');
//     else lines.pop();
//   }
//   lines.push(visitQuestion(lang));
//   return lines.join('\n');
// }

// // Client sirf "size kya hai / kitne sqft" puchhe (koi khaas size na bole) -> sirf starting size batana, poori list nahi
// const SIZE_HINT_NEEDED = (t) => /\b(size|sizes|sqft|sq\s*ft|square\s*feet|area|kitna\s*bada|kitne\s*bade)\b/i.test(String(t || '')) && !/\d/.test(String(t || ''));
// const SIZE_ONLY_HINT = 'The client asks about size. Tell ONLY the starting (smallest) size of the project, in one short line. Do NOT list the other sizes.';

// async function generateGeminiReply(phoneNumber, userMessage, state, lang, opts = {}) {
//   const firstName = isValidName(state.name) ? getFirstName(state.name) : '';
//   const replyNo = (nameCounter.get(phoneNumber) || 0) + 1;
//   nameCounter.set(phoneNumber, replyNo);
//   const useName = !!firstName;   // naam ke saath hi "Ji" (bina naam ke akela ji nahi)

//   let sheetData = '';
//   try {
//     sheetData = String((await buildAIContext(userMessage, state.currentProject, opts.prefs || null)) || '');
//     // sold / hold / booked rows aur unit-count lines Gemini ko diye hi nahi jaate
//     sheetData = sheetData.split('\n')
//       .filter((l) => !/\b(sold|on\s*hold|booked|blocked)\b|exact\s*unit\s*counts?/i.test(l) && !/^\W*(available|sold|hold|booked)\b[^\n]*\d/i.test(l))
//       .join('\n');
//     if (sheetData.length > MAX_CONTEXT_CHARS) sheetData = sheetData.slice(0, MAX_CONTEXT_CHARS);
//   } catch (e) {
//     console.log('⚠️ Sheet context warning:', e.message);
//   }

//   const context = `LIVE DATA (inventory, rates, sizes, facing, availability):
// ${sheetData || '(live data temporarily unavailable)'}

// CHAT CONTEXT:
// - Client name: ${firstName || 'unknown'} (write it as "${firstName ? firstName + ' Ji' : 'aap'}", once per reply)
// - Current project: ${state.currentProject || 'not decided yet'}
// - Projects discussed: ${(state.discussedProjects || []).join(', ') || 'none'}
// - Interest: ${state.currentInterest || 'unknown'} | Budget: ${state.budget || 'unknown'}
// - Reply language: ${lang === 'english' ? 'English' : 'Hinglish (Roman letters only)'}

// Client says: "${userMessage}"${(opts.hint || SIZE_HINT_NEEDED(userMessage)) ? `\n\nSPECIAL INSTRUCTION: ${[opts.hint, SIZE_HINT_NEEDED(userMessage) ? SIZE_ONLY_HINT : ''].filter(Boolean).join(' ')}` : ''}`;

//   let history = [];
//   try {
//     history = sanitizeHistory(await loadConversationHistory(phoneNumber, 10));
//   } catch (e) {
//     console.log('⚠️ History warning:', e.message);
//   }

//   for (let attempt = 1; attempt <= 3; attempt++) {
//     try {
//       const start = Date.now();
//       // attempt 1: with history | attempt 2+: without history (in case history is the problem)
//       const chat = model.startChat({ history: attempt === 1 ? history : [] });
//       const result = await chat.sendMessage(context);
//       let { text, finishReason } = extractGeminiText(result);
//       console.log(`⚡ Gemini attempt ${attempt}: ${Date.now() - start}ms | finish=${finishReason} | len=${text.length}`);

//       if (!text || text.length < 3) continue;

//       const unsure = /\[\[UNSURE\]\]/.test(text);
//       const offerCall = /\[\[OFFER_CALL\]\]/.test(text);
//       const askMarker = /\[\[ASK_VISIT\]\]/.test(text);
//       text = text.replace(/\[\[ASK_VISIT\]\]/g, '');
//       if (finishReason === 'MAX_TOKENS') text = trimToLastSentence(text);
//       text = cleanReply(text);
//       text = stripAvailability(text, lang);
//       if (!text) continue;

//       text = fixJiWithName(text, firstName);
//       let closed = false;
//       if (!unsure && !offerCall && askMarker && opts.visitAllowed) { text = ensureVisitQuestion(text, lang); closed = true; }
//       return { text: fixSpell(text), unsure, offerCall, closed };
//     } catch (err) {
//       console.error(`❌ Gemini error (attempt ${attempt}):`, err.message);
//       if (attempt < 3) await wait(600 * attempt);
//     }
//   }

//   // Never stay silent: polite human fallback + senior follow-up
//   return { text: humanFallback(lang), unsure: true };
// }

// // ════════════════════════════════════════════════
// // SAVE MESSAGE (Realtime CRM)
// // ════════════════════════════════════════════════
// async function saveMessage({ phoneNumber, contactName, direction, content, waMessageId = '', timestamp = new Date(), io = null }) {
//   try {
//     const update = {
//       phoneNumber,
//       lastMessage: content,
//       lastMessageTime: timestamp,
//       lastMessageAt: timestamp
//     };
//     if (contactName) { update.contactName = contactName; update.name = contactName; }
//     if (direction === 'inbound') update.$inc = { unreadCount: 1 };

//     const conversation = await Conversation.findOneAndUpdate(
//       { phoneNumber },
//       update,
//       { returnDocument: 'after', upsert: true }
//     );

//     const newMessage = await Message.create({
//       conversationId: conversation._id,
//       phoneNumber,
//       direction: direction === 'inbound' ? 'inbound' : 'outbound',
//       sender: direction === 'inbound' ? 'user' : 'bot',
//       type: 'text',
//       content,
//       text: content,
//       body: content,
//       message: content,
//       waMessageId,
//       status: direction === 'outbound' ? 'sent' : 'received',
//       timestamp
//     });

//     if (io) {
//       io.emit('new_message', { conversation, message: newMessage });
//       io.emit('conversation_updated', conversation);
//     }
//     return { conversation, newMessage };
//   } catch (err) {
//     console.error('❌ Save Message Error:', err.message);
//     return null;
//   }
// }

// // ════════════════════════════════════════════════
// // REPLY BUILDERS
// // ════════════════════════════════════════════════
// // ════════════════════════════════════════════════
// // LANGUAGE CHOICE (pehla message hamesha English me, phir client language chunta hai)
// // ════════════════════════════════════════════════
// const awaitingLang = new Map();  // phone -> { text: client ka pehla message, tries }
// const langLock = new Map();      // phone -> 'english' | 'hinglish' (client ki chuni hui language)

// function detectLangChoice(text) {
//   const t = norm(text).replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ').trim();
//   if (!t || wordCount(t) > 3) return null;
//   if (/[\u0900-\u097F]/.test(t)) return 'hinglish';
//   if (/\b(2|two|hindi|hinglish|hnd)\b/.test(t)) return 'hinglish';
//   if (/\b(1|one|english|eng|angrezi)\b/.test(t)) return 'english';
//   return null;
// }

// const LANGUAGE_BUTTONS = [
//   { id: 'lang_english', title: 'English' },
//   { id: 'lang_hindi', title: 'Hindi' }
// ];

// // Pehla message: greeting + welcome + language buttons (ek hi message me)
// function buildLanguagePrompt(name, greetingText, again) {
//   const fn = isValidName(name) ? getFirstName(name) : '';
//   if (again) {
//     return {
//       text: `Please choose your language 👇`,
//       fallbackText: `Please choose your language:\n1️⃣ English\n2️⃣ Hindi\n\nReply with 1 or 2.`,
//       buttons: LANGUAGE_BUTTONS
//     };
//   }
//   const g = isGreeting(greetingText) ? mirrorGreeting(greetingText) : 'Hello';
//   const head = `${g}${fn ? ` ${fn} Ji` : ''}, welcome to *Signature Group*. Thank you for messaging us!`;
//   return {
//     text: `${head}\n\nPlease choose your language 👇`,
//     fallbackText: `${head}\n\nWhich language would you like to chat in?\n1️⃣ English\n2️⃣ Hindi\n\nPlease reply with 1 or 2.`,
//     buttons: LANGUAGE_BUTTONS
//   };
// }

// // WhatsApp reply buttons (max 3, title max 20 chars). true = gaya, false = fail
// async function sendButtonMessage(to, bodyText, buttons) {
//   try {
//     const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
//     const token = process.env.WHATSAPP_ACCESS_TOKEN;
//     if (!phoneId || !token) return false;
//     await axios.post(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
//       messaging_product: 'whatsapp',
//       to,
//       type: 'interactive',
//       interactive: {
//         type: 'button',
//         body: { text: bodyText },
//         action: { buttons: buttons.map((b) => ({ type: 'reply', reply: { id: b.id, title: b.title } })) }
//       }
//     }, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, timeout: 15000 });
//     return true;
//   } catch (err) {
//     console.error('❌ Button message failed:', err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // Language chunne ke baad (client ne sirf hi/hello se shuru kiya tha)
// const buildAfterLanguageReply = (lang) => lang === 'english'
//   ? `Please tell me, how can I help you regarding property?`
//   : `Batayein, property ke regarding main aapki kya help kar sakta hoon?`;

// // Client ne jo greeting bheji (hi / hello / hey / namaste...) wahi bot bolta hai
// function mirrorGreeting(text) {
//   const t = norm(text).replace(/[^a-z\u0900-\u097F\s]/g, '').trim();
//   if (/^(hi+|hii+)\b/.test(t)) return 'Hi';
//   if (/^(hello+|helllo+|hlo+|helo+|hallo+)\b/.test(t)) return 'Hello';
//   if (/^(hey+|hie)\b/.test(t)) return 'Hey';
//   if (/^namaste\b/.test(t)) return 'Namaste';
//   if (/^namaskar\b/.test(t)) return 'Namaskar';
//   if (/^good\s*morning\b/.test(t)) return 'Good morning';
//   if (/^good\s*afternoon\b/.test(t)) return 'Good afternoon';
//   if (/^good\s*evening\b/.test(t)) return 'Good evening';
//   if (/^ram\s*ram\b/.test(t)) return 'Ram Ram';
//   if (/^jai\s*shree\s*krishna\b/.test(t)) return 'Jai Shree Krishna';
//   if (/^(salam|assalam)/.test(t)) return 'Salam';
//   return 'Hello';
// }

// // OPENING PITCH: greeting (client wali) + naam + Ji, phir welcome
// function buildWelcomeMessage(name, lang, greetingText) {
//   const fn = isValidName(name) ? getFirstName(name) : '';
//   const g = mirrorGreeting(greetingText);
//   if (lang === 'english') {
//     return `${g}${fn ? ` ${fn} Ji` : ''}! 🙏 Welcome to *Signature Group*.
// Thank you for connecting with us.
// Please tell me, how can I help you regarding property?`;
//   }
//   return `${g}${fn ? ` ${fn} Ji` : ''}! 🙏 *Signature Group* mein aapka welcome hai.
// Connect karne ke liye thank you.
// Property ke regarding main aapki kya help kar sakta hoon?`;
// }

// // Client ne type bola (plot / duplex / flat) -> sirf us type ke projects ka naam + type, location nahi, last me purpose ka sawaal
// function buildPropertyTypeReply(type, name, lang) {
//   const n = nameStr(name);
//   const m = {
//     flat: {
//       english: `${n}for flats we have these projects:\n🏢 *Ultimate Heights*, 4 BHK Flat and Pent House\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAre you looking at a flat for your own stay or as an investment?`,
//       hinglish: `${n}flat ke liye humare paas ye projects hain:\n🏢 *Ultimate Heights*, 4 BHK Flat aur Pent House\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAap flat khud rehne ke liye dekh rahe hain ya investment ke liye?`
//     },
//     plot: {
//       english: `${n}for plots we have these projects:\n🌳 *Signature Paradise*, Plots\n🌳 *My City*, Plots\n\nAre you looking at a plot to build your own home or as an investment?`,
//       hinglish: `${n}plot ke liye humare paas ye projects hain:\n🌳 *Signature Paradise*, Plots\n🌳 *My City*, Plots\n\nAap plot khud ghar banane ke liye dekh rahe hain ya investment ke liye?`
//     },
//     duplex: {
//       english: `${n}for duplex we have this project:\n🏘️ *Signature Heritage*, 3 BHK Duplex\n\nAre you looking at it for your own stay or as an investment?`,
//       hinglish: `${n}duplex ke liye humare paas ye project hai:\n🏘️ *Signature Heritage*, 3 BHK Duplex\n\nAap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`
//     },
//     villa: {
//       english: `${n}we have this project:\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAre you looking at it for your own stay or as an investment?`,
//       hinglish: `${n}humare paas ye project hai:\n🏢 *Ultimate English Villas*, 2 BHK Flat\n\nAap ise khud rehne ke liye dekh rahe hain ya investment ke liye?`
//     }
//   };
//   return m[type]?.[lang] || null;
// }

// function buildLocationReply(project, lang, name) {
//   const n = nameStr(name);
//   let reply = lang === 'english'
//     ? `${n}here's *${project.name}* location 📍\n\n${project.area}`
//     : `${n}*${project.name}* ka location 📍\n\n${project.area}`;
//   if (project.link) reply += `\n\n${project.link}`;
//   return fixSpell(reply);
// }

// // share=false: sirf batana ki office kahan hai (link nahi) | share=true: client ne location maangi -> naam + map link
// function buildOfficeReply(lang, name, share) {
//   const n = nameStr(name);
//   if (!share) {
//     return lang === 'english'
//       ? `${n}our office is at ${OFFICE_INFO.address}.`
//       : `${n}humara office ${OFFICE_INFO.address} me hai.`;
//   }
//   return lang === 'english'
//     ? `${n}here's our head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`
//     : `${n}yeh raha hamara head office 📍\n\n${OFFICE_INFO.address}\n\n${OFFICE_INFO.link}`;
// }

// function buildPriceReply(project, lang, name, budgetKnown) {
//   const n = nameStr(name);
//   if (!project) {
//     return lang === 'english'
//       ? `${n}pricing depends on the project. Which one interests you?`
//       : `${n}pricing project ke hisaab se hai. Aap kaunse project me interested hain?`;
//   }
//   const price = PROJECT_PRICING[project.name];
//   if (!price) return null;
//   const en = lang === 'english';
//   // Har project ke price ke aage "negotiable" (price negotiable hi hai)
//   const multi = price.includes('|');
//   const lines = price.split('|').map((x) => x.trim()).join('\n');
//   const line = multi
//     ? (en ? `${n}${project.name} price:\n${lines}\n\nThese prices are negotiable.` : `${n}${project.name} ka price:\n${lines}\n\nYe price negotiable hai.`)
//     : (en ? `${n}${project.name} price is ${price}, which is negotiable.` : `${n}${project.name} ka price ${price} hai, jo ki negotiable hai.`);
//   const ask = budgetKnown
//     ? (en ? `Shall I arrange a site visit for you?` : `Kya main aapke liye site visit arrange kar dun?`)
//     : (en ? `May I know your budget?` : `Kya main aapka budget jaan sakta hu?`);
//   return `${line}\n\n${ask}`;
// }

// const buildAskDayReply = (lang) => lang === 'english'
//   ? `Sure! Which day suits you — tomorrow, day after, or any specific day like Saturday?`
//   : `Bilkul! Kaunsa din convenient rahega — kal, parso, ya koi specific din (jaise Saturday)?`;

// const buildAskTimeReply = (day, lang) => {
//   const label = getSmartDate(day) || day;
//   return lang === 'english'
//     ? `${label} works! What time would you prefer — morning or evening?`
//     : `${label} theek hai! Time bataiye — subah ya shaam?`;
// };

// const buildAskProjectForVisit = (lang) => lang === 'english'
//   ? `Happy to arrange that! Which project would you like to visit — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas or My City?`
//   : `Zaroor ji! Kaunse project ki site visit karni hai — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas ya My City?`;

// function buildVisitConfirmation(project, day, time, lang) {
//   const p = project || { name: 'our site', area: 'Bhopal', link: null };
//   const smartDate = getSmartDate(day);
//   const intro = lang === 'english'
//     ? `Perfect! 🎉 Your site visit is confirmed.`
//     : `Perfect! 🎉 Aapki site visit confirm ho gayi hai.`;
//   let details = '';
//   if (smartDate) details += `📅 Date: ${smartDate}\n`;
//   if (time) details += `⏰ Time: ${time}\n`;
//   details += `📍 Project: ${p.name}, ${p.area}`;
//   if (p.link) details += `\n\nLocation: ${p.link}`;
//   const closing = lang === 'english'
//     ? `\n\nPlease call us before you head out. See you there! 😊`
//     : `\n\nAane se pehle ek baar call kar lijiyega. Milte hain! 😊`;
//   return [fixSpell(intro), fixSpell(details + closing)];
// }

// const buildBDMApprovedReply = (lang, name) => {
//   const fn = isValidName(name) ? `${getFirstName(name)} Ji, ` : '';
//   return lang === 'english'
//     ? `${fn}our expert will connect with you shortly 📞 They will walk you through the best options.`
//     : `${fn}hamare expert aapko jaldi hi connect kar lenge 📞 Wo aapko best options aache se samjha denge.`;
// };

// const buildRudeReply = (lang) => lang === 'english'
//   ? `I'm here to help with your property queries. Feel free to ask whenever you're ready.`
//   : `Main property queries me madad ke liye hu. Jab bhi lage, aap zaroor puchein.`;

// const buildPoliteNoReply = (lang) => lang === 'english'
//   ? `No problem at all! Whenever you're ready, just message me 😊`
//   : `Koi baat nahi ji! Jab bhi aap chahein, bas message kar dijiyega 😊`;

// // Client ne bot ke sawaal par "nahi" bola -> koi repeat nahi, poochho kya jaanna hai
// const buildNoThanksReply = (lang) => lang === 'english'
//   ? `No problem 😊 What would you like to know? Tell me, and I will share the details.`
//   : `Koi baat nahi 😊 Aap kya jaanna chahte hain? Bataiye, main aapko uski poori jaankari deta hu.`;

// // ── BUDGET ka jawab ──
// // Budget bata diya -> tareef + payment plan ka sawaal (budget ka number wapas nahi bolte, range ho sakti hai)
// const buildBudgetReply = (lang) => lang === 'english'
//   ? `Thank you for sharing! That's a good budget 👍\nHow would you like to plan the payment, self-funding or with a home loan?`
//   : `Shukriya bataane ke liye! Achha budget hai 👍\nPayment plan kaise rahega, self-funding ya home loan ke saath?`;

// // Budget nahi bataya ("pata nahi", "baad me bataunga") -> hamari range bata ke ek baar phir halke se puchho
// const buildNoBudgetReply = (name, lang) => {
//   const fn = isValidName(name) ? `${getFirstName(name)} Ji, ` : '';
//   return lang === 'english'
//     ? `${fn}we have properties from ${PROPERTY_RANGE.english}. If you share your budget, I will be able to suggest the best options 😊`
//     : `${fn}humare paas ${PROPERTY_RANGE.hinglish} tak ki property hai. Aap budget bata denge to main aapko best options bata paunga 😊`;
// };

// // Budget ka jawab (number + lakh/cr) ya "nahi pata / baad me" pehchanne ke liye
// const BUDGET_ANSWER_RE = /\d+(?:\.\d+)?\s*(?:-|se|to)?\s*(?:\d+(?:\.\d+)?)?\s*(?:lakh|lakhs|lac|lacs|cr|crore|crores)\b/i;
// const NO_BUDGET_RE = /\b(nahi|nhi|no|nope|na|pata\s*nahi|pta\s*nhi|nahi\s*pata|baad\s*(?:me|mein)|bad\s*me|later|not\s*sure|don'?t\s*know|dont\s*know|abhi\s*nahi|abhi\s*nhi|decide\s*nahi|soch\s*ke|sochna)\b/i;
// const budgetDeclined = new Map();   // phone -> true (ek baar range bata chuke, dobara nahi dohrayenge)

// // ── PURPOSE ka jawab (khud rehne ke liye / investment) -> client ki baat se agree + sirf budget ka sawaal ──
// // Sabhi projects ke liye ek jaisa, isme project ki koi jaankari nahi (client khud pooche tabhi batate hain)
// function detectPurposeAnswer(text) {
//   const t = norm(text);
//   const invest = /\b(invest\w*|nivesh|resale|returns?|appreciation|profit)\b/.test(t);
//   const own = /\b(khud|apne\s*liye|mere\s*liye|apne\s*use|apna\s*ghar|rh?ne|rahne|rehne|rehna|rahna|ghar\s*banana|banwana|family|parivar|own|self\s*use|end\s*use|personal|stay|living|live)\b/.test(t);
//   if (own) return 'own';          // dono bole to bhi "khud rehne" wala jawab
//   if (invest) return 'invest';
//   return null;
// }

// const buildPurposeReply = (purpose, lang) => {
//   if (lang === 'english') {
//     return purpose === 'invest'
//       ? `Great! For an investment, location, growth and the right price matter the most, and our projects are chosen with exactly that in mind 📈\nWhat budget would you be comfortable with?`
//       : `Great! For your own home, a peaceful environment, safety and nearby facilities matter the most, and our projects are designed with exactly that in mind 🏡\nWhat budget would you be comfortable with?`;
//   }
//   return purpose === 'invest'
//     ? `Bahut badhiya! Investment me location, growth aur sahi price sabse zyada matter karte hain, aur humare projects isi nazariye se chune gaye hain 📈\nAapka comfortable budget kitna rahega?`
//     : `Bahut badhiya! Khud ke ghar ke liye peaceful environment, safety aur aas-paas ki facilities sabse zyada matter karti hain, aur humare projects isi hisaab se design kiye gaye hain 🏡\nAapka comfortable budget kitna rahega?`;
// };

// const buildNonTextReply = (lang) => lang === 'english'
//   ? `Thank you for sharing! I can read text messages best, so could you please type your question? I'll be happy to help 🙏`
//   : `Shukriya ji! Main abhi text messages hi achhe se samajh pata hu, aap apna sawaal likh kar bhej dein, main turant help karta hu 🙏`;

// // ════════════════════════════════════════════════
// // BDM / VISIT HELPERS
// // ════════════════════════════════════════════════
// async function approveBDM(phoneNumber, state, lang, note) {
//   state.bdmOfferPending = false;
//   state.bdmApproved = true;
//   state.stage = 'bdm_approved';
//   await saveState(state);
//   clearPending(phoneNumber);

//   updateLead(phoneNumber, {
//     status: '🔥 Hot Lead - BDM Approved',
//     name: isValidName(state.name) ? state.name : undefined,
//     project: state.currentProject || undefined,
//     notes: `${note}: ${getBookingTimestamp()}`
//   }).catch((err) => console.error('Sheet update error:', err.message));

//   return R([buildBDMApprovedReply(lang, state.name)]);
// }

// async function startVisitFlow(phoneNumber, state, lang) {
//   clearPending(phoneNumber);
//   if (!state.currentProject) {
//     setPending(phoneNumber, 'visit_project');
//     return R([buildAskProjectForVisit(lang)]);
//   }
//   state.askingVisitDate = true;
//   state.askingVisitTime = false;
//   state.stage = 'visit_pending';
//   await saveState(state);
//   return R([buildAskDayReply(lang)]);
// }

// async function confirmVisit(phoneNumber, state, lang, currentProjectData) {
//   const smartDate = getSmartDate(state.visitDay);
//   state.askingVisitDate = false;
//   state.askingVisitTime = false;
//   state.stage = 'visit_scheduled';
//   await saveState(state);

//   updateLead(phoneNumber, {
//     status: '✅ Site Visit Scheduled',
//     visitDate: smartDate || state.visitDay,
//     visitTime: state.visitTime
//   }).catch((err) => console.error('Sheet error:', err.message));

//   return R(buildVisitConfirmation(currentProjectData, state.visitDay, state.visitTime, lang));
// }

// // ════════════════════════════════════════════════
// // MAIN LOGIC
// // ════════════════════════════════════════════════
// async function askGemini(phoneNumber, text, state, lang, opts = {}) {
//   const since = gemQuestionCount.has(phoneNumber) ? gemQuestionCount.get(phoneNumber) + 1 : VISIT_COOLDOWN;
//   gemQuestionCount.set(phoneNumber, since);
//   const visitAllowed = since >= VISIT_COOLDOWN && state.stage !== 'visit_scheduled';
//   const g = await generateGeminiReply(phoneNumber, text, state, lang, { ...opts, visitAllowed });
//   if (g.closed) gemQuestionCount.set(phoneNumber, 0);   // dobara tabhi jab cooldown pura ho
//   if (g.unsure) {
//     setPending(phoneNumber, 'bdm');
//     updateLead(phoneNumber, {
//       status: '🟡 Needs Follow-up',
//       notes: `Unanswered question (${getBookingTimestamp()}): ${text.slice(0, 200)}`
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   if (g.offerCall) setPending(phoneNumber, 'bdm');
//   else if (g.closed && !g.unsure && state.stage !== 'visit_scheduled') setPending(phoneNumber, 'expert_or_visit');   // client ka jawab: expert ya site visit
//   return R([g.text]);
// }

// async function processMessage(phoneNumber, userName, receivedText, io) {
//   console.log(`\n========== INCOMING ==========`);
//   console.log(`📱 ${phoneNumber} | 👤 ${userName}`);
//   console.log(`💬 "${receivedText}"`);

//   const state = await getUserState(phoneNumber);
//   if (!Array.isArray(state.discussedProjects)) state.discussedProjects = [];

//   // Name
//   if (isValidName(userName) && !state.name) {
//     state.name = userName;
//   } else if (!state.name) {
//     const extracted = extractNameFromMessage(receivedText);
//     if (extracted) state.name = extracted;
//   }

//   // LANGUAGE GATE: pehla message -> English me language poochho; jab tak client chun na le, aage nahi badhna
//   if (awaitingLang.has(phoneNumber)) {
//     const waiting = awaitingLang.get(phoneNumber);
//     let choice = detectLangChoice(receivedText);
//     if (!choice) {
//       if (waiting.tries < 1) {
//         waiting.tries += 1;
//         console.log('➡️ Branch: language re-ask');
//         return R([buildLanguagePrompt(state.name || userName, receivedText, true)]);
//       }
//       choice = detectLanguage(receivedText, 'hinglish'); // do baar ke baad khud detect karo, client ko mat roko
//       awaitingLang.delete(phoneNumber);
//       langLock.set(phoneNumber, choice);
//       state.language = choice;
//       state.stage = 'browsing';
//       await saveState(state);
//     } else {
//       awaitingLang.delete(phoneNumber);
//       langLock.set(phoneNumber, choice);
//       state.language = choice;
//       state.stage = 'browsing';
//       await saveState(state);
//       console.log(`➡️ Branch: language chosen = ${choice}`);
//       const first = waiting.text;
//       if (!first || isGreeting(first)) return R([buildAfterLanguageReply(choice)]);
//       receivedText = first; // client ka pehla asli sawaal ab chuni hui language me answer hoga
//     }
//   } else if (!langLock.has(phoneNumber) && state.stage === 'new' && !isRude(receivedText)) {
//     awaitingLang.set(phoneNumber, { text: receivedText, tries: 0 });
//     console.log('➡️ Branch: language prompt');
//     return R([buildLanguagePrompt(state.name || userName, receivedText, false)]);
//   }

//   // Language (client ki chuni hui language lock rehti hai)
//   const lang = langLock.get(phoneNumber) || detectLanguage(receivedText, state.language);
//   state.language = lang;

//   // Project / BHK / budget detection
//   const detectedProject = detectProjectFromAnyText(receivedText);
//   if (detectedProject) {
//     state.currentProject = detectedProject.name;
//     if (!state.discussedProjects.includes(detectedProject.name)) state.discussedProjects.push(detectedProject.name);
//     updateLead(phoneNumber, {
//       project: detectedProject.name,
//       name: isValidName(state.name) ? state.name : undefined
//     }).catch((err) => console.error('Sheet update error:', err.message));
//   }
//   const bhk = detectBHK(receivedText);
//   if (bhk) state.currentInterest = bhk;
//   const budget = extractBudget(receivedText);
//   if (budget) state.budget = budget;
//   await saveState(state);

//   const currentProjectData = state.currentProject
//     ? Object.values(PROJECT_LOCATIONS).find((p) => p.name === state.currentProject)
//     : null;
//   const prefs = updatePrefs(phoneNumber, receivedText, state.currentProject);

//   // 1. Rude
//   if (isRude(receivedText)) { console.log('➡️ Branch: rude'); return R([buildRudeReply(lang)]); }

//   // 2. Pending offers (visit / senior call / which project)
//   const pending = getPending(phoneNumber);
//   if (pending) {
//     if (pending.type === 'visit_project' && detectedProject) {
//       console.log('➡️ Branch: visit project chosen');
//       return startVisitFlow(phoneNumber, state, lang);
//     }
//     if (pending.type === 'budget') {
//       clearPending(phoneNumber);
//       const isQuestion = /\?/.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
//         isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
//       if (!isQuestion && BUDGET_ANSWER_RE.test(receivedText)) {
//         console.log('➡️ Branch: budget answered');
//         budgetDeclined.delete(phoneNumber);
//         return R([buildBudgetReply(lang)]);
//       }
//       if (!isQuestion && !/\d/.test(receivedText) && wordCount(receivedText) <= 8 && NO_BUDGET_RE.test(receivedText)) {
//         if (!budgetDeclined.get(phoneNumber)) {
//           console.log('➡️ Branch: budget not shared -> range');
//           budgetDeclined.set(phoneNumber, true);
//           setPending(phoneNumber, 'budget');   // ab agar budget bata de to pakad lenge
//           return R([buildNoBudgetReply(state.name || userName, lang)]);
//         }
//         // dobara "nahi pata" -> zor nahi, normal flow
//       }
//     }
//     if (pending.type === 'purpose') {
//       clearPending(phoneNumber);
//       const isQuestion = /\?/.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
//         isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
//       const purpose = isQuestion ? null : detectPurposeAnswer(receivedText);
//       if (purpose && !state.budget) {
//         console.log(`➡️ Branch: purpose answered = ${purpose}`);
//         setPending(phoneNumber, 'budget');   // ab agla jawab budget ka hoga
//         return R([buildPurposeReply(purpose, lang)]);
//       }
//       // purpose jawab nahi tha (koi sawaal/aur baat) -> normal flow
//     }
//     if (pending.type === 'expert_or_visit') {
//       const wantsExpert = /\b(expert|experts|senior|call|baat|connect|phone|talk|speak|bdm|manager)\b/i.test(receivedText);
//       const wantsVisit = /\b(visit|site|dekhne|dekhna|aana|aaunga|aaungi|dikha)\b/i.test(receivedText);
//       if (wantsExpert && !wantsVisit && !state.bdmApproved) {
//         console.log('➡️ Branch: chose expert');
//         return approveBDM(phoneNumber, state, lang, 'BDM approved on');
//       }
//       if (wantsVisit) {
//         console.log('➡️ Branch: chose site visit');
//         return startVisitFlow(phoneNumber, state, lang);
//       }
//       if (isAffirmative(receivedText)) {          // sirf "haan" -> kaun sa, ek baar poochho
//         console.log('➡️ Branch: yes, asking expert or visit');
//         setPending(phoneNumber, 'expert_or_visit');
//         return R([lang === 'english'
//           ? `Sure 😊 Would you prefer to talk to our expert, or schedule a site visit?`
//           : `Zaroor 😊 Aap hamare expert se baat karna chahenge, ya site visit schedule karein?`]);
//       }
//       if (isNegative(receivedText)) {
//         console.log('➡️ Branch: expert/visit declined');
//         clearPending(phoneNumber);
//         return R([buildPoliteNoReply(lang)]);
//       }
//       clearPending(phoneNumber);   // client aage badh gaya -> normal flow
//     }
//     if (pending.type === 'bdm' || pending.type === 'visit') {
//       if (isAffirmative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} accepted`);
//         if (pending.type === 'bdm') return approveBDM(phoneNumber, state, lang, 'BDM approved on');
//         return startVisitFlow(phoneNumber, state, lang);
//       }
//       if (isNegative(receivedText)) {
//         console.log(`➡️ Branch: pending ${pending.type} declined`);
//         clearPending(phoneNumber);
//         return R([buildPoliteNoReply(lang)]);
//       }
//       clearPending(phoneNumber); // client moved on
//     }
//   }

//   // 3. Direct request for senior / call
//   if (isDirectBDMRequest(receivedText) && !state.bdmApproved) {
//     console.log('➡️ Branch: direct BDM');
//     return approveBDM(phoneNumber, state, lang, 'Requested BDM on');
//   }

//   // 3b. Office ka pata (kisi bhi project ki baat ke beech me bhi) -> hamare office ka address + map
//   if (isOfficeRequest(receivedText)) {
//     console.log('➡️ Branch: office location');
//     return R([buildOfficeReply(lang, state.name, isOfficeLocationShare(receivedText))]);
//   }

//   // 4. Active site-visit flow
//   if (state.askingVisitDate) {
//     const day = extractDay(receivedText);
//     if (day) {
//       console.log('➡️ Branch: visit day');
//       state.visitDay = day;
//       const time = extractTime(receivedText);
//       if (time) {
//         state.visitTime = time;
//         return confirmVisit(phoneNumber, state, lang, currentProjectData);
//       }
//       state.askingVisitDate = false;
//       state.askingVisitTime = true;
//       await saveState(state);
//       return R([buildAskTimeReply(day, lang)]);
//     }
//   }
//   if (state.askingVisitTime) {
//     const time = extractTime(receivedText);
//     if (time) {
//       console.log('➡️ Branch: visit time');
//       state.visitTime = time;
//       return confirmVisit(phoneNumber, state, lang, currentProjectData);
//     }
//   }

//   // 4b. Bot ke sawaal par "nahi" -> Gemini ko dobara jawab dohrane nahi dena
//   if (isNegative(receivedText) && !state.askingVisitDate && !state.askingVisitTime) {
//     let lastBot = '';
//     try { lastBot = await getLastBotMessage(phoneNumber); } catch (_) {}
//     if (/\?/.test(String(lastBot || ''))) {
//       console.log('➡️ Branch: no to bot question');
//       return R([buildNoThanksReply(lang)]);
//     }
//   }

//   // 5. New visit request
//   if (isVisitRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
//     console.log('➡️ Branch: visit request');
//     return startVisitFlow(phoneNumber, state, lang);
//   }

//   // 5b. Price objection → caring AI reply (never the canned price card again)
//   if (isPriceObjection(receivedText)) {
//     console.log('➡️ Branch: price objection');
//     updateLead(phoneNumber, {
//       status: '💰 Price Concern',
//       notes: `Price concern on: ${getBookingTimestamp()}`
//     }).catch((err) => console.error('Sheet update error:', err.message));
//     return askGemini(phoneNumber, receivedText, state, lang, { hint: OBJECTION_HINT, prefs });
//   }

//   // 6. Inventory / plot detail / availability / math → Gemini with live sheet
//   if (isInventoryDetailQuery(receivedText) || (isPriceQuery(receivedText) && needsMathOrSpecifics(receivedText))) {
//     console.log('➡️ Branch: inventory → Gemini');
//     return askGemini(phoneNumber, receivedText, state, lang, { prefs });
//   }

//   // 7. Location
//   if (isLocationRequest(receivedText)) {
//     console.log('➡️ Branch: location');
//     if (/\boffice\b/i.test(receivedText)) return R([buildOfficeReply(lang, state.name, true)]);
//     const target = detectedProject || currentProjectData;
//     if (target) return R([buildLocationReply(target, lang, state.name)]);
//     return R([lang === 'english'
//       ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
//       : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`]);
//   }

//   // 8. Price
//   if (isPriceQuery(receivedText)) {
//     console.log('➡️ Branch: price');
//     const target = detectedProject || currentProjectData;
//     const priceKey = `${phoneNumber}|${target ? target.name : ''}`;
//     const lastGiven = priceGivenAt.get(priceKey);
//     if (target && lastGiven && Date.now() - lastGiven < 30 * 60 * 1000) {
//       console.log('➡️ Price already shared → Gemini');
//       return askGemini(phoneNumber, receivedText, state, lang, { hint: PRICE_REPEAT_HINT, prefs });
//     }
//     const budgetKnown = !!state.budget;
//     const reply = buildPriceReply(target, lang, state.name, budgetKnown);
//     if (reply) {
//       if (target) {
//         setPending(phoneNumber, budgetKnown ? 'visit' : 'budget');   // visit puchha to visit, budget puchha to budget
//         priceGivenAt.set(priceKey, Date.now());
//       }
//       return R([reply]);
//     }
//     return askGemini(phoneNumber, receivedText, state, lang, { prefs });
//   }

//   // 9. Brochure / details
//   if (isDetailsRequest(receivedText)) {
//     console.log('➡️ Branch: details');
//     let target = detectedProject || currentProjectData;
//     if (!target) {
//       try { target = detectProjectFromAnyText(await getLastBotMessage(phoneNumber)); } catch (_) {}
//     }
//     if (!target && state.currentInterest) {
//       const pt = ['flat', 'plot', 'duplex', 'villa'].find((t) => String(state.currentInterest).toLowerCase().includes(t));
//       if (pt) target = getPropertyTypeProject(pt);
//     }
//     if (!target) {
//       return R([lang === 'english'
//         ? `Which project's details would you like?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`
//         : `Kaunse project ki details chahiye?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`]);
//     }

//     const media = PROJECT_MEDIA[target.name];
//     state.currentProject = target.name;
//     state.stage = 'interested';
//     await saveState(state);
//     updateLead(phoneNumber, { project: target.name, status: '🟢 Interested' })
//       .catch((err) => console.error('Sheet update error:', err.message));

//     const text = lang === 'english'
//       ? `Sending ${target.name} details right away 📤`
//       : `${target.name} ki details bhej raha hu abhi 📤`;
//     const after = media
//       ? () => sendProjectMedia(phoneNumber, target.name, media, lang).catch((err) => console.error('Media send error:', err.message))
//       : null;
//     setPending(phoneNumber, 'visit');
//     return R([text], after);
//   }

//   // 10. Greeting
//   if (isGreeting(receivedText)) {
//     console.log('➡️ Branch: greeting');
//     if (state.stage === 'new') {
//       state.stage = 'browsing';
//       await saveState(state);
//       return R([buildWelcomeMessage(state.name || userName, lang, receivedText)]);
//     }
//     return R([lang === 'english'
//       ? `${nameStr(state.name)}hello again! 😊 How can I help you today?`
//       : `${nameStr(state.name)}namaste! 😊 Bataiye, main aapki kya madad kar sakta hu?`]);
//   }

//   // 11. Property type browsing (only for short browsing messages, never for detailed questions)
//   const propertyType = detectPropertyType(receivedText);
//   if (propertyType && !detectedProject && wordCount(receivedText) <= 5) {
//     console.log('➡️ Branch: property type');
//     const suggested = getPropertyTypeProject(propertyType);
//     if (suggested) state.currentProject = suggested.name;
//     state.currentInterest = propertyType;
//     await saveState(state);
//     const reply = buildPropertyTypeReply(propertyType, state.name, lang);
//     if (reply) {
//       setPending(phoneNumber, 'purpose');   // bot ne purpose puchha, agla jawab usi ka mana jayega
//       return R([fixSpell(reply)]);
//     }
//   }

//   // 12. Everything else → Gemini
//   console.log('➡️ Branch: Gemini fallback');
//   return askGemini(phoneNumber, receivedText, state, lang, { prefs });
// }

// // ════════════════════════════════════════════════
// // SENDING (never silent, retries once)
// // ════════════════════════════════════════════════
// async function deliverReplies(phoneNumber, replies, io) {
//   for (const rawReply of replies) {
//     const isButtons = !!rawReply && typeof rawReply === 'object' && Array.isArray(rawReply.buttons);
//     const replyText = isButtons ? useClientWord(rawReply.text) : useClientWord(capFirst(rawReply));
//     if (!replyText || !String(replyText).trim()) { console.log('⚠️ Empty reply skipped'); continue; }

//     await wait(Math.min(humanDelayMs(replyText) || 1200, 3500));

//     let sent;
//     if (isButtons) {
//       sent = await sendButtonMessage(phoneNumber, replyText, rawReply.buttons);
//       if (!sent) { // buttons na ja paayein to 1/2 wala text bhej do
//         console.log('⚠️ Buttons failed, sending text fallback');
//         sent = await sendReply(phoneNumber, useClientWord(rawReply.fallbackText || rawReply.text));
//       }
//     } else {
//       sent = await sendReply(phoneNumber, replyText);
//       if (!sent) {
//         console.log('⚠️ sendReply failed, retrying once...');
//         await wait(1000);
//         sent = await sendReply(phoneNumber, replyText);
//       }
//     }

//     if (sent) {
//       trackBotReply(phoneNumber, replyText).catch(() => {});
//       saveMessage({ phoneNumber, direction: 'outbound', content: replyText, timestamp: new Date(), io })
//         .catch((err) => console.error('Save error:', err.message));
//     } else {
//       console.error('❌ Reply could not be sent to', phoneNumber);
//     }
//   }
// }

// // ════════════════════════════════════════════════
// // TEST RESET  (sirf testing ke liye)
// // LIVE HONE PAR: TEST_RESET_ENABLED = false kar do, ya ye poora section aur handleIncoming ka "TEST RESET" block delete kar do.
// // Test number se "restart" bhejne par us number ki saari purani chat bot bhool jata hai aur naya shuru hota hai.
// // ════════════════════════════════════════════════
// const TEST_RESET_ENABLED = true;
// const TEST_RESET_NUMBERS = ['7803049124'];
// const TEST_RESET_WORDS = /^\s*(restart|reset)\s*[.!]*\s*$/i;

// function isTestReset(phone, text) {
//   if (!TEST_RESET_ENABLED) return false;
//   if (!TEST_RESET_WORDS.test(String(text || ''))) return false;
//   const digits = String(phone || '').replace(/\D/g, '');
//   return TEST_RESET_NUMBERS.some((n) => digits.endsWith(String(n).replace(/\D/g, '').slice(-10)));
// }

// async function runTestReset(phoneNumber, io) {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.findOneAndDelete({ phoneNumber });   // naam, project, budget, language, stage
//     await Message.deleteMany({ phoneNumber });           // purane messages (Gemini ki history + dashboard)
//     await Conversation.deleteOne({ phoneNumber });
//   } catch (e) {
//     console.error('Test reset DB error:', e.message);
//   }
//   clearPending(phoneNumber);
//   awaitingLang.delete(phoneNumber);
//   langLock.delete(phoneNumber);
//   nameCounter.delete(phoneNumber);
//   prefsMemory.delete(phoneNumber);
//   gemQuestionCount.delete(phoneNumber);
//   budgetDeclined.delete(phoneNumber);
//   for (const k of [...priceGivenAt.keys()]) if (k.startsWith(`${phoneNumber}|`)) priceGivenAt.delete(k);
//   if (io) { try { io.emit('conversation_updated', { phoneNumber, deleted: true }); } catch (_) {} }
//   console.log(`🔄 TEST RESET done for ${phoneNumber}`);
//   await sendReply(phoneNumber, `✅ Chat reset ho gayi. Ab "Hii" bhejiye, bot naye sire se shuru karega.`);
// }

// // ════════════════════════════════════════════════
// // PER-USER QUEUE + DEDUPE
// // ════════════════════════════════════════════════
// const queues = new Map();
// function enqueue(key, task) {
//   const prev = queues.get(key) || Promise.resolve();
//   const next = prev.catch(() => {}).then(task);
//   queues.set(key, next);
//   next.finally(() => { if (queues.get(key) === next) queues.delete(key); }).catch(() => {});
//   return next;
// }

// const seenMessageIds = new Map();
// function alreadySeen(id) {
//   if (!id) return false;
//   const now = Date.now();
//   for (const [k, ts] of seenMessageIds) if (now - ts > 10 * 60 * 1000) seenMessageIds.delete(k);
//   if (seenMessageIds.has(id)) return true;
//   seenMessageIds.set(id, now);
//   return false;
// }

// // SHARED DATABASE LOCK: ek WhatsApp message ko sirf EK server process karega (do server chal rahe hon tab bhi).
// // Pehla server message ka id database me likh leta hai; doosre ko "duplicate" milta hai aur wo chup rehta hai.
// function getClaimModel() {
//   return mongoose.models.ProcessedWaMessage || mongoose.model('ProcessedWaMessage', new mongoose.Schema({
//     waMessageId: { type: String, required: true, unique: true, index: true },
//     createdAt: { type: Date, default: Date.now, expires: 86400 } // 1 din baad apne aap hat jata hai
//   }));
// }

// async function claimMessage(id) {
//   if (!id) return true;
//   try {
//     await Promise.race([
//       getClaimModel().create({ waMessageId: id }),
//       new Promise((_, rej) => setTimeout(() => rej(new Error('claim timeout')), 3000))
//     ]);
//     return true;
//   } catch (e) {
//     if (e && e.code === 11000) return false;            // pehle hi kisi ne le liya
//     console.error('Claim check skipped:', e.message);   // DB problem: message ko rokna nahi
//     return true;
//   }
// }

// // Ek hi client ka WAHI sawaal dobara aaye (jaise server band tha, message atak gaya, phir client ne dobara bheja)
// // -> jis ko pehle jawab mil chuka, dobara jawab nahi jayega.
// //    Lamba sawaal (12+ akshar): 2 minute ke andar same text ignore.
// //    Chhota jawab ("nhi", "ok", "haan"): sirf 10 second ke andar, kyunki wo alag alag sawaalon ke jawab me asli bhi ho sakte hain.
// const recentInbound = new Map();   // phone -> { text, at }
// function isDuplicateInbound(phone, text) {
//   const now = Date.now();
//   const t = norm(text);
//   const prev = recentInbound.get(phone);
//   const windowMs = t.length >= 12 ? 120000 : 10000;
//   if (prev && prev.text === t && now - prev.at < windowMs) return true;   // 'at' ko badalte nahi, window pehle jawab se gini jaati hai
//   recentInbound.set(phone, { text: t, at: now });
//   return false;
// }

// async function handleIncoming(message, value, io) {
//   if (!(await claimMessage(message.id))) {
//     console.log(`⏭️ Message ${message.id} pehle hi kisi aur server/process ne le liya, skip`);
//     return;
//   }
//   const phoneNumber = message.from;
//   const userName = value.contacts?.[0]?.profile?.name || 'Friend';
//   const messageId = message.id;
//   const msgTimestamp = new Date(parseInt(message.timestamp, 10) * 1000 || Date.now());

//   let receivedText = '';
//   if (message.type === 'text') receivedText = message.text?.body?.trim() || '';
//   else if (message.type === 'button') receivedText = message.button?.text?.trim() || '';
//   else if (message.type === 'interactive') {
//     receivedText = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
//   }

//   // Client ne koi asli message nahi bheja (chat khol ke chhod diya, request_welcome, system, reaction...) -> bot kuch nahi bolega
//   const REPLY_MEDIA_TYPES = ['image', 'audio', 'voice', 'video', 'document', 'sticker', 'location', 'contacts'];
//   if (!receivedText && !REPLY_MEDIA_TYPES.includes(message.type)) {
//     console.log(`⏭️ Ignored event (no client message): type=${message.type} from ${phoneNumber}`);
//     return;
//   }

//   console.log(`📩 Incoming event id=${messageId} type=${message.type} from=${phoneNumber} text="${String(receivedText).slice(0, 60)}"`);
//   if (receivedText && isDuplicateInbound(phoneNumber, receivedText)) {
//     console.log(`⏭️ Duplicate message ignored (same text within 10s) id=${messageId}`);
//     return;
//   }

//   markAsReadWithTyping(messageId).catch(() => {});

//   // TEST RESET (sirf test number, live hone par hata dena)
//   if (isTestReset(phoneNumber, receivedText)) {
//     await runTestReset(phoneNumber, io);
//     return;
//   }

//   // Non-text (image, audio, sticker...) → polite reply instead of silence
//   if (!receivedText) {
//     if (!phoneNumber) return;
//     const state = await getUserState(phoneNumber).catch(() => null);
//     const lang = state?.language || 'hinglish';
//     await deliverReplies(phoneNumber, [buildNonTextReply(lang)], io);
//     return;
//   }

//   await Promise.all([
//     saveMessage({
//       phoneNumber, contactName: userName, direction: 'inbound',
//       content: receivedText, waMessageId: messageId, timestamp: msgTimestamp, io
//     }),
//     createNewLead(phoneNumber, userName, receivedText).catch(() => {})
//   ]);
//   autoUpdateStatus(phoneNumber).catch(() => {});

//   let result;
//   try {
//     result = await processMessage(phoneNumber, userName, receivedText, io);
//   } catch (err) {
//     console.error('❌ processMessage crashed:', err);
//     result = R([humanFallback('hinglish')]);
//     setPending(phoneNumber, 'bdm');
//   }

//   await deliverReplies(phoneNumber, result.replies, io);
//   if (typeof result.after === 'function') {
//     try { await result.after(); } catch (e) { console.error('After-send error:', e.message); }
//   }
//   console.log('========== DONE ==========\n');
// }

// // ════════════════════════════════════════════════
// // WEBHOOK
// // ════════════════════════════════════════════════
// exports.handleWebhook = async (req, res) => {
//   if (req.method === 'GET') {
//     const mode = req.query['hub.mode'];
//     const token = req.query['hub.verify_token'];
//     const challenge = req.query['hub.challenge'];
//     if (mode === 'subscribe' && token === VERIFY_TOKEN) return res.status(200).send(challenge);
//     return res.status(403).send('Forbidden');
//   }

//   res.status(200).send('OK');

//   try {
//     const body = req.body;
//     const io = req.app.get('io');
//     if (body?.object !== 'whatsapp_business_account') return;

//     for (const entry of body.entry || []) {
//       for (const change of entry.changes || []) {
//         const value = change.value;
//         if (!value?.messages?.length) continue; // status updates etc.

//         for (const message of value.messages) {
//           if (!message?.from || alreadySeen(message.id)) continue;
//           enqueue(message.from, () => handleIncoming(message, value, io))
//             .catch((err) => console.error('❌ Handler Error:', err.message));
//         }
//       }
//     }
//   } catch (err) {
//     console.error('❌ Webhook Error:', err.message);
//   }
// };

// exports.clearChat = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.findOneAndDelete({ phoneNumber: req.params.phone });
//     clearPending(req.params.phone);
//     awaitingLang.delete(req.params.phone);
//     langLock.delete(req.params.phone);
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// exports.clearAllChats = async (req, res) => {
//   try {
//     const UserState = require('../models/UserState');
//     await UserState.deleteMany({});
//     pendingOffers.clear();
//     awaitingLang.clear();
//     langLock.clear();
//     res.json({ success: true });
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };

// (async () => {
//   try { await testConnection(); } catch (e) { console.error('Sheets test failed:', e.message); }
//   try { await testInventoryConnection(); } catch (e) { console.error('Inventory test failed:', e.message); }
// })();

// setInterval(async () => {
//   try { await markColdLeads(); } catch (e) { console.error('markColdLeads error:', e.message); }
// }, 60 * 60 * 1000);






// const PROJECT_PRICING = {} find project pricing and update price 
// const PROJECT_LOCATIONS = { find project location and update Location 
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
const BASE_URL = process.env.RENDER_URL || process.env.SERVER_URL || 'http://localhost:5001';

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
    type: 'Flats (3-4 BHK)',
    keywords: ['ultimate heights', 'ultimate hights', 'ultimate hieghts', 'ultimate height', 'ultimate hight', 'ultimate heigh', 'heights', 'height', 'hights', 'hight', 'bawadia', 'bawadiya']
  },
  'signature heritage': {
    name: 'Signature Heritage',
    area: 'Mahawadia, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/VGiiHpGyLvZgMae66',
    type: 'Duplex (3 BHK)',
    keywords: ['signature heritage', 'heritage', 'heritege', 'herritage', 'mahawadia', 'mahawadiya']
  },
  'signature paradise': {
    name: 'Signature Paradise',
    area: 'Satgarhi, Kolar Road, Bhopal',
    link: 'https://maps.app.goo.gl/zhNs8LUJ8VNPDxgK8',
    type: 'Plots',
    keywords: ['signature paradise', 'paradise', 'pardise', 'paradice', 'pardice', 'paradis', 'pardeise', 'peradise', 'satgarhi', 'satgadhi', 'satgarh']
  },
  'ultimate english villas': {
    name: 'Ultimate English Villas',
    area: 'Borda, Bhopal',
    link: 'https://maps.app.goo.gl/8zFQoDz1Jeaf2yX47',
    type: '2 BHK EWS Flats',
    keywords: ['ultimate english', 'english villas', 'english villa', 'villas', 'villa', 'borda']
  },
  'my city': {
    name: 'My City',
    area: 'Kalapani, Bhopal',
    link: null,
    type: 'Plots',
    keywords: ['my city', 'mycity', 'kalapani', 'kala pani']
  }
};

const OFFICE_INFO = {
  name: 'Signature Group Head Office',
  address: 'P-19 Kolar Castle, Chuna Bhatti Square, Kolar Road, Bhopal',
  link: 'https://maps.app.goo.gl/R7xF2wHQruVu71CU7'
};

const PROJECT_PRICING = {
  'Ultimate Heights': '4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.25 Cr',
  'Ultimate English Villas': '2 BHK Flat: ₹25 Lakhs | ₹5,000/sqft',
  'Signature Paradise': '₹4,200/sqft (plots)',
  'Signature Heritage': '₹8,500/sqft (duplex) | Starting from ₹85 lakh',
  'My City': '₹2,000/sqft (plots)'
};

// Hamare paas kitne budget ki property hai (client budget na bataye tab yahi bola jata hai). Prices badle to yahin badalna.
const PROPERTY_RANGE = { hinglish: '25 lakh se 2 Cr', english: '₹25 lakh to ₹2 Cr' };

const PROJECT_MEDIA = {
  'Ultimate Heights': {
    brochure: { url: `${BASE_URL}/brochures/ultimate-heights-brochure.pdf`, filename: 'Ultimate Heights Brochure.pdf' },
    floorPlan: { url: `${BASE_URL}/brochures/ultimate-heights-floorplan.pdf`, filename: 'Penthouse Floor Plan.pdf' }
  },
  'Signature Paradise': {
    brochure: { url: `${BASE_URL}/brochures/signature-paradise-brochure.pdf`, filename: 'Signature Paradise Brochure.pdf' }
  },
  'My City': {
    brochure: { url: `${BASE_URL}/brochures/my-city-brochure.pdf`, filename: 'My City Brochure.pdf' }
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

function detectLanguage(text, previous) {
  if (/[\u0900-\u097F]/.test(text)) return 'hinglish';
  if (HINGLISH_MARKERS.test(text)) return 'hinglish';
  if (wordCount(text) >= 3 && /^[\x00-\x7F]+$/.test(text)) return 'english';
  return previous || 'hinglish';
}

const RUDE_RE = /\b(madarchod|behenchod|bhosdi\w*|chutiya\w*|gandu|randi|fuck\w*|bastard|harami\w*|kutta|kamina|bsdk|mc|bc)\b/i;
const isRude = (t) => RUDE_RE.test(t);

const AFFIRM_RE = /^(haan+|han+|ha|haa|yes|yep|yeah|yup|sure|ok|okay|ji|ji haan|ji ha|bilkul|sahi|theek hai|thik hai|kar do|kijiye|kardo|zaroor|please|done|chalega|theek hai kar do|(?:haan?\s*)?(?:kar|kr|karwa|karva|krwa|krva|kra|karwao|karao)\s*(?:do|dijiye|dijiyega|dena|den|dijie))[\s.!]*$/i;
const NEGATIVE_RE = /^(nahi|nhi|no|nope|na|abhi nahi|abhi nhi|baad me|later|not now|rehne do)[\s.!]*$/i;
const isAffirmative = (t) => AFFIRM_RE.test(norm(t));
const isNegative = (t) => NEGATIVE_RE.test(norm(t));

const isGreeting = (t) =>
  wordCount(t) <= 5 &&
  /^(hi+|hello+|hey+|hie|hlo|helo|namaste|namaskar|good\s*(morning|afternoon|evening)|ram ram|jai shree krishna|salam|assalam)\b/i.test(norm(t));

const isDirectBDMRequest = (t) =>
  /\b(bdm|sales team|senior se|manager se|owner se|call me|callback|call back|call karo|call kar do|call kijiye|phone karo|talk to (someone|senior|manager)|speak to (someone|senior|manager)|baat karni|baat karna|baat karwa|baat kara)\b/i.test(t);

const isLocationRequest = (t) =>
  /\b(location|address|map|kahan|kahaan|kidhar|where|direction|directions|locate|located)\b/i.test(t) ||
  /\bpata\b(?!\s*(nhi|nahi))/i.test(t);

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

const isPriceQuery = (t) => /\b(price|pricing|rate|rates|cost|kimat|keemat|qeemat|daam|dam)\b/i.test(t);

const isDetailsRequest = (t) =>
  /\b(brochure|pdf|details?|jaankari|information|info|floor\s*plan|catalog|catalogue)\b/i.test(t);

const isVisitRequest = (t) =>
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

const OBJECTION_HINT = `The client feels the price is high. Reply like a caring, experienced consultant: (1) acknowledge their concern warmly in ONE short line, do not argue and do NOT repeat the price list; (2) say the rate is negotiable and the best possible deal is finalised on site visit or with our senior; do NOT promise any specific discount or number; (3) if suitable, mention ONE helpful option from the data (a smaller size / lower-rate plot) or a lower-rate project (My City plots ₹2,000/sqft, Ultimate English Villas 2 BHK ₹25 Lakhs); (4) end with ONE question only: if their budget is unknown ask their comfortable budget; if known, offer that our senior can call them to discuss the best deal and add [[OFFER_CALL]] at the very end.`;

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
  const m = (text || '').match(/\b([1-5])\s*bhk\b/i);
  return m ? `${m[1]} BHK` : null;
}

function extractBudget(text) {
  const m = (text || '').match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs)\b/i);
  return m ? `${m[1]} ${m[2]}` : null;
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

function extractTime(text) {
  const t = norm(text);
  let m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  if (m) return `${m[1]}:${m[2] || '00'} ${m[3].toUpperCase()}`;
  m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(baje|bje|o'?clock)\b/);
  if (m) {
    let h = parseInt(m[1], 10);
    if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
    if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
    if (h === 12) return `12:${m[2] || '00'} PM`;
    return `${h}:${m[2] || '00'}`;
  }
  m = t.match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (m) {
    const h = parseInt(m[1], 10);
    if (h >= 1 && h <= 7) return `${h}:${m[2] || '00'} PM`;
    if (h >= 8 && h <= 11) return `${h}:${m[2] || '00'} AM`;
    if (h === 12) return '12:00 PM';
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
const pricingSummary = Object.entries(PROJECT_PRICING).map(([k, v]) => `- ${k}: ${v}`).join('\n');

const SYSTEM_PROMPT = `You are a senior WhatsApp property consultant at Signature Group, Bhopal. You talk exactly like a warm, polite, experienced human — never like a bot.

OUR PROJECTS:
${projectSummary}

STARTING PRICES (all negotiable on site visit):
${pricingSummary}

STYLE:
- Write ONLY in Roman letters (Hinglish or English), matching the client's language. NEVER use Devanagari.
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
- Do NOT add the marker for general or curiosity questions (a distance, a landmark, a greeting, "kya hai", simple facts), or when you are saying you will confirm with the senior team.

HOW TO ANSWER:
- NEVER confirm or book a site visit / meeting yourself, never ask the client for his name or phone number (we already have them), and never say a visit is confirmed. Site visit booking is handled by the system, not by you.
- NEVER ask the client about: (1) whether the property is for investment or own use, (2) loan / funding / how they will pay / payment plan preference, (3) facing preference. Do not ask these even as a follow-up. Answer them only if the client asks about them himself.
- Use the LIVE DATA given in each message for EVERYTHING factual: plot numbers, sizes, rates, facing, corner, availability, counts, amenities, nearby places and distances, location, links, pricing components.
- NEVER add any amenity, distance, rate, size or fact that is not written in the LIVE DATA. If the client asks for amenities, list exactly the items under [Amenity] from the data (short, friendly, grouped in one or two lines or a short "•" list). Do not add generic amenities like gated colony, park or security unless they appear in the data.
- Landmark distances: read the item name and its "Distance (km)" value and answer like "Aura Mall — 1.8 km".
- AVAILABILITY IS SECRET: NEVER tell the client how many units/plots/flats are available, sold, booked, on hold or remaining, and NEVER say a project or size is "not available", "sold out" or "on hold". Do not mention these words at all. Only share information (size, rate, facing, project details). If the client asks "available hai?" or "kitne bache hain?", say warmly that our experts will show the best matching options in a meeting or on a site visit, and ask which size or budget they are looking at.
- NEVER repeat or re-word your previous reply. If the client says "nahi", "acha", "thik hai" or sends a short reply, do not say the same thing again: acknowledge in a few words and ask ONE new useful question (what they want to know, their budget or property type).
- If the data has no matching information, treat it as unknown and follow the UNKNOWN rule below.
- SIZE QUESTIONS: if the client asks about size / sizes / area of a project (without naming one specific size), do NOT list every size. Always give the range in one short line: the smallest (starting) size up to the biggest size of that project, taken from the LIVE DATA / project data, like "Sabse chhota size 800 sqft se shuru hota hai aur sabse bada 2000 sqft tak jata hai." If only one of the two is known from the data, say only that one and never guess the other. Never mention how many plots or units of each size exist.
- If the client asks for a specific corner / facing / a specific size: share up to 3 matching plots with size, facing and rate (as present in data), without any status words. If nothing matches, say our experts will show the best matching options and ask the size or budget they prefer.
- Total cost: size × rate = exact amount. Show it briefly (e.g. 1200 sqft × ₹4,200 = ₹50,40,000 (₹50.4 Lakh)).
- If the client did not name a project, use the current project from CHAT CONTEXT. If there is none and the question depends on it, politely ask which project (one short question).
- Prices are negotiable. Whenever you state ANY price or rate of any project, say right after it "jo ki negotiable hai" (English: "which is negotiable"). Never promise a specific discount or number.

WHEN YOU DO NOT KNOW SOMETHING (not in data, legal/registry/loan/possession dates, special offers, etc.):
- NEVER say "data not found", "sheet", "database", "AI" or "I cannot".
- Respond like a humble human: appreciate the question, say you want to give the exact correct information, so you will confirm with the senior team, and offer that the senior can call them. Example tone: "Bahut accha sawaal hai ji. Main galat info nahi dena chahta, isliye senior se confirm karwa leta hu. Kya wo aapko call kar dein?"
- Then add the exact marker [[UNSURE]] at the very end of your reply.

PRICE CONCERNS ("price jada hai", "mehenga hai", "discount"):
- Be empathetic first, never defensive, and never repeat the price list again. Say the rate is negotiable and the best deal is finalised on site visit / with our senior. Never promise a specific discount.
- Offer one useful alternative from the data if possible (smaller size, lower-rate plot, another project), ask only ONE question.
- If you offer that the senior can call the client, add the marker [[OFFER_CALL]] at the very end.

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

function humanFallback(lang) {
  return lang === 'english'
    ? `Thank you for asking! I want to give you the exact, correct information, so let me confirm this with our senior team. Would you like them to call you?`
    : `Aapka sawaal bilkul sahi hai ji. Main galat jaankari nahi dena chahta, isliye ise apne senior se confirm karwa leta hu. Kya wo aapko call kar dein?`;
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
      .filter((l) => !/\b(sold|on\s*hold|booked|blocked)\b|exact\s*unit\s*counts?/i.test(l) && !/^\W*(available|sold|hold|booked)\b[^\n]*\d/i.test(l))
      .join('\n');
    if (sheetData.length > MAX_CONTEXT_CHARS) sheetData = sheetData.slice(0, MAX_CONTEXT_CHARS);
  } catch (e) {
    console.log('⚠️ Sheet context warning:', e.message);
  }

  const context = `LIVE DATA (inventory, rates, sizes, facing, availability):
${sheetData || '(live data temporarily unavailable)'}

CHAT CONTEXT:
- Client name: ${firstName || 'unknown'} (write it as "${firstName ? firstName + ' Ji' : 'aap'}", once per reply)
- Current project: ${state.currentProject || 'not decided yet'}
- Projects discussed: ${(state.discussedProjects || []).join(', ') || 'none'}
- Interest: ${state.currentInterest || 'unknown'} | Budget: ${state.budget || 'unknown'}
- Reply language: ${lang === 'english' ? 'English' : 'Hinglish (Roman letters only)'}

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
async function saveMessage({ phoneNumber, contactName, direction, content, waMessageId = '', timestamp = new Date(), io = null }) {
  try {
    const update = {
      phoneNumber,
      lastMessage: content,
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
      type: 'text',
      content,
      text: content,
      body: content,
      message: content,
      waMessageId,
      status: direction === 'outbound' ? 'sent' : 'received',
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
// LANGUAGE CHOICE (pehla message hamesha English me, phir client language chunta hai)
// ════════════════════════════════════════════════
const awaitingLang = new Map();  // phone -> { text: client ka pehla message, tries }
const langLock = new Map();      // phone -> 'english' | 'hinglish' (client ki chuni hui language)

function detectLangChoice(text) {
  const t = norm(text).replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ').trim();
  if (!t || wordCount(t) > 3) return null;
  if (/[\u0900-\u097F]/.test(t)) return 'hinglish';
  if (/\b(2|two|hindi|hinglish|hnd)\b/.test(t)) return 'hinglish';
  if (/\b(1|one|english|eng|angrezi)\b/.test(t)) return 'english';
  return null;
}

const LANGUAGE_BUTTONS = [
  { id: 'lang_english', title: 'English' },
  { id: 'lang_hindi', title: 'Hindi' }
];



// Pehla message: greeting + welcome + language buttons (ek hi message me)
function buildLanguagePrompt(name, greetingText, again) {
  const fn = isValidName(name) ? getFirstName(name) : '';
  if (again) {
    return {
      text: `Please choose your language 👇`,
      fallbackText: `Please choose your language:\n1️⃣ English\n2️⃣ Hindi\n\nReply with 1 or 2.`,
      buttons: LANGUAGE_BUTTONS
    };
  }
  const g = isGreeting(greetingText) ? mirrorGreeting(greetingText) : 'Hello';
  const head = `${g}${fn ? ` ${fn} Ji` : ''}, welcome to *Signature Group*. Thank you for messaging us!`;
  return {
    text: `${head}\n\nPlease choose your language 👇`,
    fallbackText: `${head}\n\nWhich language would you like to chat in?\n1️⃣ English\n2️⃣ Hindi\n\nPlease reply with 1 or 2.`,
    buttons: LANGUAGE_BUTTONS
  };
}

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

// Language chunne ke baad (client ne sirf hi/hello se shuru kiya tha)
const buildAfterLanguageReply = (lang) => lang === 'english'
  ? `Please tell me, how can I help you regarding property?`
  : `Batayein, property ke regarding main aapki kya help kar sakta hoon?`;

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
    return `${g}${fn ? ` ${fn} Ji` : ''}! 🙏 Welcome to *Signature Group*.
Thank you for connecting with us.
Please tell me, how can I help you regarding property?`;
  } 
  return `${g}${fn ? ` ${fn} Ji` : ''}! 🙏 *Signature Group* mein aapka welcome hai.
Connect karne ke liye thank you.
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
      english: `${n}for plots we have these projects:\n🌳 *Signature Paradise*, Plots\n🌳 *My City*, Plots\n\nWhat budget would you be comfortable with?`,
      hinglish: `${n}plot ke liye humare paas ye projects hain:\n🌳 *Signature Paradise*, Plots\n🌳 *My City*, Plots\n\nAapka comfortable budget kitna rahega?`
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
  const price = PROJECT_PRICING[project.name];
  if (!price) return null;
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

const buildAskTimeReply = (day, lang) => {
  const label = getSmartDate(day) || day;
  return lang === 'english'
    ? `${label} works! What time would you prefer? (9:30 AM to 6:30 PM)`
    : `${label} theek hai! Aap kis time aana chahenge? (subah 9:30 se shaam 6:30 ke beech)`;
};

const buildAskProjectForVisit = (lang) => lang === 'english'
  ? `Happy to arrange that! Which project would you like to visit — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas or My City?`
  : `Zaroor ji! Kaunse project ki site visit karni hai — Ultimate Heights, Signature Heritage, Signature Paradise, English Villas ya My City?`;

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
    ? `\n\nPlease call us before you head out. See you there! 😊`
    : `\n\nAane se pehle ek baar call kar lijiyega. Milte hain! 😊`;
  return [fixSpell(intro), fixSpell(details + closing)];
}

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
const budgetAcked = new Map();   // phone -> true (budget ka shukriya ek hi baar)

// Budget nahi bataya ("pata nahi", "baad me bataunga") -> hamari range bata ke ek baar phir halke se puchho
const buildNoBudgetReply = (name, lang) => {
  const fn = isValidName(name) ? `${getFirstName(name)} Ji, ` : '';
  return lang === 'english'
    ? `${fn}we have properties from ${PROPERTY_RANGE.english}. If you share your budget, I will be able to suggest the best options 😊`
    : `${fn}humare paas ${PROPERTY_RANGE.hinglish} tak ki property hai. Aap budget bata denge to main aapko best options bata paunga 😊`;
};

// Budget ka jawab (number + lakh/cr) ya "nahi pata / baad me" pehchanne ke liye
const BUDGET_ANSWER_RE = /\d+(?:\.\d+)?\s*(?:-|se|to)?\s*(?:\d+(?:\.\d+)?)?\s*(?:lakh|lakhs|lac|lacs|cr|crore|crores)\b/i;
const NO_BUDGET_RE = /\b(nahi|nhi|no|nope|na|pata\s*nahi|pta\s*nhi|nahi\s*pata|baad\s*(?:me|mein)|bad\s*me|later|not\s*sure|don'?t\s*know|dont\s*know|abhi\s*nahi|abhi\s*nhi|decide\s*nahi|soch\s*ke|sochna)\b/i;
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

const buildPurposeReply = (purpose, lang) => {
  if (lang === 'english') {
    return purpose === 'invest'
      ? `Great! For an investment, location, growth and the right price matter the most, and our projects are chosen with exactly that in mind 📈\nWhat budget would you be comfortable with?`
      : `Great! For your own home, a peaceful environment, safety and nearby facilities matter the most, and our projects are designed with exactly that in mind 🏡\nWhat budget would you be comfortable with?`;
  }
  return purpose === 'invest'
    ? `Bahut badhiya! Investment me location, growth aur sahi price sabse zyada matter karte hain, aur humare projects isi nazariye se chune gaye hain 📈\nAapka comfortable budget kitna rahega?`
    : `Bahut badhiya! Khud ke ghar ke liye peaceful environment, safety aur aas-paas ki facilities sabse zyada matter karti hain, aur humare projects isi hisaab se design kiye gaye hain 🏡\nAapka comfortable budget kitna rahega?`;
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

  return R([buildBDMApprovedReply(lang, state.name)]);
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

  return R(buildVisitConfirmation(currentProjectData, state.visitDay, state.visitTime, lang));
}

// ════════════════════════════════════════════════
// MAIN LOGIC
// ════════════════════════════════════════════════
async function askGemini(phoneNumber, text, state, lang, opts = {}) {
  const since = gemQuestionCount.has(phoneNumber) ? gemQuestionCount.get(phoneNumber) + 1 : VISIT_COOLDOWN;
  gemQuestionCount.set(phoneNumber, since);
  const visitAllowed = since >= VISIT_COOLDOWN && state.stage !== 'visit_scheduled';
  const g = await generateGeminiReply(phoneNumber, text, state, lang, { ...opts, visitAllowed });
  if (g.closed) gemQuestionCount.set(phoneNumber, 0);   // dobara tabhi jab cooldown pura ho
  if (g.unsure) {
    setPending(phoneNumber, 'bdm');
    updateLead(phoneNumber, {
      status: '🟡 Needs Follow-up',
      notes: `Unanswered question (${getBookingTimestamp()}): ${text.slice(0, 200)}`
    }).catch((err) => console.error('Sheet update error:', err.message));
  }
  if (g.offerCall) setPending(phoneNumber, 'bdm');
  else if (g.closed && !g.unsure && state.stage !== 'visit_scheduled') setPending(phoneNumber, 'expert_or_visit');   // client ka jawab: expert ya site visit
  return R([g.text]);
}

async function processMessage(phoneNumber, userName, receivedText, io) {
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

  // LANGUAGE GATE: pehla message -> English me language poochho; jab tak client chun na le, aage nahi badhna
  if (awaitingLang.has(phoneNumber)) {
    const waiting = awaitingLang.get(phoneNumber);
    let choice = detectLangChoice(receivedText);
    if (!choice) {
      if (waiting.tries < 1) {
        waiting.tries += 1;
        console.log('➡️ Branch: language re-ask');
        return R([buildLanguagePrompt(state.name || userName, receivedText, true)]);
      }
      choice = detectLanguage(receivedText, 'hinglish'); // do baar ke baad khud detect karo, client ko mat roko
      awaitingLang.delete(phoneNumber);
      langLock.set(phoneNumber, choice);
      state.language = choice;
      state.stage = 'browsing';
      await saveState(state);
    } else {
      awaitingLang.delete(phoneNumber);
      langLock.set(phoneNumber, choice);
      state.language = choice;
      state.stage = 'browsing';
      await saveState(state);
      console.log(`➡️ Branch: language chosen = ${choice}`);
      const first = waiting.text;
      if (!first || isGreeting(first)) return R([buildAfterLanguageReply(choice)]);
      receivedText = first; // client ka pehla asli sawaal ab chuni hui language me answer hoga
    }
  } else if (!langLock.has(phoneNumber) && state.stage === 'new' && !isRude(receivedText)) {
    awaitingLang.set(phoneNumber, { text: receivedText, tries: 0 });
    console.log('➡️ Branch: language prompt');
    return R([buildLanguagePrompt(state.name || userName, receivedText, false)]);
  }

  // Language (client ki chuni hui language lock rehti hai)
  const lang = langLock.get(phoneNumber) || detectLanguage(receivedText, state.language);
  state.language = lang;

  // Project / BHK / budget detection
  const detectedProject = detectProjectFromAnyText(receivedText);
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
  await saveState(state);

  const currentProjectData = state.currentProject
    ? Object.values(PROJECT_LOCATIONS).find((p) => p.name === state.currentProject)
    : null;
  const prefs = updatePrefs(phoneNumber, receivedText, state.currentProject);

  // 1. Rude
  if (isRude(receivedText)) { console.log('➡️ Branch: rude'); return R([buildRudeReply(lang)]); }

  // 2. Pending offers (visit / senior call / which project)
  const pending = getPending(phoneNumber);
  if (pending) {
    if (pending.type === 'location_project') {   // bot ne puchha tha "kaunse project ka location" -> client ne project bataya
      clearPending(phoneNumber);
      if (detectedProject) {
        console.log('➡️ Branch: location (project chosen)');
        return R([buildLocationReply(detectedProject, lang, state.name)]);
      }
    }
    if (pending.type === 'visit_project' && detectedProject) {
      console.log('➡️ Branch: visit project chosen');
      return startVisitFlow(phoneNumber, state, lang);
    }
    if (pending.type === 'budget') {
      clearPending(phoneNumber);
      const isQuestion = /\?/.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
        isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
      if (!isQuestion && BUDGET_ANSWER_RE.test(receivedText)) {
        console.log('➡️ Branch: budget answered');
        budgetDeclined.delete(phoneNumber);
        budgetAcked.set(phoneNumber, true);
        return R([buildBudgetReply(lang, state.currentProject)]);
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
      const isQuestion = /\?/.test(receivedText) || isPriceQuery(receivedText) || isLocationRequest(receivedText) ||
        isDetailsRequest(receivedText) || isOfficeRequest(receivedText) || isInventoryDetailQuery(receivedText);
      const purpose = isQuestion ? null : detectPurposeAnswer(receivedText);
      if (purpose && !state.budget) {
        console.log(`➡️ Branch: purpose answered = ${purpose}`);
        setPending(phoneNumber, 'budget');   // ab agla jawab budget ka hoga
        return R([buildPurposeReply(purpose, lang)]);
      }
      // purpose jawab nahi tha (koi sawaal/aur baat) -> normal flow
    }
    if (pending.type === 'expert_or_visit') {
      const wantsExpert = /\b(expert|experts|senior|call|baat|connect|phone|talk|speak|bdm|manager)\b/i.test(receivedText);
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
    !/\?/.test(receivedText) && !isPriceQuery(receivedText) && !isLocationRequest(receivedText) &&
    !isDetailsRequest(receivedText) && !isOfficeRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
    console.log('➡️ Branch: budget answered (no pending)');
    budgetAcked.set(phoneNumber, true);
    budgetDeclined.delete(phoneNumber);
    return R([buildBudgetReply(lang, state.currentProject)]);
  }

  // 3. Direct request for senior / call
  if (isDirectBDMRequest(receivedText) && !state.bdmApproved) {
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
    const gotTime = state.askingVisitTime && extractTime(receivedText);
    if (!asksSomething && !gotDay && !gotTime) {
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
    const time = extractTime(receivedText);
    if (time) {
      const chk = checkVisitTime(state.visitDay, time, lang);
      if (!chk.ok) { console.log('➡️ Branch: visit time outside office hours'); return R([chk.msg]); }
      console.log('➡️ Branch: visit time');
      state.visitTime = time;
      return confirmVisit(phoneNumber, state, lang, currentProjectData);
    }
  }

  // 4b. Bot ke sawaal par "nahi" -> Gemini ko dobara jawab dohrane nahi dena
  if (isNegative(receivedText) && !state.askingVisitDate && !state.askingVisitTime) {
    let lastBot = '';
    try { lastBot = await getLastBotMessage(phoneNumber); } catch (_) { }
    if (/\?/.test(String(lastBot || ''))) {
      console.log('➡️ Branch: no to bot question');
      return R([buildNoThanksReply(lang)]);
    }
  }

  // 5. New visit request
  if (isVisitRequest(receivedText) && !isInventoryDetailQuery(receivedText)) {
    console.log('➡️ Branch: visit request');
    return startVisitFlow(phoneNumber, state, lang);
  }

  // 5b. Price objection → caring AI reply (never the canned price card again)
  if (isPriceObjection(receivedText)) {
    console.log('➡️ Branch: price objection');
    updateLead(phoneNumber, {
      status: '💰 Price Concern',
      notes: `Price concern on: ${getBookingTimestamp()}`
    }).catch((err) => console.error('Sheet update error:', err.message));
    return askGemini(phoneNumber, receivedText, state, lang, { hint: OBJECTION_HINT, prefs });
  }

  // 10a. Size puchha (koi khaas size/corner/facing nahi) -> sabse chhota se sabse bada size, sheet se
  if (SIZE_HINT_NEEDED(receivedText) && wordCount(receivedText) <= 8 && !/\b(corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|available|bacha|bache)\b/i.test(receivedText)) {
    const sizeTarget = detectedProject || currentProjectData;
    if (sizeTarget) {
      const range = await getSizeRange(sizeTarget.name);
      if (range) {
        console.log(`➡️ Branch: size range ${range.min}-${range.max}`);
        return R([buildSizeRangeReply(sizeTarget.name, range, lang)]);
      }
    }
  }

  // 6. Inventory / plot detail / availability / math → Gemini with live sheet
  if (isInventoryDetailQuery(receivedText) || (isPriceQuery(receivedText) && needsMathOrSpecifics(receivedText))) {
    console.log('➡️ Branch: inventory → Gemini');
    return askGemini(phoneNumber, receivedText, state, lang, { prefs });
  }

  // 7. Location
  if (isLocationRequest(receivedText)) {
    console.log('➡️ Branch: location');
    if (/\boffice\b/i.test(receivedText)) return R([buildOfficeReply(lang, state.name, true)]);
    const target = detectedProject || currentProjectData;
    if (target) return R([buildLocationReply(target, lang, state.name)]);
    setPending(phoneNumber, 'location_project');
    return R([lang === 'english'
      ? `Which project's location would you like — Ultimate Heights, Signature Heritage, Paradise, English Villas, or My City?`
      : `Kaunse project ka location chahiye — Ultimate Heights, Signature Heritage, Paradise, English Villas ya My City?`]);
  }

  // 8. Price
  if (isPriceQuery(receivedText)) {
    console.log('➡️ Branch: price');
    const target = detectedProject || currentProjectData;
    const priceKey = `${phoneNumber}|${target ? target.name : ''}`;
    const lastGiven = priceGivenAt.get(priceKey);
    if (target && lastGiven && Date.now() - lastGiven < 30 * 60 * 1000) {
      console.log('➡️ Price already shared → Gemini');
      return askGemini(phoneNumber, receivedText, state, lang, { hint: PRICE_REPEAT_HINT, prefs });
    }
    const budgetKnown = !!state.budget;
    const reply = buildPriceReply(target, lang, state.name, budgetKnown);
    if (reply) {
      if (target) {
        if (!budgetKnown) setPending(phoneNumber, 'budget');   // budget puchha to hi pending; visit ka sawaal yahan nahi
        priceGivenAt.set(priceKey, Date.now());
      }
      return R([reply]);
    }
    return askGemini(phoneNumber, receivedText, state, lang, { prefs });
  }

  // 9. Brochure / details
  if (isDetailsRequest(receivedText)) {
    console.log('➡️ Branch: details');
    let target = detectedProject || currentProjectData;
    if (!target) {
      try { target = detectProjectFromAnyText(await getLastBotMessage(phoneNumber)); } catch (_) { }
    }
    if (!target && state.currentInterest) {
      const pt = ['flat', 'plot', 'duplex', 'villa'].find((t) => String(state.currentInterest).toLowerCase().includes(t));
      if (pt) target = getPropertyTypeProject(pt);
    }
    if (!target) {
      return R([lang === 'english'
        ? `Which project's details would you like?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`
        : `Kaunse project ki details chahiye?\n• Ultimate Heights\n• Signature Heritage\n• Signature Paradise\n• English Villas\n• My City`]);
    }

    const media = PROJECT_MEDIA[target.name];
    state.currentProject = target.name;
    state.stage = 'interested';
    await saveState(state);
    updateLead(phoneNumber, { project: target.name, status: '🟢 Interested' })
      .catch((err) => console.error('Sheet update error:', err.message));

    const text = lang === 'english'
      ? `Sending ${target.name} details right away 📤`
      : `${target.name} ki details bhej raha hu abhi 📤`;
    const after = media
      ? async () => {
        try { await sendDetailsAndAsk(phoneNumber, target.name, media, lang, io); }
        catch (err) { console.error('Media send error:', err.message); }
      }
      : null;
    return R([text], after);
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
    const reply = buildPropertyTypeReply(propertyType, state.name, lang);
    if (reply) {
      setPending(phoneNumber, 'budget');   // bot ne budget puchha, agla jawab usi ka mana jayega
      return R([fixSpell(reply)]);
    }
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
const FLOW_TOPICS_NEEDED = 4;     // itne alag topics pata chalne ke baad hi
const FLOW_MSGS_NEEDED = 4;       // aur client ke itne jaankari-wale messages ke baad hi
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
async function sendDetailsAndAsk(phoneNumber, projectName, media, lang, io) {
  let sentAny = false;
  if (media && typeof sendPDF === 'function') {
    const checked = await checkMediaUrls(media, projectName);
    for (const key of ['brochure', 'floorPlan']) {
      const item = checked[key];
      if (!item || !item.url) continue;
      let ok = false;
      try { ok = await sendPDF(phoneNumber, withFileVersion(item.url), item.filename); } catch (e) { console.error(`❌ ${projectName} ${key} PDF error:`, e.message); }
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
  awaitingLang.delete(phoneNumber);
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
  const windowMs = t.length >= 12 ? 120000 : 10000;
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

  let result;
  try {
    result = await processMessage(phoneNumber, userName, receivedText, io);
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
        if (!value?.messages?.length) continue; // status updates etc.

        for (const message of value.messages) {
          if (!message?.from || alreadySeen(message.id)) continue;
          enqueue(message.from, () => handleIncoming(message, value, io))
            .catch((err) => console.error('❌ Handler Error:', err.message));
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
    awaitingLang.delete(req.params.phone);
    langLock.delete(req.params.phone);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}; 

exports.clearAllChats = async (req, res) => {
  try {
    const UserState = require('../models/UserState');
    await UserState.deleteMany({});
    pendingOffers.clear();
    awaitingLang.clear();
    langLock.clear();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

(async () => {
  try { await testConnection(); } catch (e) { console.error('Sheets test failed:', e.message); }
  try { await testInventoryConnection(); } catch (e) { console.error('Inventory test failed:', e.message); }
})();

setInterval(async () => {
  try { await markColdLeads(); } catch (e) { console.error('markColdLeads error:', e.message); }
}, 60 * 60 * 1000);