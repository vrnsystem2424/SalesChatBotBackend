// ═══════════════════════════════════════════════════════════════════
//  projectData.js  —  Signature Group ke 4 projects ka poora data
//  Source: project sheet (27 Nov 2026). Koi bhi cheez badalni ho to yahin badalna.
//
//  RULES (bot ke liye):
//   • "internalOnly" ka data client ko KABHI nahi batana (extra charges, total units ginti).
//   • Sold / hold / available units ki ginti is file me jaan-boojh kar nahi rakhi.
//   • "priceToShareWithClient" me jo likhoge wahi price client ko jayega (hamesha "negotiable" ke saath).
//     abhi jo price yahan hai wahi bot bolta hai; badalna ho to sirf yahin badalna (controller ke PROJECT_PRICING me bhi).
//   • null = sheet me BLANK tha (jaankari nahi hai) — bot ise "senior se confirm" bolega.
//   • distancesKm ka naam jaisa likha hai, bot usi naam se dhoondhega (D Mart, Aura Mall, ...).
// ═══════════════════════════════════════════════════════════════════

const PROJECTS = {
  "ultimate_heights": {
    "code": "UH",
    "name": "Ultimate Heights",
    "aliases": [
      "ultimate heights",
      "heights",
      "uh"
    ],
    "address": "Aura Mall, Behind Indus Empire, Bawadiya Kalan, Near Shahpur, Bhopal",
    "mapLink": "https://maps.app.goo.gl/K1T6mXyuYJACN2Ww5",
    "brochure": "https://drive.google.com/file/d/1aiJ4hO1AxJqDjIDj5_T9qv7C0QDpzGIV/view?usp=drive_link",
    "video": null,
    "type": "Flats + Commercial Shops",
    "landArea": "6.67 acres ( \"Total area 6.67\" )",
    "possession": "Handover 2025. Started 2017. 75+ families already residing.",
    "rera": null,
    "permissions": null,
    "rate": "1.25 cr ; 1.05 cr",
    "distancesKm": {
      "Chuna Bhatti Square": 1.9,
      "Bansal Hospital": 2.0,
      "JK Hospital": 1.3,
      "Aura Mall": 1.8,
      "MP Nagar": 7.4,
      "Rani Kamlapati Railway Station": 8.7,
      "New Market": 11.1,
      "AIIMS Bhopal": 12.2,
      "Airport": 22.7,
      "D Mart (Kolar Road)": 4.1,
      "Danish Kunj Square": 1.6
    },
    "amenities": [
      "Power Backup Lift Facility",
      "Security & CCTV",
      "Covered Parking",
      "Club House",
      "Swimming Pool",
      "Gymnasium",
      "Garden & Open Space",
      "Children Play Area",
      "Fire Safety System",
      "Prime Location Connectivity"
    ],
    "nearby": {
      "hospital": "Bansal Hospital 2.0 km; JK Hospital 1.3 km; Apallo Sage 2.1 km, BELS Hospital 50 mtr. in front of ultimate heights",
      "school": "Gurukulam School 700 mtr., Orion International School 1.9 km, Extrol College 1.8 km Australian School bhopal Distance 1.4 km",
      "park": "Swarna Jayanti Park 600 mtr.",
      "waterBody": "Kaliyasot River 200m, Shapura lake 2 km",
      "police": "Shahpura Police Station 1.4 km",
      "roads": "Narmadapurm highway 3.5 to 4 km, Kolar 6 lane road 2.5 km , 4 km Area colony E-8 extension",
      "upcoming": null,
      "appreciation": "Overall return of 100%–114.29%",
      "homeLoan": null
    },
    "aqi": 45,
    "internalOnly": {
      "additionalCharges": "Unit Price + Registry + Meter Charges + Maintenance (on Society) (Negotiable)",
      "totalFlats": "135",
      "totalShops": "27",
      "totalPlots": "NA",
      "floors": "B+G+9",
      "blocks": "3 (A-1, A-2, A-3) - derived from inventory rows, verify"
    },
    "priceToShareWithClient": "4 BHK Flat: ₹1.05 Cr | Pent House: ₹1.25 Cr"
  },
  "signature_paradise": {
    "code": "SP",
    "name": "Signature Paradise",
    "aliases": [
      "signature paradise",
      "paradise",
      "sp"
    ],
    "address": "Satghari - Opposite Holy Cross school road, near Gaurav Nagar, in front of Bairagarh Chichli Road, before DPS School, Bhopal",
    "mapLink": "https://maps.app.goo.gl/6wi6wAZDD39kfjX67?g_st=aw",
    "brochure": "https://drive.google.com/file/d/19Ecyu9mKnbY2L8JcByWcc0jTntuGS6rO/view?usp=drive_link",
    "video": "https://youtu.be/l3VOq2yPtLM?si=-PkmyfWg7mMIVrSH",
    "type": "Plots (Residential + Commercial)",
    "landArea": "16.5 acres (also stated as 16.33 acres / 66,100 sq.m / 7,11,500 sq.ft)",
    "possession": null,
    "rera": null,
    "permissions": null,
    "rate": "4200 Rs per/Sqft",
    "distancesKm": {
      "Chuna Bhatti Square": 7.8,
      "D Mart (Kolar Road)": 3.8,
      "Holy Cross School": 1.8,
      "Mother Teresa School": 2.5,
      "MP Nagar": 13.5,
      "Rani Kamlapati Railway Station": 13.0,
      "Airport": 25.6,
      "New Market": 13.6,
      "JK Hospital": 7.0,
      "Aura Mall": 8.9,
      "Danish Kunj Square": 6.2,
      "Sarvdharm Colony": 6.8,
      "AIIMS Bhopal": 14.6,
      "Bansal Hospital": 8.3
    },
    "amenities": [
      "Covered Campus – 16.3 Acres. Boundary Wall Around Campus",
      "Wide Roads – 9 Meter",
      "OAT :- open-air theatre",
      "Gazibo",
      "Grand Entrance Gate",
      "Street Lights",
      "Underground Electrification & Drainage System",
      "Landscaped Garden – 3.5 Acres",
      "Children’s Play Area",
      "Club House – Plot Size: 2260 Sq.ft | Built-up Area: 5000 Sq.ft (G+1)",
      "Temple (Mandir)",
      "Green & Peaceful Environment",
      "Water Supply Facility",
      "Secure & Well-Planned Township",
      "Excellent Connectivity to 6 line Main Roads",
      "Sumpwell Tank 2 Lakh",
      "STP Plant",
      "T&CP Approved Township",
      "CTE (Consent to Establish) by the State Pollution Control Board (SPCB) NOC"
    ],
    "nearby": {
      "hospital": "R.K. Medical College Hospital , Research Centre 4.1 km , mansarover dental college 5 km",
      "school": "Holy Cross School 1.8 km; Mother Teresa School 2.5 km, Mount Carmel Convent School 2.2 km, Sri Chaitanya Techno School 2.2 km., Delhi Public School Kolar Road 3.9 km",
      "park": "Satgarhi green belt",
      "waterBody": null,
      "police": "Kajlikheda Police Station 4.7 km",
      "roads": "Excellent connectivity to 6-lane main roads; internal roads 9 m wide.",
      "upcoming": "Smart convention center (MPIDC) upto 700 mtr., 45 mtr. western bypass road upto 800 mtr.",
      "appreciation": "Rs.2500 - 4,000 per sq. ft. (Till now)",
      "homeLoan": null
    },
    "aqi": 30,
    "internalOnly": {
      "additionalCharges": "4200 Basic On area + Registry + 120000 ( Other Charges Water and Electricity ) + Maintenance @ 125 Per Sqft (Negotiable)",
      "totalFlats": "NA",
      "totalShops": "31 (commercial plots)",
      "totalPlots": "303 (272 residential + 31 commercial)",
      "floors": "NA",
      "blocks": "1 (Block A)"
    },
    "priceToShareWithClient": "₹4,200/sqft (plots)"
  },
  "signature_heritage": {
    "code": "SH",
    "name": "Signature Heritage",
    "aliases": [
      "signature heritage",
      "heritage",
      "sh"
    ],
    "address": "Village Mahabadiya (Mahawadia), near Mother Teresa School, near English Villas, Bhopal",
    "mapLink": "https://maps.app.goo.gl/qZ3g45a5bZMKsrYD9",
    "brochure": "https://drive.google.com/file/d/1Q8q5VeJQ2NK2D5OT4mFR07N7WiTuVOo9/view?usp=drive_link",
    "video": "https://youtu.be/0dqBWTq7otU?si=PQLEYYNrOkBpBza1",
    "type": "Duplex",
    "landArea": "7,500 sq.m (approx. 1.85-2 acres)",
    "possession": null,
    "rera": null,
    "permissions": null,
    "rate": "4600 Rs Per Sqft on Builtup area",
    "distancesKm": {
      "Chuna Bhatti": 9.1,
      "D Mart (Kolar Road)": 5.0,
      "Mother Teresa School": 1.9,
      "MP Nagar": 14.5,
      "Rani Kamlapati Railway Station": 14.3,
      "Bhopal Airport": 26.8,
      "New Market": 14.8,
      "JK Hospital, Kolar Road": 8.2,
      "Aura Mall": 10.1,
      "AIIMS Bhopal": 14.8,
      "Danish Kunj Square": 7.4,
      "Sarvdharm Colony": 8.1,
      "Bansal Hospital": 9.9
    },
    "amenities": [
      "Covered Campus - Boundary Wall Around Campus",
      "T&CP Approved Township",
      "Wide RCC Roads – 7.5 Meter",
      "Grand Entrance Gate",
      "Street Lights",
      "Underground electrification & Drainage System",
      "Landscaped Garden",
      "Childern Play Area",
      "Club House",
      "Swimming Pool",
      "Mandir",
      "Water Supply Facility",
      "Excellent Connectivity to 6 line Main Roads"
    ],
    "nearby": {
      "hospital": "R.K. Medical College Hospital and Research Centre 2 km., JK Hospital, Kolar Road 8.4 km; AIIMS Bhopal 14.8 km; Bansal Hospital 9.9 km",
      "school": "Mother Teresa School 2.5 km, Holy Cross School 3 km, Mount Carmel Convent School 3.8 km, Sri Chaitanya Techno School 3.8 km., Delhi Public School Kolar Road 5.4 km",
      "park": "Funpal Hariyali Retreat 3 km.",
      "waterBody": null,
      "police": "Kajlikheda Police Station 250 mtr.",
      "roads": "Excellent connectivity to 6-lane main roads, western bypass road upto 2.5 km.",
      "upcoming": "With in 2 km Western Bypass , New Reputed Schools under 5 km and Metro Proposed",
      "appreciation": null,
      "homeLoan": null
    },
    "aqi": 25,
    "internalOnly": {
      "additionalCharges": "4600 on Builtup Area + Registry + 5 % GST + 300000 Other + Meter (Negotiable)",
      "totalFlats": "43 (duplex units)",
      "totalShops": null,
      "totalPlots": "Plot size per duplex: 987 - 2,000 sq.ft",
      "floors": null,
      "blocks": "1 (Block H)"
    },
    "priceToShareWithClient": "₹8,500/sqft (duplex) | Starting from ₹85 lakh"
  },
  "ultimate_english_villas": {
    "code": "UE",
    "name": "Ultimate English Villas",
    "aliases": [
      "ultimate english villas",
      "english villas",
      "english villa",
      "ue"
    ],
    "address": "Kolar Road, Bhopal",
    "mapLink": "https://maps.app.goo.gl/6Eyx1To8Qqg4fEV16",
    "brochure": "Flat : \"https://drive.google.com/file/d/1uSZYQ8UFcP1EjgersiDC0jWgkHuC3rVi/view?usp=drive_link\" , Plots : \"https://drive.google.com/file/d/1SIk9XglvxCNIoiIZ0k1aDX7vZhr5SvXY/view?usp=drive_link",
    "video": null,
    "type": "Flats + Plots",
    "landArea": "18 acres",
    "possession": "Handover 2024",
    "rera": null,
    "permissions": null,
    "rate": "5000 Rs Per Sqft ; 25 Lakhs",
    "distancesKm": {
      "Chuna Bhatti": 9.1,
      "D Mart (Kolar Road)": 5.1,
      "Mother Teresa School": 1.9,
      "Mp nagar bhopal": 14.5,
      "Rani Kamlapati Railway Station": 14.4,
      "Bhopal Airport": 28.0,
      "New Market": 15.1,
      "JK Hospital, Kolar Road": 8.4,
      "Bansal Hospital": 10.0,
      "Danish Kunj Square": 7.4,
      "Sarvdharm Colony": 8.1,
      "AIIMS Bhopal": 14.8
    },
    "amenities": [
      "Coverd Campus",
      "24×7 Security",
      "Landscaped Garden",
      "Childern Play Area",
      "Swimming Pool",
      "Club House",
      "Wide Internal Roads",
      "Underground electrification & Drainage System",
      "Water Tank For duplex - capacity 3 lakhs liters",
      "Water Tank For Flats - capacity 35 Thousand liters at terrace , 40 thousand liters underground",
      "Temple (Mandir)"
    ],
    "nearby": {
      "hospital": "R.K. Medical College Hospital and Research Centre 2 km., JK Hospital, Kolar Road 8.4 km; Bansal Hospital 9.km; AIIMS Bhopal 14.8 km",
      "school": "Mother Teresa School 1.7 km, Holy Cross School 2.6 km, Mount Carmel Convent School 3.3 km, Sri Chaitanya Techno School 3.3 km., Delhi Public School Kolar Road 5 km",
      "park": "Funpal Hariyali Retreat 3.4 km.",
      "waterBody": null,
      "police": "Kajlikheda Police Station 300 mtr.",
      "roads": "Excellent connectivity to 6-lane main roads, western bypass road upto 3 km.",
      "upcoming": null,
      "appreciation": null,
      "homeLoan": null
    },
    "aqi": 25,
    "internalOnly": {
      "additionalCharges": "For Flats : Price + Registry + Meter + Maintenance on Society. For Plots : Basic + Registry . (Negotiable)",
      "totalFlats": "62",
      "totalShops": null,
      "totalPlots": "504 duplex",
      "floors": null,
      "blocks": "3 (A, B, E) - derived from inventory rows, verify"
    },
    "priceToShareWithClient": "2 BHK Flat: ₹25 Lakhs | ₹5,000/sqft"
  }
};

// Naam / alias se project dhoondhne ke liye
function findProject(text) {
  const t = String(text || '').toLowerCase();
  let best = null;
  for (const [key, p] of Object.entries(PROJECTS)) {
    for (const a of p.aliases) {
      if (a.length > 2 && t.includes(a) && (!best || a.length > best.len)) best = { key, len: a.length };
    }
  }
  return best ? PROJECTS[best.key] : null;
}

module.exports = { PROJECTS, findProject };