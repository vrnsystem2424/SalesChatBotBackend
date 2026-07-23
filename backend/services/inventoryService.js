const { sheets } = require('../config/googleSheet');

const INVENTORY_SHEET_ID = process.env.INVENTORY_SHEET_ID;
const INVENTORY_TAB = process.env.INVENTORY_TAB || 'Inventory';
const PROJECT_DETAILS_TAB = process.env.PROJECT_DETAILS_TAB || 'Project Details';
const AMENITIES_TAB = process.env.AMENITIES_TAB || 'Amenities & specification';

// ────────────────────────────────────────────────
// CACHE (5 minutes)
// ────────────────────────────────────────────────
let inventoryCache = null;
let projectDetailsCache = null;
let amenitiesCache = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// ────────────────────────────────────────────────
// ✅ FETCH INVENTORY FROM SHEET
// ────────────────────────────────────────────────
async function fetchInventory() {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: INVENTORY_SHEET_ID,
      range: `${INVENTORY_TAB}!A2:L200`, // Skip header row
    });
    
    const rows = response.data.values || [];
    
    // Convert to structured objects
    const inventory = rows
      .filter(row => row[0]) // Only rows with data
      .map(row => ({
        no: row[0] || '',
        location: row[1] || '',
        project: row[2] || '',
        type: row[3] || '',
        block: row[4] || '',
        unitNo: row[5] || '',
        typeOfUnit: row[6] || '',
        dimension: row[7] || '',
        size: row[8] || '',
        budget: row[9] || '',
        status: row[10] || '',
        remarks: row[11] || '',
      }));
    
    console.log(`📦 Fetched ${inventory.length} inventory units`);
    return inventory;
  } catch (err) {
    console.error('❌ Fetch Inventory Error:', err.message);
    return [];
  }
}

// ────────────────────────────────────────────────
// ✅ FETCH PROJECT DETAILS
// ────────────────────────────────────────────────
async function fetchProjectDetails() {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: INVENTORY_SHEET_ID,
      range: `${PROJECT_DETAILS_TAB}!A2:Z100`,
    });
    
    const rows = response.data.values || [];
    console.log(`📋 Fetched ${rows.length} project details rows`);
    return rows;
  } catch (err) {
    console.error('❌ Fetch Project Details Error:', err.message);
    return [];
  }
}

// ────────────────────────────────────────────────
// ✅ FETCH AMENITIES
// ────────────────────────────────────────────────
async function fetchAmenities() {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: INVENTORY_SHEET_ID,
      range: `${AMENITIES_TAB}!A2:Z100`,
    });
    
    const rows = response.data.values || [];
    console.log(`🏊 Fetched ${rows.length} amenities rows`);
    return rows;
  } catch (err) {
    console.error('❌ Fetch Amenities Error:', err.message);
    return [];
  }
}

// ────────────────────────────────────────────────
// ✅ GET ALL DATA (WITH CACHE)
// ────────────────────────────────────────────────
async function getAllInventoryData(forceRefresh = false) {
  const now = Date.now();
  const cacheExpired = now - lastFetchTime > CACHE_DURATION;
  
  if (forceRefresh || cacheExpired || !inventoryCache) {
    console.log('🔄 Refreshing inventory data from Google Sheet...');
    
    inventoryCache = await fetchInventory();
    projectDetailsCache = await fetchProjectDetails();
    amenitiesCache = await fetchAmenities();
    lastFetchTime = now;
    
    console.log('✅ Inventory cache refreshed');
  } else {
    const ageMin = Math.round((now - lastFetchTime) / 60000);
    console.log(`💾 Using cached inventory data (${ageMin} min old)`);
  }
  
  return {
    inventory: inventoryCache,
    projectDetails: projectDetailsCache,
    amenities: amenitiesCache
  };
}

// ────────────────────────────────────────────────
// ✅ SEARCH INVENTORY BY QUERY
// ────────────────────────────────────────────────
async function searchInventory(query) {
  const { inventory } = await getAllInventoryData();
  const q = query.toLowerCase();
  
  const results = inventory.filter(unit => {
    return (
      unit.project.toLowerCase().includes(q) ||
      unit.location.toLowerCase().includes(q) ||
      unit.type.toLowerCase().includes(q) ||
      unit.typeOfUnit.toLowerCase().includes(q) ||
      unit.block.toLowerCase().includes(q) ||
      unit.unitNo.toLowerCase().includes(q)
    );
  });
  
  return results;
}

// ────────────────────────────────────────────────
// ✅ GET INVENTORY BY PROJECT
// ────────────────────────────────────────────────
async function getInventoryByProject(projectName) {
  const { inventory } = await getAllInventoryData();
  const q = projectName.toLowerCase();
  
  return inventory.filter(unit => 
    unit.project.toLowerCase().includes(q)
  );
}

// ────────────────────────────────────────────────
// ✅ GET INVENTORY BY TYPE (Plot/Flat/Duplex/Villa)
// ────────────────────────────────────────────────
async function getInventoryByType(type) {
  const { inventory } = await getAllInventoryData();
  const q = type.toLowerCase();
  
  return inventory.filter(unit => 
    unit.type.toLowerCase().includes(q) ||
    unit.typeOfUnit.toLowerCase().includes(q)
  );
}

// ────────────────────────────────────────────────
// ✅ FORMAT INVENTORY FOR AI PROMPT
// ────────────────────────────────────────────────
function formatInventoryForAI(units, maxUnits = 20) {
  if (!units || units.length === 0) {
    return 'No units available currently.';
  }
  
  const limited = units.slice(0, maxUnits);
  
  // Group by project
  const grouped = {};
  limited.forEach(unit => {
    const key = unit.project;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(unit);
  });
  
  let formatted = '';
  for (const [project, projectUnits] of Object.entries(grouped)) {
    formatted += `\n🏢 ${project} (${projectUnits[0].location}):\n`;
    projectUnits.forEach(unit => {
      formatted += `  - ${unit.type}${unit.block ? ` ${unit.block}` : ''}${unit.unitNo ? ` #${unit.unitNo}` : ''}: ${unit.typeOfUnit}`;
      if (unit.size) formatted += ` (${unit.size} sqft)`;
      if (unit.dimension) formatted += ` [${unit.dimension}]`;
      formatted += '\n';
    });
  }
  
  if (units.length > maxUnits) {
    formatted += `\n... and ${units.length - maxUnits} more units available.`;
  }
  
  return formatted;
}

// ────────────────────────────────────────────────
// ✅ GET INVENTORY SUMMARY (For AI Context)
// ────────────────────────────────────────────────
async function getInventorySummary() {
  const { inventory } = await getAllInventoryData();
  
  // Group by project
  const projectStats = {};
  inventory.forEach(unit => {
    const project = unit.project;
    if (!projectStats[project]) {
      projectStats[project] = {
        location: unit.location,
        total: 0,
        types: new Set(),
        sizes: []
      };
    }
    projectStats[project].total++;
    if (unit.type) projectStats[project].types.add(unit.type);
    if (unit.typeOfUnit) projectStats[project].types.add(unit.typeOfUnit);
    if (unit.size) projectStats[project].sizes.push(unit.size);
  });
  
  let summary = '\n📦 CURRENT INVENTORY SUMMARY:\n';
  for (const [project, stats] of Object.entries(projectStats)) {
    summary += `\n🏢 ${project} (${stats.location}):\n`;
    summary += `   - Total units: ${stats.total}\n`;
    summary += `   - Types: ${Array.from(stats.types).join(', ')}\n`;
    if (stats.sizes.length > 0) {
      const minSize = Math.min(...stats.sizes.map(s => parseFloat(s) || 0));
      const maxSize = Math.max(...stats.sizes.map(s => parseFloat(s) || 0));
      if (minSize && maxSize) {
        summary += `   - Size range: ${minSize} - ${maxSize} sqft\n`;
      }
    }
  }
  
  return summary;
}

// ────────────────────────────────────────────────
// ✅ TEST INVENTORY CONNECTION
// ────────────────────────────────────────────────
async function testInventoryConnection() {
  try {
    if (!INVENTORY_SHEET_ID) {
      console.error('❌ INVENTORY_SHEET_ID not set in .env');
      return false;
    }
    
    console.log('\n🧪 Testing Inventory Sheet connection...');
    console.log(`   Sheet ID: ${INVENTORY_SHEET_ID}`);
    console.log(`   Tabs: ${INVENTORY_TAB}, ${PROJECT_DETAILS_TAB}, ${AMENITIES_TAB}`);
    
    const inventory = await fetchInventory();
    console.log(`✅ Inventory Sheet Connected!`);
    console.log(`   Total units loaded: ${inventory.length}`);
    
    if (inventory.length > 0) {
      const projects = [...new Set(inventory.map(u => u.project))];
      console.log(`   Projects: ${projects.join(', ')}`);
    }
    
    return true;
  } catch (err) {
    console.error('❌ Inventory Connection Failed:', err.message);
    if (err.message.includes('permission')) {
      console.error('💡 Share inventory sheet with service account!');
    }
    return false;
  }
}

module.exports = {
  getAllInventoryData,
  searchInventory,
  getInventoryByProject,
  getInventoryByType,
  formatInventoryForAI,
  getInventorySummary,
  testInventoryConnection,
  fetchInventory
};