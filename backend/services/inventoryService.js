const { sheets } = require('../config/googleSheet');

const INVENTORY_SHEET_ID = process.env.INVENTORY_SHEET_ID;
const INVENTORY_TAB = process.env.INVENTORY_TAB || 'MASTER DATABASE';
const PROJECT_DETAILS_TAB = process.env.PROJECT_DETAILS_TAB || 'All project data';
const RANGE_END = process.env.SHEET_RANGE_END || 'Z5000'; // was Z500 (rows after 500 were never loaded)

// Sheet har REFRESH_EVERY_MS me khud background me padhi jaati hai (client ke message ka intezaar nahi).
// Padhna fail ho to pichhla sahi data chalta rahe; data disk par bhi save hota hai (server restart ke baad bhi mile).
const fs = require('fs');
const path = require('path');
const CACHE_FILE = path.join(__dirname, '..', '.inventory_cache.json');
const REFRESH_EVERY_MS = 2 * 60 * 1000;   // 2 minute
const RETRY_AFTER_FAIL_MS = 30 * 1000;    // fail hone par 30 second baad dobara
let masterDatabaseCache = null;
let projectDetailsCache = null;
let parsedCache = null;
let lastFetchTime = 0;
let lastOkAt = 0;
let inflight = null;

try {
  const saved = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  if (saved && Array.isArray(saved.master) && saved.master.length) {
    masterDatabaseCache = saved.master;
    projectDetailsCache = Array.isArray(saved.project) ? saved.project : [];
    lastOkAt = saved.at || 0;
    console.log(`💾 Inventory: pichhla saved data file se liya (${masterDatabaseCache.length} rows, ${new Date(lastOkAt).toISOString()})`);
  }
} catch (_) { /* file nahi hai to koi baat nahi */ }

// Size limits for what is sent to Gemini
const MAX_INFO_CHARS = 14000;
const MAX_UNIT_CHARS = 14000;
const MAX_UNIT_ROWS = 150;
const MAX_CELL_CHARS = 300;

// ────────────────────────────────────────────────
// SMALL HELPERS
// ────────────────────────────────────────────────
const nk = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const clean = (v) => {
  const s = String(v ?? '').trim();
  return /^(blank|n\/a|na|-|—)$/i.test(s) ? '' : s;
};
const cut = (s, n = MAX_CELL_CHARS) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const colIdx = (headers, re) => headers.findIndex((h) => re.test(h));

function parseTable(values) {
  if (!values || !values.length) return { headers: [], rows: [] };
  const hi = values.findIndex((r) => (r || []).filter((c) => clean(c)).length >= 3);
  if (hi < 0) return { headers: [], rows: [] };
  const headers = (values[hi] || []).map((h, i) => clean(h) || `Col${i + 1}`);
  const rows = values
    .slice(hi + 1)
    .map((r) => headers.map((_, i) => clean(r?.[i])))
    .filter((r) => r.some(Boolean));
  return { headers, rows };
}

// ────────────────────────────────────────────────
// FETCH BOTH TABS (errors are now logged, not swallowed)
// ────────────────────────────────────────────────
let tabTitles = null;
async function resolveTabTitle(wanted) {
  if (!tabTitles) {
    const meta = await sheets.spreadsheets.get({
      spreadsheetId: INVENTORY_SHEET_ID,
      fields: 'sheets.properties.title'
    });
    tabTitles = (meta.data.sheets || []).map((x) => x.properties.title);
    console.log('📑 Tabs found in sheet:', tabTitles.map((t) => `"${t}"`).join(', '));
  }
  const w = nk(wanted);
  return (
    tabTitles.find((t) => t === wanted) ||
    tabTitles.find((t) => nk(t) === w) ||
    tabTitles.find((t) => nk(t).includes(w) || w.includes(nk(t))) ||
    null
  );
}

async function readTab(tab) {
  try {
    const title = await resolveTabTitle(tab);
    if (!title) {
      tabTitles = null;   // agli baar tab list dobara padho
      console.error(`❌ Tab '${tab}' not found. Set the exact tab name in .env (INVENTORY_TAB / PROJECT_DETAILS_TAB).`);
      return null;
    }
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: INVENTORY_SHEET_ID,
      range: `'${title.replace(/'/g, "''")}'`
    });
    const rows = res.data.values || [];
    return rows.length ? rows : null;   // khaali jawab ko fail maano, purana data na mitao
  } catch (e) {
    tabTitles = null;
    console.error(`❌ Could not read tab '${tab}':`, e.message);
    return null;
  }
}

// Sheet se naya data padho. Jo tab theek padha gaya sirf wahi badlo; fail hua to pichhla data waisa hi rahe.
function refreshFromSheet() {
  if (inflight) return inflight;
  inflight = (async () => {
    const [m, p] = await Promise.all([readTab(INVENTORY_TAB), readTab(PROJECT_DETAILS_TAB)]);
    let changed = false;
    if (m) { masterDatabaseCache = m; changed = true; }
    if (p) { projectDetailsCache = p; changed = true; }
    if (m && p) {
      lastFetchTime = Date.now();
      lastOkAt = lastFetchTime;
    } else {
      lastFetchTime = Date.now() - REFRESH_EVERY_MS + RETRY_AFTER_FAIL_MS;   // jaldi dobara koshish
      console.warn(`⚠️ Sheet poori nahi padh paya, ${masterDatabaseCache ? 'pichhla sahi data chal raha hai' : 'abhi koi data nahi'}.`);
    }
    if (changed) {
      parsedCache = null;
      if (masterDatabaseCache && masterDatabaseCache.length) {
        try { fs.writeFileSync(CACHE_FILE, JSON.stringify({ at: lastOkAt || Date.now(), master: masterDatabaseCache, project: projectDetailsCache || [] })); }
        catch (e) { console.warn('⚠️ Inventory file save nahi hui:', e.message); }
      }
    }
  })().catch((e) => console.error('❌ Inventory refresh error:', e.message)).finally(() => { inflight = null; });
  return inflight;
}

async function fetchAllSheetTabs(forceRefresh = false) {
  const stale = Date.now() - lastFetchTime >= REFRESH_EVERY_MS;
  if (!masterDatabaseCache || forceRefresh) {
    await refreshFromSheet();                 // pehli baar / zabardasti: data aane tak ruko
  } else if (stale) {
    refreshFromSheet();                       // purana data turant do, naya background me aa jayega
  }
  return { masterRows: masterDatabaseCache || [], projectRows: projectDetailsCache || [] };
}

// Server chalte hi aur phir har 2 minute me sheet khud padhte raho
refreshFromSheet();
const _inventoryTimer = setInterval(() => { refreshFromSheet(); }, REFRESH_EVERY_MS);
if (_inventoryTimer.unref) _inventoryTimer.unref();

// ────────────────────────────────────────────────
// PARSE INTO STRUCTURED DATA (every non-empty column is kept)
// ────────────────────────────────────────────────
async function getParsed() {
  const { masterRows, projectRows } = await fetchAllSheetTabs();
  if (parsedCache) return parsedCache;

  // ---- All project data ----
  const pt = parseTable(projectRows);
  const pH = pt.headers;
  const iName = colIdx(pH, /project\s*name/i);
  const iCode = colIdx(pH, /project\s*code/i);
  const iSection = colIdx(pH, /^section/i);
  const iItem = colIdx(pH, /item|field/i);
  const iValue = colIdx(pH, /value|detail|actual/i);
  const iSno = colIdx(pH, /^s\.?\s*no/i);
  const pSkip = new Set([iName, iCode, iSection, iItem, iValue, iSno].filter((i) => i >= 0));

  // learn project code -> name
  const codeToName = {};
  pt.rows.forEach((r) => {
    if (iName >= 0 && iCode >= 0 && r[iName] && r[iCode]) codeToName[nk(r[iCode])] = r[iName].trim();
  });
  const projectOf = (name, code) =>
    (name && name.trim()) || codeToName[nk(code)] || (code ? code.trim() : '');

  const info = [];
  for (const row of pt.rows) {
    const project = projectOf(iName >= 0 ? row[iName] : '', iCode >= 0 ? row[iCode] : '');
    if (!project) continue;
    const section = iSection >= 0 ? row[iSection] : '';
    const item = iItem >= 0 ? row[iItem] : '';
    const value = iValue >= 0 ? row[iValue] : '';
    let text = item ? cut(item) : '';
    if (value) text += (text ? ': ' : '') + cut(value);
    const extras = [];
    pH.forEach((h, i) => {
      if (pSkip.has(i) || !row[i]) return;
      extras.push(`${h}: ${cut(row[i])}`);
    });
    if (extras.length) text += (text ? ' | ' : '') + extras.join(' | ');
    if (text) info.push({ project, section: section || '', text });
  }

  // ---- MASTER DATABASE (units) ----
  const mt = parseTable(masterRows);
  const mH = mt.headers;
  let mName = colIdx(mH, /project\s*name/i);
  if (mName < 0) mName = colIdx(mH, /project(?!\s*code)/i);
  const mCode = colIdx(mH, /project\s*code/i);
  const mStatus = colIdx(mH, /status/i);
  const mSkip = new Set([mName, mCode, colIdx(mH, /^s\.?\s*no/i)].filter((i) => i >= 0));

  const units = [];
  for (const row of mt.rows) {
    const project = projectOf(mName >= 0 ? row[mName] : row[2], mCode >= 0 ? row[mCode] : '');
    if (!project || nk(project) === 'projectname') continue;
    const st = mStatus >= 0 ? row[mStatus].toLowerCase() : '';
    let status = 'unknown';
    if (/avail|open|free|unsold/.test(st)) status = 'available';
    else if (/sold|book|regist/.test(st)) status = 'sold';
    else if (/hold|block|reserv/.test(st)) status = 'hold';
    const f = {};
    const bits = [];
    mH.forEach((h, i) => {
      if (mSkip.has(i) || !row[i]) return;
      const label = h.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
      f[label] = row[i];
      if (/maps\s*link/i.test(h)) return;
      bits.push(`${label}=${cut(row[i], 80)}`);
    });
    const text = bits.join(' | ');
    if (text) units.push({ project, status, text, f });
  }

  const projects = [...new Set([...info.map((r) => r.project), ...units.map((u) => u.project)])];
  parsedCache = { info, units, projects, hasStatus: mStatus >= 0, masterHeaders: mH, projectHeaders: pH };
  return parsedCache;
}

function resolveProject(projects, nameOrText) {
  const t = nk(nameOrText);
  if (!t) return null;
  return (
    projects.find((p) => nk(p) === t) ||
    projects.find((p) => t.includes(nk(p)) || nk(p).includes(t)) ||
    null
  );
}

// Detect project from customer's message (handles "paradise", "heights", "english"...)
function detectProjectInText(projects, text) {
  const t = String(text || '').toLowerCase();
  if (!t) return null;
  const generic = new Set(['ultimate', 'signature', 'group']);
  for (const p of projects) {
    const tokens = p.toLowerCase().split(/\s+/).filter((w) => w.length >= 4 && !generic.has(w));
    if (nk(t).includes(nk(p)) || tokens.some((w) => t.includes(w))) return p;
  }
  // common misspellings
  if (/pardise|paradice|pardice|peradise/.test(t)) return projects.find((p) => /paradise/i.test(p)) || null;
  return null;
}

// ────────────────────────────────────────────────
// QUERY → WHICH ROWS TO SEND
// ────────────────────────────────────────────────
function pickSections(q) {
  const sel = [];
  if (/amenit|aminit|suvidha|facilit|sports|gym|club|pool|garden|security|cctv|parking|lift|power backup/.test(q)) sel.push(/amenit/i);
  if (/distance|\bdur\b|door|nearby|near|hospital|school|college|mall|airport|station|market|landmark|\bkm\b|metro|highway|connectivity|road|park|lake|river|police|bank|temple|dmart|aiims/.test(q)) sel.push(/landmark|location fab/i);
  if (/price|pricing|rate|cost|charges|registry|maintenance|maintainance|payment|emi|loan|kimat|daam/.test(q)) sel.push(/pricing|location fab/i);
  if (/location|address|kahan|map|link|brochure|video/.test(q)) sel.push(/project details|links/i);
  if (/acre|area|floor|tower|block|total|type|residential|commercial|flats?|shops?|duplex|plots?|size/.test(q)) sel.push(/project details|inventory/i);
  if (/invest|appreciation|return|benefit|advantage|why|safe|family|growth/.test(q)) sel.push(/location fab/i);
  return sel;
}

const DIR_RE = {
  east: /\beast\b|purab/i,
  west: /\bwest\b|paschim/i,
  north: /\bnorth\b|uttar/i,
  south: /\bsouth\b|dakshin/i
};

// Customer preferences from a message (corner / non-corner / garden / direction / size / unit no.)
function parsePrefs(q) {
  q = String(q || '').toLowerCase();
  const p = {};
  if (/non[\s-]*corner|not\s+corner|corner\s+(nahi|nhi|nahin)|bina\s+corner|without\s+corner/.test(q)) p.corner = 'no';
  else if (/corner/.test(q)) p.corner = 'yes';
  if (/garden/.test(q)) p.garden = 'yes';
  for (const [name, re] of Object.entries(DIR_RE)) if (re.test(q)) { p.direction = name; break; }
  const sz =
    q.match(/(\d{3,5})(?:\.\d+)?\s*(?:sq\.?\s*ft|sqft|square\s*f(?:ee|oo)t|sq\s*feet)/) ||
    q.match(/\b(\d{3,5})\b\s*(?:ka|ke|wala|wali)?\s*(?:plot|size)/);
  if (sz) p.size = parseInt(sz[1], 10);
  const pm = q.match(/\b(?:no|number|num|nos)\b\.?\s*(\d{1,4})/);
  if (pm) p.unitNo = pm[1];
  return p;
}

function field(u, re) {
  for (const k of Object.keys(u.f || {})) if (re.test(k)) return u.f[k];
  return '';
}
const isYes = (v) => /^(y|yes|true|1|haan|ha)\b/i.test(String(v || '').trim());
function areaOf(u) {
  const v = field(u, /^plot area/i) || field(u, /^built-?up area/i) || field(u, /area/i);
  const n = parseFloat(String(v).replace(/,/g, ''));
  return Number.isNaN(n) ? null : n;
}

function filterUnits(units, q, prefs) {
  prefs = prefs || parsePrefs(q);
  const wantsSold = /\b(sold|booked|bik)\b/.test(q);
  let list = units.filter((u) => (wantsSold ? u.status === 'sold' : u.status === 'available' || u.status === 'unknown'));
  const notes = [];
  const filters = [];

  if (prefs.corner === 'yes') filters.push([(u) => isYes(field(u, /corner/i)), 'corner']);
  if (prefs.corner === 'no') filters.push([(u) => !isYes(field(u, /corner/i)), 'non-corner']);
  if (prefs.garden) filters.push([(u) => isYes(field(u, /garden/i)), 'garden facing']);
  if (prefs.direction) {
    const re = DIR_RE[prefs.direction];
    filters.push([(u) => re.test(field(u, /^facing/i) || ''), `${prefs.direction} facing`]);
  }
  if (prefs.unitNo) {
    const rx = new RegExp(`(^|[^0-9])${prefs.unitNo}([^0-9]|$)`);
    filters.push([(u) => rx.test(field(u, /unit\s*no/i) || u.text), `number ${prefs.unitNo}`]);
  }

  if (filters.length) {
    const filtered = list.filter((u) => filters.every(([fn]) => fn(u)));
    notes.push(
      filtered.length
        ? `Customer preferences applied: ${filters.map((x) => x[1]).join(' + ')} → ${filtered.length} ${wantsSold ? 'sold' : 'available'} units found (use this exact number if asked how many).`
        : `NO ${wantsSold ? 'sold' : 'available'} unit matches: ${filters.map((x) => x[1]).join(' + ')}.`
    );
    list = filtered;
  }

  // "kon kon se facing hai" → summary by facing
  if (/facing|disha|direction/.test(q) && !prefs.direction) {
    const counts = {};
    list.forEach((u) => {
      const v = field(u, /^facing/i);
      if (v) counts[v] = (counts[v] || 0) + 1;
    });
    const summary = Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(', ');
    if (summary) notes.push(`Available units by facing → ${summary}.`);
  }

  // size preference → closest size first
  if (prefs.size) {
    const d = (a) => (a == null ? Infinity : Math.abs(a - prefs.size));
    const withArea = list.map((u) => ({ u, a: areaOf(u) }));
    withArea.sort((x, y) => {
      const dx = d(x.a), dy = d(y.a);
      return dx === dy ? 0 : dx < dy ? -1 : 1;
    });
    list = withArea.map((x) => x.u);
    const near = withArea.filter((x) => x.a != null && Math.abs(x.a - prefs.size) <= prefs.size * 0.1).length;
    notes.push(`Customer wants about ${prefs.size} sqft. Units below are sorted closest-size first; ${near} units are within ±10% of that size.`);
  }
  return { list, notes };
}

function capLines(lines, maxChars, maxRows = Infinity) {
  const out = [];
  let size = 0;
  for (const l of lines) {
    if (out.length >= maxRows || size + l.length > maxChars) break;
    out.push(l);
    size += l.length + 1;
  }
  return { out, truncated: out.length < lines.length };
}

// ────────────────────────────────────────────────
// MAIN: context for Gemini  (signature unchanged: userMessage, projectName)
// ────────────────────────────────────────────────
async function buildAIContext(userMessage = '', projectName = '', prefsOverride = null) {
  const data = await getParsed();
  const q = String(userMessage || '').toLowerCase();
  const target =
    resolveProject(data.projects, projectName) || detectProjectInText(data.projects, q);
  const parts = [];

  // 1) Exact counts (computed in code)
  const countLines = [];
  for (const p of data.projects) {
    const u = data.units.filter((x) => x.project === p);
    if (!u.length) continue;
    const c = (s) => u.filter((x) => x.status === s).length;
    countLines.push(
      data.hasStatus
        ? `- ${p}: total ${u.length}, available ${c('available')}, sold ${c('sold')}, on hold ${c('hold')}`
        : `- ${p}: total ${u.length} units listed`
    );
  }
  if (countLines.length) parts.push(`EXACT UNIT COUNTS (computed from MASTER DATABASE):\n${countLines.join('\n')}`);

  if (!target) {
    parts.push(
      `No specific project selected yet. Projects: ${data.projects.join(', ')}. ` +
      `If the customer's question depends on the project, ask politely which project.`
    );
    return parts.join('\n\n');
  }

  // 2) Project information rows
  const sel = pickSections(q);
  let infoRows = data.info.filter((r) => r.project === target);
  if (sel.length) {
    const matched = infoRows.filter((r) => sel.some((re) => re.test(r.section)));
    if (matched.length) infoRows = matched;
  }
  const infoCap = capLines(infoRows.map((r) => `[${r.section || 'Info'}] ${r.text}`), MAX_INFO_CHARS);
  parts.push(
    `PROJECT INFORMATION — ${target} (every fact below is from our sheet; amenity names are items, distances are in km):\n` +
    (infoCap.out.length ? infoCap.out.join('\n') : '(no project information rows found for this project)') +
    (infoCap.truncated ? '\n(…more rows exist)' : '')
  );

  // 3) Units
  const unitRelevant =
    /plot|flat|unit|corner|facing|east|west|north|south|purab|paschim|uttar|dakshin|available|avail|kitne|kitni|khali|bacha|size|sqft|sq ft|rate|price|bhk|no\b|number|booked|sold|duplex|villa/.test(q) ||
    !sel.length;
  if (unitRelevant) {
    const mine = data.units.filter((u) => u.project === target);
    if (mine.length) {
      const { list, notes } = filterUnits(mine, q, prefsOverride || parsePrefs(q));
      const unitCap = capLines(list.map((u) => `• ${u.text} | status=${u.status}`), MAX_UNIT_CHARS, MAX_UNIT_ROWS);
      parts.push(
        `UNITS — ${target} (${list.length} matching rows)${notes.length ? '\n' + notes.join('\n') : ''}\n` +
        (unitCap.out.length ? unitCap.out.join('\n') : '(none)') +
        (unitCap.truncated ? `\n(showing first ${unitCap.out.length}; more exist — tell customer there are more)` : '')
      );
    }
  }

  return parts.join('\n\n');
}

// ────────────────────────────────────────────────
// EXISTING EXPORTS (kept so other files don't break)
// ────────────────────────────────────────────────
async function getDynamicProjects() {
  const d = await getParsed();
  return d.projects;
}

async function getInventorySummary() {
  const { masterRows, projectRows } = await fetchAllSheetTabs();
  let text = '=== LIVE REAL ESTATE DATABASE (GOOGLE SHEETS) ===\n\n';
  if (masterRows.length) {
    text += `📋 TAB: MASTER INVENTORY DATABASE (${masterRows.length} rows):\n`;
    masterRows.forEach((row, idx) => {
      if (idx === 0) return;
      const cells = row.filter((c) => c && c.toString().trim() !== '');
      if (cells.length) text += `Row ${idx + 1}: ${cells.join(' | ')}\n`;
    });
  }
  if (projectRows.length) {
    text += `\n📍 TAB: PROJECT DETAILS & LANDMARK DISTANCES:\n`;
    projectRows.forEach((row) => {
      const cells = row.filter((c) => c && c.toString().trim() !== '');
      if (cells.length) text += `${cells.join(' | ')}\n`;
    });
  }
  return text + '\n==========================================================\n';
}

async function getAllInventoryData(forceRefresh = false) {
  const { masterRows } = await fetchAllSheetTabs(forceRefresh);
  return { rawRows: masterRows };
}

async function searchInventory(query) {
  const { masterRows } = await fetchAllSheetTabs();
  const q = String(query || '').toLowerCase();
  return (masterRows || []).filter((r) => r.some((cell) => String(cell).toLowerCase().includes(q)));
}

async function getInventoryByProject(projectName) { return searchInventory(projectName); }
async function getInventoryByType(type) { return searchInventory(type); }
function formatInventoryForAI(units) { return JSON.stringify(units || []); }

async function testInventoryConnection() {
  try {
    const { masterRows, projectRows } = await fetchAllSheetTabs(true);
    const d = await getParsed();
    const byProject = {};
    d.info.forEach((r) => { byProject[r.project] = (byProject[r.project] || 0) + 1; });
    console.log(`✅ Inventory tabs loaded: ${masterRows.length} master rows, ${projectRows.length} project-data rows`);
    console.log('   📋 Project info rows:', JSON.stringify(byProject));
    console.log('   🗂️  Sections:', [...new Set(d.info.map((r) => r.section))].join(', ') || '(none)');
    console.log(`   🏠 Units: ${d.units.length} | Master headers: ${d.masterHeaders.join(', ')}`);
    return masterRows.length > 0 || projectRows.length > 0;
  } catch (e) {
    console.error('❌ Inventory connection failed:', e.message);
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
  getDynamicProjects,
  buildAIContext,
  parsePrefs,
  testInventoryConnection
};