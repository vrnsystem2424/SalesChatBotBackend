
const { sheets, spreadsheetId } = require('../../config/googleSheet');
const axios = require('axios');

const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

const INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

let intervalHandle = null; // running interval ka reference
let isRunning      = false; // ek run chal raha ho toh doosra na chale

const COL = {
  MOBILE:       0,
  NAME:         1,
  PROJECT_NAME: 3,
  STATUS:       12,
};

const TEMPLATE_MAP = {
  'ultimate heights': {
    name:     'ultimate_height',
    language: 'en',
    header: {
      type: 'video',
      link: 'https://drive.google.com/uc?id=1U6B3ys56jZk_WDetdCIYM77ICdwAQvYj&export=download',
    },
    hasButtons: true,
  },
  'signature paradise': {
    name:     'paradise',
    language: 'en',
    header: {
      type:     'document',
      link:     'https://drive.google.com/file/d/1KoBNydNx-mRIrUEtprR64BOQloPtKVga/view?usp=drive_link',
      filename: 'Paradise_Brochure.pdf',
    },
    hasButtons: false,
  },
  'signature heritage': {
    name:     'heritage',
    language: 'en',
    header: {
      type:     'document',
      link:     'https://drive.google.com/uc?export=download&id=1l66zgL-H9v_CzbydzY5F8HhmyeI8P4yA',
      filename: 'Heritage_Brochure.pdf',
    },
    hasButtons: false,
  },
  'ultimate english villas': {
    name:     'english_villa',
    language: 'en',
    header: {
      type:     'document',
      link:     'https://drive.google.com/uc?export=download&id=1Mlz6vSJ9HB5t1UfHfI8J0Hkx4Rh347vt',
      filename: 'EnglishVilla_Brochure.pdf',
    },
    hasButtons: false,
  },
  'my city': {
    name:     'my_city',
    language: 'en',
    header: {
      type:     'document',
      link:     'https://drive.google.com/uc?export=download&id=1J9oEdfF9mAHfXEVkgTE4K6J1jX8OjcD1',
      filename: 'MyCity_Brochure.pdf',
    },
    hasButtons: false,
  },
  'signature one': {
    name:       'one',
    language:   'en',
    header:     null,
    hasButtons: false,
  },
  'signature s9': {
    name:       'signature_s9',
    language:   'en',
    header:     null,
    hasButtons: false,
  },
  'ultimate sky villa': {
    name:       'ultimate_sky_villa',
    language:   'en',
    header:     null,
    hasButtons: false,
  },
};

// =============================================
// START ROUTE  →  POST /whatsapp/start
// Ek baar call karo — har 5 min mein khud chalega
// =============================================
exports.fetchNumbers = async (req, res) => {
  try {
    if (intervalHandle) {
      return res.json({
        success: true,
        message: '⚙️ Sender pehle se chal raha hai — stop karna ho toh /whatsapp/stop call karo',
      });
    }

    if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
      return res.status(500).json({
        success: false,
        message: 'Missing .env: WHATSAPP_PHONE_NUMBER_ID ya WHATSAPP_ACCESS_TOKEN',
      });
    }

    console.log('\n▶️  Bulk sender STARTED — har 5 minute mein chalega');

    // Pehla run abhi immediately
    await runSender();

    // Phir har 5 minute mein
    intervalHandle = setInterval(async () => {
      await runSender();
    }, INTERVAL_MS);

    return res.json({
      success: true,
      message: '✅ Sender start ho gaya — har 5 minute mein naye contacts check karega',
    });

  } catch (err) {
    console.error('❌ Start error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// =============================================
// STOP ROUTE  →  POST /whatsapp/stop
// =============================================
exports.stopSender = (req, res) => {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
    console.log('\n⏹️  Bulk sender STOPPED');
    return res.json({ success: true, message: '⏹️ Sender band kar diya gaya' });
  }
  return res.json({ success: false, message: 'Sender pehle se band hai' });
};

// =============================================
// STATUS ROUTE  →  GET /whatsapp/status
// =============================================
exports.senderStatus = (req, res) => {
  return res.json({
    success:   true,
    running:   !!intervalHandle,
    message:   intervalHandle ? '✅ Sender chal raha hai' : '⏹️ Sender band hai',
  });
};

// =============================================
// CORE SENDER FUNCTION
// Har 5 min mein yahi chalti hai
// =============================================
async function runSender() {
  if (isRunning) {
    console.log('⏭️  Previous run abhi chal raha hai, skip...');
    return;
  }

  isRunning = true;
  const runTime = new Date().toLocaleTimeString('en-IN');
  console.log(`\n${'='.repeat(55)}`);
  console.log(`🔄 Run started at ${runTime}`);
  console.log(`${'='.repeat(55)}`);

  try {
    // Sheet fetch
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Data!A:M',
    });

    const rows = response.data.values || [];
    if (rows.length === 0) {
      console.log('📭 Sheet empty');
      isRunning = false;
      return;
    }

    // Header row skip
    let startIndex = 0;
    if (!/^\d/.test((rows[0]?.[0] || '').toString().trim())) startIndex = 1;

    // Unsent contacts filter
    const contactsToProcess = [];
    const skipped = [];

    for (let i = startIndex; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length < 4) continue;

      const mobileRaw = (row[COL.MOBILE] || '').toString().trim();
      if (!mobileRaw) continue;
      let mobile = mobileRaw.replace(/\D/g, '').replace(/^0+/, '');
      if (mobile.length === 10) mobile = '91' + mobile;
      if (mobile.length < 12) continue;

      const status = (row[COL.STATUS] || '').toString().trim().toLowerCase();
      if (status === 'sent') continue;

      const sheetValue = (row[COL.PROJECT_NAME] || '').toString().trim();
      if (!sheetValue) continue;

      const templateConfig = TEMPLATE_MAP[sheetValue.toLowerCase()];
      if (!templateConfig) {
        skipped.push(`Row ${i + 1}: "${sheetValue}" map mein nahi`);
        continue;
      }

      contactsToProcess.push({
        rowIndex:   i,
        mobile,
        name:       (row[COL.NAME] || '').toString().trim() || 'Customer',
        sheetValue,
        template:   templateConfig,
      });
    }

    if (skipped.length > 0) {
      console.log(`⚠️  Skipped: ${skipped.join(' | ')}`);
    }

    if (contactsToProcess.length === 0) {
      console.log('📭 Koi naya contact nahi — next run 5 min baad');
      isRunning = false;
      return;
    }

    console.log(`📤 ${contactsToProcess.length} contacts bhej rahe hain...`);

    // Parallel send
    const results = await Promise.allSettled(
      contactsToProcess.map(contact => processContact(contact))
    );

    const allResults = results.map((r, idx) =>
      r.status === 'fulfilled' ? r.value : { ...contactsToProcess[idx], status: 'Failed' }
    );

    // Sheet batch update
    await updateSheetBatch(allResults);

    const sent   = allResults.filter(r => r.status === 'Sent').length;
    const failed = allResults.filter(r => r.status === 'Failed').length;
    console.log(`✅ Done — Sent: ${sent} | Failed: ${failed} | Next run: 5 min baad`);

  } catch (err) {
    console.error('❌ runSender error:', err.message);
  }

  isRunning = false;
}

// =============================================
// Process Single Contact
// =============================================
async function processContact(contact) {
  try {
    const payload = buildPayload(contact);

    const resp = await axios.post(META_API_URL, payload, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type':  'application/json',
      },
      timeout: 30000,
    });

    const msgId = resp.data?.messages?.[0]?.id;
    console.log(`✅ ${contact.mobile} | ${contact.sheetValue} → ${contact.template.name} | ID: ${msgId}`);
    return { ...contact, status: 'Sent' };

  } catch (err) {
    const errMsg  = err.response?.data?.error?.message || err.message;
    const errCode = err.response?.data?.error?.code    || 'N/A';
    console.error(`❌ ${contact.mobile} [${errCode}]: ${errMsg}`);
    return { ...contact, status: 'Failed', error: errMsg };
  }
}

// =============================================
// Build Meta Template Payload
// =============================================
function buildPayload(contact) {
  const tmpl      = contact.template;
  const components = [];

  if (tmpl.header) {
    const param = buildHeaderParam(tmpl.header);
    if (param) components.push({ type: 'header', parameters: [param] });
  }

  if (tmpl.hasButtons) {
    components.push({
      type:       'button',
      sub_type:   'quick_reply',
      index:      '0',
      parameters: [{ type: 'payload', payload: 'INTERESTED' }],
    });
  }

  const payload = {
    messaging_product: 'whatsapp',
    to:                contact.mobile,
    type:              'template',
    template: {
      name:     tmpl.name,
      language: { code: tmpl.language },
    },
  };

  if (components.length > 0) payload.template.components = components;
  return payload;
}

// =============================================
// Header Param Builder
// =============================================
function buildHeaderParam(header) {
  switch (header.type) {
    case 'video':
      return { type: 'video', video: { link: header.link } };
    case 'image':
      return { type: 'image', image: { link: header.link } };
    case 'document':
      return { type: 'document', document: { link: header.link, filename: header.filename || 'Brochure.pdf' } };
    default:
      return null;
  }
}

// =============================================
// Sheet Batch Update — M column
// =============================================
async function updateSheetBatch(results) {
  try {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      resource: {
        valueInputOption: 'RAW',
        data: results.map(r => ({
          range:  `Data!M${r.rowIndex + 1}`,
          values: [[r.status]],
        })),
      },
    });
  } catch (err) {
    console.error('⚠️  Sheet batch update failed:', err.message);
  }
}