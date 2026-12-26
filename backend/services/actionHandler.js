// const axios = require('axios');

// const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
// const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
// const META_API_URL = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// // ═══════════════════════════════════════
// // SEND TEXT REPLY
// // ═══════════════════════════════════════
// async function sendReply(to, text) {
//   try {
//     const cleanText = fixKolarSpelling(text);
    
//     await axios.post(META_API_URL, {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'text',
//       text: { preview_url: false, body: cleanText }
//     }, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json'
//       },
//       timeout: 10000
//     });
    
//     console.log(`✅ Sent to ${to}`);
//     return true;
//   } catch (err) {
//     console.error(`❌ Send failed:`, err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════
// // SEND PDF
// // ═══════════════════════════════════════
// async function sendPDF(to, pdfUrl, filename, caption = '') {
//   try {
//     await axios.post(META_API_URL, {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'document',
//       document: {
//         link: pdfUrl,
//         filename,
//         ...(caption && { caption })
//       }
//     }, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json'
//       },
//       timeout: 20000
//     });
    
//     console.log(`📄 PDF sent: ${filename}`);
//     return true;
//   } catch (err) {
//     console.error(`❌ PDF send failed:`, err.response?.data?.error?.message || err.message);
//     return false;
//   }
// }

// // ═══════════════════════════════════════
// // SEND IMAGE
// // ═══════════════════════════════════════
// async function sendImage(to, imageUrl, caption = '') {
//   try {
//     await axios.post(META_API_URL, {
//       messaging_product: 'whatsapp',
//       recipient_type: 'individual',
//       to,
//       type: 'image',
//       image: { link: imageUrl, ...(caption && { caption }) }
//     }, {
//       headers: {
//         Authorization: `Bearer ${ACCESS_TOKEN}`,
//         'Content-Type': 'application/json'
//       },
//       timeout: 15000
//     });
//     return true;
//   } catch (err) {
//     return false;
//   }
// }

// // ═══════════════════════════════════════
// // TYPING INDICATOR
// // ═══════════════════════════════════════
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
//         'Content-Type': 'application/json'
//       },
//       timeout: 8000
//     });
//   } catch (err) {
//     // Silent fail
//   }
// }

// // ═══════════════════════════════════════
// // FIX SPELLING
// // ═══════════════════════════════════════
// function fixKolarSpelling(text) {
//   if (!text) return text;
//   return text.replace(/kolur/gi, 'Kolar');
// }

// // ═══════════════════════════════════════
// // HUMAN DELAY
// // ═══════════════════════════════════════
// function humanDelayMs(text) {
//   const base = 900;
//   const perChar = 15;
//   const calculated = base + Math.min(text.length, 140) * perChar;
//   return Math.max(1200, Math.min(calculated, 3000));
// }

// function wait(ms) {
//   return new Promise(r => setTimeout(r, ms));
// }

// // ═══════════════════════════════════════
// // SEND PROJECT MEDIA (Background)
// // ═══════════════════════════════════════
// async function sendProjectMedia(phoneNumber, projectName, media, lang = 'hinglish') {
//   console.log(`📤 Sending media for ${projectName}...`);
  
//   try {
//     // Photos first
//     if (media.photos?.length > 0) {
//       for (const photo of media.photos) {
//         await sendImage(phoneNumber, photo);
//         await wait(1500);
//       }
//     }
    
//     // Main brochure
//     if (media.brochure) {
//       await sendPDF(phoneNumber, media.brochure.url, media.brochure.filename);
//       await wait(1500);
//     }
    
//     // Floor plan
//     if (media.floorPlan) {
//       await sendPDF(phoneNumber, media.floorPlan.url, media.floorPlan.filename);
//       await wait(1500);
//     }
    
//     // Additional files
//     if (media.additionalFiles?.length > 0) {
//       for (const file of media.additionalFiles) {
//         await sendPDF(phoneNumber, file.url, file.filename);
//         await wait(1500);
//       }
//     }
    
//     // Video link
//     if (media.video?.includes('youtu')) {
//       await sendReply(phoneNumber, `🎥 *Video Walkthrough:*\n${media.video}`);
//       await wait(1000);
//     }
    
//     // Follow-up
//     const followUp = lang === 'english'
//       ? `That's all the details for ${projectName}! Would you like to book a site visit? 😊`
//       : `Yeh rahi ${projectName} ki saari details! Site visit karna chahenge? 😊`;
    
//     await sendReply(phoneNumber, followUp);
    
//     console.log(`✅ Media complete for ${projectName}`);
//   } catch (err) {
//     console.error(`❌ Media error:`, err.message);
//   }
// }

// module.exports = {
//   sendReply,
//   sendPDF,
//   sendImage,
//   markAsReadWithTyping,
//   sendProjectMedia,
//   fixKolarSpelling,
//   humanDelayMs,
//   wait
// };







const axios = require('axios');

const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const META_API_URL = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// ═══════════════════════════════════════
// SEND TEXT REPLY
// ═══════════════════════════════════════
async function sendReply(to, text) {
  try {
    const cleanText = fixKolarSpelling(text);
    
    await axios.post(META_API_URL, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { preview_url: false, body: cleanText }
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log(`✅ Sent to ${to}`);
    return true;
  } catch (err) {
    console.error(`❌ Send failed:`, err.response?.data?.error?.message || err.message);
    return false;
  }
}

// ═══════════════════════════════════════
// SEND PDF (URL Encoding Added)
// ═══════════════════════════════════════
// Kamyab: WhatsApp message id (ya true). Fail: false, aur wajah onError(reason) me.
async function sendPDF(to, pdfUrl, filename, caption = '', onError = null) {
  try {
    // 💡 URL ke spaces ko %20 me convert karta hai (Meta API requirements)
    const cleanUrl = encodeURI(pdfUrl);
    console.log(`🔗 Meta PDF Link: ${cleanUrl}`);

    const waRes = await axios.post(META_API_URL, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'document',
      document: {
        link: cleanUrl,
        filename,
        ...(caption && { caption })
      }
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      timeout: 20000
    });
    
    console.log(`📄 PDF sent successfully: ${filename}`);
    return waRes.data?.messages?.[0]?.id || true;
  } catch (err) {
    console.error(`❌ PDF send failed for ${filename}:`, err.response?.data?.error?.message || err.message);
    if (onError) onError(err.response?.data?.error?.message || err.message);
    if (err.response?.data) {
      console.error('🔍 Meta API Error Details:', JSON.stringify(err.response.data, null, 2));
    }
    return false;
  }
}

// ═══════════════════════════════════════
// SEND IMAGE (URL Encoding Added)
// ═══════════════════════════════════════
async function sendImage(to, imageUrl, caption = '') {
  try {
    // 💡 URL ke spaces ko %20 me convert karta hai
    const cleanUrl = encodeURI(imageUrl);
    
    await axios.post(META_API_URL, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'image',
      image: { link: cleanUrl, ...(caption && { caption }) }
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
    return true;
  } catch (err) {
    console.error(`❌ Image send failed:`, err.response?.data?.error?.message || err.message);
    return false;
  }
}

// ═══════════════════════════════════════
// TYPING INDICATOR
// ═══════════════════════════════════════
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
        'Content-Type': 'application/json'
      },
      timeout: 8000
    });
  } catch (err) {
    // Silent fail
  }
}

// ═══════════════════════════════════════
// FIX SPELLING
// ═══════════════════════════════════════
function fixKolarSpelling(text) {
  if (!text) return text;
  return text.replace(/kolur/gi, 'Kolar');
}

// ═══════════════════════════════════════
// HUMAN DELAY
// ═══════════════════════════════════════
function humanDelayMs(text) {
  const base = 900;
  const perChar = 15;
  const calculated = base + Math.min(text.length, 140) * perChar;
  return Math.max(1200, Math.min(calculated, 3000));
}

function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ═══════════════════════════════════════
// SEND PROJECT MEDIA (Background)
// ═══════════════════════════════════════
async function sendProjectMedia(phoneNumber, projectName, media, lang = 'hinglish') {
  console.log(`📤 Sending media for ${projectName}...`);
  
  try {
    // Photos first
    if (media.photos?.length > 0) {
      for (const photo of media.photos) {
        await sendImage(phoneNumber, photo);
        await wait(1500);
      }
    }
    
    // Main brochure
    if (media.brochure) {
      await sendPDF(phoneNumber, media.brochure.url, media.brochure.filename);
      await wait(1500);
    }
    
    // Floor plan
    if (media.floorPlan) {
      await sendPDF(phoneNumber, media.floorPlan.url, media.floorPlan.filename);
      await wait(1500);
    }
    
    // Additional files
    if (media.additionalFiles?.length > 0) {
      for (const file of media.additionalFiles) {
        await sendPDF(phoneNumber, file.url, file.filename);
        await wait(1500);
      }
    }
    
    // Video link
    if (media.video?.includes('youtu')) {
      await sendReply(phoneNumber, `🎥 *Video Walkthrough:*\n${media.video}`);
      await wait(1000);
    }
    
    // Follow-up
    const followUp = lang === 'english'
      ? `That's all the details for ${projectName}! Would you like to book a site visit? 😊`
      : `Yeh rahi ${projectName} ki saari details! Site visit karna chahenge? 😊`;
    
    await sendReply(phoneNumber, followUp);
    
    console.log(`✅ Media complete for ${projectName}`);
  } catch (err) {
    console.error(`❌ Media error:`, err.message);
  }
}

module.exports = {
  sendReply,
  sendPDF,
  sendImage,
  markAsReadWithTyping,
  sendProjectMedia,
  fixKolarSpelling,
  humanDelayMs,
  wait
};