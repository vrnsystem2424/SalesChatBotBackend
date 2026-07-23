const { sheets, spreadsheetId } = require('../config/googleSheet');

// Get sheet name (default: Sheet1)
const SHEET_NAME = 'Leads';

// ────────────────────────────────────────────────
// ✅ ADD LEAD TO GOOGLE SHEET
// ────────────────────────────────────────────────
async function addLeadToSheet(leadData) {
  try {
    if (!spreadsheetId) {
      console.error('❌ SPREADSHEET_ID not set in .env');
      return false;
    }
    
    // Prepare row data
    const row = [
      leadData.timestamp || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      leadData.name || 'N/A',
      leadData.phone || 'N/A',
      leadData.interest || 'N/A',
      leadData.project || 'N/A',
      leadData.visitDate || 'N/A',
      leadData.visitTime || 'N/A',
      leadData.location || 'N/A',
      leadData.notes || ''
    ];
    
    // Append to sheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: spreadsheetId,
      range: `${SHEET_NAME}!A:I`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [row]
      }
    });
    
    console.log('✅ Lead added to Google Sheet!');
    console.log(`   ${leadData.name} | ${leadData.project} | ${leadData.visitDate}`);
    return true;
    
  } catch (err) {
    console.error('❌ Add to Sheet Error:', err.message);
    if (err.message.includes('permission') || err.message.includes('403')) {
      console.error('💡 TIP: Share sheet with service account email!');
    }
    if (err.message.includes('not found') || err.message.includes('404')) {
      console.error('💡 TIP: Check SPREADSHEET_ID in .env');
    }
    return false;
  }
}

// ────────────────────────────────────────────────
// ✅ CHECK DUPLICATE
// ────────────────────────────────────────────────
async function isLeadDuplicate(phone, visitDate, visitTime) {
  try {
    if (!spreadsheetId) return false;
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: spreadsheetId,
      range: `${SHEET_NAME}!A:I`,
    });
    
    const rows = response.data.values || [];
    const recentRows = rows.slice(-20);
    
    for (const row of recentRows) {
      if (row[2] === phone && row[5] === visitDate && row[6] === visitTime) {
        console.log(`⚠️ Duplicate lead detected for ${phone}`);
        return true;
      }
    }
    return false;
  } catch (err) {
    console.error('❌ Duplicate check error:', err.message);
    return false;
  }
}

// ────────────────────────────────────────────────
// ✅ TEST CONNECTION
// ────────────────────────────────────────────────
async function testConnection() {
  try {
    if (!spreadsheetId) {
      console.error('❌ SPREADSHEET_ID not set in .env');
      return false;
    }
    
    const response = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId,
    });
    
    console.log('✅ Google Sheet Connection OK!');
    console.log(`   Sheet Title: ${response.data.properties.title}`);
    console.log(`   Sheet ID: ${spreadsheetId}`);
    console.log(`   Worksheet: ${SHEET_NAME}`);
    return true;
  } catch (err) {
    console.error('❌ Sheet Connection Failed:', err.message);
    if (err.message.includes('permission') || err.message.includes('403')) {
      console.error('💡 Share sheet with service account email as Editor');
    }
    return false;
  }
}

module.exports = {
  addLeadToSheet,
  isLeadDuplicate,
  testConnection
};