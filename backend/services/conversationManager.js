const Message = require('../models/Message');
const UserState = require('../models/UserState');

// ═══════════════════════════════════════
// Get or create user state
// ═══════════════════════════════════════
async function getUserState(phoneNumber) {
  let state = await UserState.findOne({ phoneNumber });
  if (!state) {
    state = await UserState.create({ phoneNumber });
  }
  return state;
}

// ═══════════════════════════════════════
// Update user state
// ═══════════════════════════════════════
async function updateUserState(phoneNumber, updates) {
  return await UserState.findOneAndUpdate(
    { phoneNumber },
    { $set: updates },
    { new: true, upsert: true }
  );
}

// ═══════════════════════════════════════
// Load conversation history for Gemini
// ═══════════════════════════════════════
async function loadConversationHistory(phoneNumber, limit = 10) {
  try {
    const messages = await Message.find({ phoneNumber, type: { $ne: 'document' } }) // PDF ka naam Gemini ki history me nahi
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    
    if (messages.length === 0) return [];
    
    messages.reverse();
    
    const history = [];
    let lastRole = null;
    
    for (const msg of messages) {
      if (!msg.content || msg.content.trim().length === 0) continue;
      
      const role = msg.direction === 'inbound' ? 'user' : 'model';
      const content = msg.content.trim();
      
      if (role === lastRole && history.length > 0) {
        // Merge consecutive same-role messages
        history[history.length - 1].parts[0].text += '\n' + content;
      } else {
        history.push({ role, parts: [{ text: content }] });
        lastRole = role;
      }
    }
    
    // Ensure history starts with 'user'
    while (history.length > 0 && history[0].role !== 'user') {
      history.shift();
    }
    
    // Remove trailing 'user' message (current message will be added)
    if (history.length > 0 && history[history.length - 1].role === 'user') {
      history.pop();
    }
    
    return history;
  } catch (err) {
    console.error('❌ Load history error:', err.message);
    return [];
  }
}

// ═══════════════════════════════════════
// Get last bot message (for context)
// ═══════════════════════════════════════
async function getLastBotMessage(phoneNumber) {
  try {
    const lastBot = await Message.findOne({ 
      phoneNumber, 
      direction: 'outbound',
      type: { $ne: 'document' }
    }).sort({ timestamp: -1 }).lean();
    
    return lastBot?.content || '';
  } catch (err) {
    return '';
  }
}

// ═══════════════════════════════════════
// Get recent user messages
// ═══════════════════════════════════════
async function getRecentUserMessages(phoneNumber, limit = 5) {
  try {
    const messages = await Message.find({ 
      phoneNumber, 
      direction: 'inbound' 
    }).sort({ timestamp: -1 }).limit(limit).lean();
    
    return messages.map(m => m.content).reverse();
  } catch (err) {
    return [];
  }
}

// ═══════════════════════════════════════
// Check if duplicate reply
// ═══════════════════════════════════════
async function isDuplicateReply(phoneNumber, replyText, withinSeconds = 60) {
  try {
    const state = await getUserState(phoneNumber);
    if (!state.lastBotReply || !state.lastBotReplyAt) return false;
    
    const timeDiff = (Date.now() - state.lastBotReplyAt.getTime()) / 1000;
    if (timeDiff > withinSeconds) return false;
    
    const normalize = (s) => s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
    const a = normalize(state.lastBotReply);
    const b = normalize(replyText);
    
    if (a === b) return true;
    if (a.substring(0, 40) === b.substring(0, 40) && a.length > 40) return true;
    
    if (a.length > 20 && b.length > 20) {
      const shorter = a.length < b.length ? a : b;
      const longer = a.length < b.length ? b : a;
      if (longer.includes(shorter) || shorter.includes(longer)) return true;
    }
    
    return false;
  } catch (err) {
    return false;
  }
}

// ═══════════════════════════════════════
// Track bot reply
// ═══════════════════════════════════════
async function trackBotReply(phoneNumber, replyText) {
  await updateUserState(phoneNumber, {
    lastBotReply: replyText,
    lastBotReplyAt: new Date()
  });
}

module.exports = {
  getUserState,
  updateUserState,
  loadConversationHistory,
  getLastBotMessage,
  getRecentUserMessages,
  isDuplicateReply,
  trackBotReply
};