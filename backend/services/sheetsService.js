// const { sheets, spreadsheetId } = require('../config/googleSheet');

// // Get sheet name (default: Sheet1)
// const SHEET_NAME = 'Leads';

// // ────────────────────────────────────────────────
// // ✅ ADD LEAD TO GOOGLE SHEET
// // ────────────────────────────────────────────────
// async function addLeadToSheet(leadData) {
//   try {
//     if (!spreadsheetId) {
//       console.error('❌ SPREADSHEET_ID not set in .env');
//       return false;
//     }
    
//     // Prepare row data
//     const row = [
//       leadData.timestamp || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
//       leadData.name || 'N/A',
//       leadData.phone || 'N/A',
//       leadData.interest || 'N/A',
//       leadData.project || 'N/A',
//       leadData.visitDate || 'N/A',
//       leadData.visitTime || 'N/A',
//       leadData.location || 'N/A',
//       leadData.notes || ''
//     ];
    
//     // Append to sheet
//     const response = await sheets.spreadsheets.values.append({
//       spreadsheetId: spreadsheetId,
//       range: `${SHEET_NAME}!A:I`,
//       valueInputOption: 'USER_ENTERED',
//       insertDataOption: 'INSERT_ROWS',
//       requestBody: {
//         values: [row]
//       }
//     });
    
//     console.log('✅ Lead added to Google Sheet!');
//     console.log(`   ${leadData.name} | ${leadData.project} | ${leadData.visitDate}`);
//     return true;
    
//   } catch (err) {
//     console.error('❌ Add to Sheet Error:', err.message);
//     if (err.message.includes('permission') || err.message.includes('403')) {
//       console.error('💡 TIP: Share sheet with service account email!');
//     }
//     if (err.message.includes('not found') || err.message.includes('404')) {
//       console.error('💡 TIP: Check SPREADSHEET_ID in .env');
//     }
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ CHECK DUPLICATE
// // ────────────────────────────────────────────────
// async function isLeadDuplicate(phone, visitDate, visitTime) {
//   try {
//     if (!spreadsheetId) return false;
    
//     const response = await sheets.spreadsheets.values.get({
//       spreadsheetId: spreadsheetId,
//       range: `${SHEET_NAME}!A:I`,
//     });
    
//     const rows = response.data.values || [];
//     const recentRows = rows.slice(-20);
    
//     for (const row of recentRows) {
//       if (row[2] === phone && row[5] === visitDate && row[6] === visitTime) {
//         console.log(`⚠️ Duplicate lead detected for ${phone}`);
//         return true;
//       }
//     }
//     return false;
//   } catch (err) {
//     console.error('❌ Duplicate check error:', err.message);
//     return false;
//   }
// }

// // ────────────────────────────────────────────────
// // ✅ TEST CONNECTION
// // ────────────────────────────────────────────────
// async function testConnection() {
//   try {
//     if (!spreadsheetId) {
//       console.error('❌ SPREADSHEET_ID not set in .env');
//       return false;
//     }
    
//     const response = await sheets.spreadsheets.get({
//       spreadsheetId: spreadsheetId,
//     });
    
//     console.log('✅ Google Sheet Connection OK!');
//     console.log(`   Sheet Title: ${response.data.properties.title}`);
//     console.log(`   Sheet ID: ${spreadsheetId}`);
//     console.log(`   Worksheet: ${SHEET_NAME}`);
//     return true;
//   } catch (err) {
//     console.error('❌ Sheet Connection Failed:', err.message);
//     if (err.message.includes('permission') || err.message.includes('403')) {
//       console.error('💡 Share sheet with service account email as Editor');
//     }
//     return false;
//   }
// }

// module.exports = {
//   addLeadToSheet,
//   isLeadDuplicate,
//   testConnection
// };




const { sheets, spreadsheetId } = require('../config/googleSheet');

const SHEET_NAME = 'Leads';

// ────────────────────────────────────────────────
// HELPER: Current IST timestamp
// ────────────────────────────────────────────────
function getISTTimestamp() {
  return new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

// ────────────────────────────────────────────────
// FIND LEAD ROW BY PHONE
// ────────────────────────────────────────────────
async function findLeadRowByPhone(phone) {
  try {
    if (!spreadsheetId) return null;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${SHEET_NAME}!A:J`,
    });

    const rows = response.data.values || [];
    const cleanPhone = String(phone).replace(/[^0-9]/g, '');

    for (let i = 1; i < rows.length; i++) { // Skip header
      const rowPhone = String(rows[i][2] || '').replace(/[^0-9]/g, '');
      if (rowPhone === cleanPhone) {
        return { rowNumber: i + 1, data: rows[i] };
      }
    }
    return null;
  } catch (err) {
    console.error('❌ Find row error:', err.message);
    return null;
  }
}

// ────────────────────────────────────────────────
// ✅ CREATE HEADERS (One-time setup)
// ────────────────────────────────────────────────
async function ensureHeaders() {
  try {
    if (!spreadsheetId) return false;

    const headers = [
      'Timestamp', 'Name', 'Phone', 'Interest', 'Project',
      'Budget', 'Visit Date', 'Visit Time', 'Status', 'Last Activity'
    ];

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${SHEET_NAME}!A1:J1`,
    });

    if (!response.data.values || response.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${SHEET_NAME}!A1:J1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [headers] }
      });
      console.log('✅ Headers created in sheet');
    }
    return true;
  } catch (err) {
    console.error('❌ Headers error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// 🆕 STEP 1: FIRST MESSAGE AAYA → NEW LEAD ADD
// ────────────────────────────────────────────────
async function createNewLead(phoneNumber, name, firstMessage) {
  try {
    if (!spreadsheetId) return false;

    await ensureHeaders();

    // Already exist? Skip
    const existing = await findLeadRowByPhone(phoneNumber);
    if (existing) {
      console.log(`📋 Lead already exists (row ${existing.rowNumber})`);
      return false;
    }

    const timestamp = getISTTimestamp();

    const row = [
      timestamp,              // A - Timestamp
      name || 'Unknown',      // B - Name
      phoneNumber,            // C - Phone
      '',                     // D - Interest (empty, will fill later)
      '',                     // E - Project
      '',                     // F - Budget
      '',                     // G - Visit Date
      '',                     // H - Visit Time
      '🟡 New Lead',          // I - Status
      timestamp               // J - Last Activity
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${SHEET_NAME}!A:J`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [row] }
    });

    console.log(`✅ NEW LEAD created: ${name} (${phoneNumber})`);
    return true;

  } catch (err) {
    console.error('❌ Create lead error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// 🆕 STEP 2 & 3: UPDATE LEAD DATA (any field)
// ────────────────────────────────────────────────
async function updateLead(phoneNumber, updates) {
  try {
    if (!spreadsheetId) return false;

    const existing = await findLeadRowByPhone(phoneNumber);
    if (!existing) {
      console.log(`⚠️ Lead not found for update: ${phoneNumber}`);
      return false;
    }

    const row = existing.rowNumber;
    const currentData = existing.data;

    // Column mapping
    const columnMap = {
      name: { col: 'B', index: 1 },
      interest: { col: 'D', index: 3 },
      project: { col: 'E', index: 4 },
      budget: { col: 'F', index: 5 },
      visitDate: { col: 'G', index: 6 },
      visitTime: { col: 'H', index: 7 },
      status: { col: 'I', index: 8 },
    };

    const updatePromises = [];

    // Update only provided fields (skip if already has value, unless forced)
    for (const [key, value] of Object.entries(updates)) {
      if (!value || !columnMap[key]) continue;

      const { col, index } = columnMap[key];
      const currentValue = currentData[index] || '';

      // Update if empty OR if it's status/visitDate/visitTime (always update)
      const alwaysUpdate = ['status', 'visitDate', 'visitTime'].includes(key);
      const nameForceUpdate = key === 'name' && (currentValue === 'Unknown' || !currentValue);

      if (!currentValue || alwaysUpdate || nameForceUpdate) {
        updatePromises.push(
          sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `${SHEET_NAME}!${col}${row}`,
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [[value]] }
          })
        );
        console.log(`   📝 ${key}: "${currentValue}" → "${value}"`);
      }
    }

    // Always update "Last Activity" timestamp (Column J)
    updatePromises.push(
      sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${SHEET_NAME}!J${row}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [[getISTTimestamp()]] }
      })
    );

    if (updatePromises.length > 0) {
      await Promise.all(updatePromises);
      console.log(`✅ Lead updated (row ${row}): ${phoneNumber}`);
    }

    return true;

  } catch (err) {
    console.error('❌ Update lead error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// 🆕 AUTO STATUS UPDATER (based on data collected)
// ────────────────────────────────────────────────
async function autoUpdateStatus(phoneNumber) {
  try {
    const existing = await findLeadRowByPhone(phoneNumber);
    if (!existing) return false;

    const data = existing.data;
    const currentStatus = data[8] || '';
    
    // Agar already "Site Visit Scheduled" hai to touch mat karo
    if (currentStatus.includes('Site Visit')) return true;

    const hasVisitDate = data[6] && data[6].trim() !== '';
    const hasVisitTime = data[7] && data[7].trim() !== '';
    const hasInterest = data[3] && data[3].trim() !== '';
    const hasProject = data[4] && data[4].trim() !== '';
    const hasBudget = data[5] && data[5].trim() !== '';

    let newStatus = '🟡 New Lead';

    if (hasVisitDate && hasVisitTime) {
      newStatus = '✅ Site Visit Scheduled';
    } else if (hasBudget || (hasInterest && hasProject)) {
      newStatus = '🟢 Hot Lead';
    } else if (hasInterest || hasProject) {
      newStatus = '🔵 Interested';
    }

    // Only update if status changed
    if (newStatus !== currentStatus) {
      await updateLead(phoneNumber, { status: newStatus });
      console.log(`🔄 Status: "${currentStatus}" → "${newStatus}"`);
    }

    return true;
  } catch (err) {
    console.error('❌ Auto status error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// 🆕 MARK COLD LEADS (24hr inactive check)
// ────────────────────────────────────────────────
async function markColdLeads() {
  try {
    if (!spreadsheetId) return false;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${SHEET_NAME}!A:J`,
    });

    const rows = response.data.values || [];
    const now = new Date();

    for (let i = 1; i < rows.length; i++) {
      const status = rows[i][8] || '';
      const lastActivity = rows[i][9];

      // Skip if already Cold or Site Visit Scheduled
      if (status.includes('Cold') || status.includes('Site Visit')) continue;
      if (!lastActivity) continue;

      const lastTime = new Date(lastActivity);
      const hoursDiff = (now - lastTime) / (1000 * 60 * 60);

      if (hoursDiff > 24) {
        await sheets.spreadsheets.values.update({
          spreadsheetId,
          range: `${SHEET_NAME}!I${i + 1}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [['⚪ Cold Lead']] }
        });
        console.log(`❄️ Cold Lead marked: ${rows[i][2]}`);
      }
    }

    return true;
  } catch (err) {
    console.error('❌ Cold lead check error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// TEST CONNECTION
// ────────────────────────────────────────────────
async function testConnection() {
  try {
    if (!spreadsheetId) {
      console.error('❌ SPREADSHEET_ID not set in .env');
      return false;
    }

    const response = await sheets.spreadsheets.get({ spreadsheetId });
    console.log('✅ Google Sheet Connection OK!');
    console.log(`   Sheet Title: ${response.data.properties.title}`);
    
    await ensureHeaders();
    return true;
  } catch (err) {
    console.error('❌ Sheet Connection Failed:', err.message);
    return false;
  }
}

module.exports = {
  createNewLead,        // 🆕 First msg → new row
  updateLead,           // 🆕 Any field update
  autoUpdateStatus,     // 🆕 Status auto-update
  markColdLeads,        // 🆕 24hr inactive
  findLeadRowByPhone,
  testConnection,
  // Legacy names (backward compatibility)
  addLeadToSheet: async (data) => updateLead(data.phone, {
    name: data.name,
    interest: data.interest,
    project: data.project,
    visitDate: data.visitDate,
    visitTime: data.visitTime,
    status: '✅ Site Visit Scheduled'
  }),
  isLeadDuplicate: async () => false, // Not needed anymore
};