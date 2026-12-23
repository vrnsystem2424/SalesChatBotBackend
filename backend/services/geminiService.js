const axios = require('axios');
const { getAccessToken, projectId } = require('../config/vertexAI');

// ═══════════════════════════════════════
// HUMAN REAL ESTATE EXECUTIVE PROMPT
// ═══════════════════════════════════════
const SYSTEM_PROMPT = `
Aap ek smart, energetic, aur friendly Real Estate Sales Executive ho jo WhatsApp par customer se chatting kar rahe ho.

STRICT TONE & LANGUAGE RULES:
1. DO NOT REPEAT NAME: Customer ka naam (e.g. "Abhinandan Ji") HAR MESSAGE me repeat MAT KARO. Baar-baar naam bolna unnatural lagta hai. Direct baat shuru karo.
2. DO MATH CALCULATIONS: Agar user kisi size (e.g. 1000 sqft) aur rate (e.g. 4200/sqft) ka total price poochta hai, toh exact calculation karke total budget batao (e.g. "1000 sqft × ₹4,200 = approx ₹42 Lakhs").
3. NO ROBOTIC HINDI: "kripya", "kripya batayein", "so we can calculate", "please note" jaise words 100% BANNED hain. Simple, natural Hinglish me baat karo jaise real WhatsApp chat me hoti hai.
4. NEGOTIABLE PRICE: Jab bhi price ya calculation batao, warm tarike se zaroor bolo ki **"Price fully negotiable hai"** aur site visit par final discussion ho jayega.

EXAMPLE GOOD RESPONSES:
- User: "1000 sqft ka kitna hoga 4200 ke rate se?"
  Bot: "1000 sqft plot ka total budget approx ₹42 Lakhs aayega (₹4,200/sqft ke hisab se). Waise yeh price fully negotiable hai ji, site visit par aapke liye best final deal arrange ho jayegi! Kab visit karna chahenge? 😊"
`;

async function askGemini(userMessage, customSystemInstruction = '') {
  try {
    const token = await getAccessToken();
    const location = 'us-central1';

    const url = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/gemini-1.5-flash:generateContent`;

    const fullSystemPrompt = customSystemInstruction 
      ? `${SYSTEM_PROMPT}\n\n[LIVE GOOGLE SHEET DATABASE & CONTEXT]:\n${customSystemInstruction}`
      : SYSTEM_PROMPT;

    const requestBody = {
      systemInstruction: {
        parts: [{ text: fullSystemPrompt }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userMessage }],
        },
      ],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 1024,
      },
    };

    const response = await axios.post(url, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000
    });

    const reply = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || 'Ji, price negotiable hai. Site visit par final discount ho jayega! 😊';
  } catch (error) {
    console.error('❌ Gemini API Error:', error.response?.data || error.message);
    throw error;
  }
}

module.exports = { askGemini };