const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const Conversation = require('../models/Conversation');
const Message      = require('../models/Message');

const ACCESS_TOKEN    = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const META_API_URL    = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

// ── All conversations ──
router.get('/conversations', async (req, res) => {
  try {
    const convos = await Conversation.find()
      .sort({ lastMessageTime: -1 })
      .limit(200);
    res.json(convos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Messages of one contact ──
router.get('/messages/:phoneNumber', async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const page  = parseInt(req.query.page) || 1;
    const limit = 50;

    const conversation = await Conversation.findOne({ phoneNumber });
    if (!conversation) return res.json([]);

    const messages = await Message.find({ conversationId: conversation._id })
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    await Conversation.updateOne({ phoneNumber }, { unreadCount: 0 });

    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Send message ──
router.post('/send', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    const io = req.app.get('io');

    if (!phoneNumber || !message) {
      return res.status(400).json({ error: 'phoneNumber and message required' });
    }

    // ✅ Step 1: WhatsApp API call
    console.log(`📤 Sending to ${phoneNumber}: ${message}`);

    const waResponse = await axios.post(META_API_URL, {
      messaging_product: 'whatsapp',
      recipient_type:    'individual',
      to:                phoneNumber,
      type:              'text',
      text: { preview_url: false, body: message },
    }, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type':  'application/json',
      },
      timeout: 15000,
    });

    const waMessageId = waResponse.data?.messages?.[0]?.id;
    console.log(`✅ WhatsApp sent! ID: ${waMessageId}`);

    // ✅ Step 2: MongoDB save
    const conversation = await Conversation.findOneAndUpdate(
      { phoneNumber },
      { lastMessage: message, lastMessageTime: new Date() },
      { returnDocument: 'after', upsert: true }
    );

    const newMessage = await Message.create({
      conversationId: conversation._id,
      phoneNumber,
      direction:   'outbound',
      type:        'text',
      content:     message,
      waMessageId: waMessageId || '',
      status:      'sent',
      timestamp:   new Date(),
    });

    // ✅ Step 3: Socket emit
    if (io) {
      io.emit('new_message', { conversation, message: newMessage });
    }

    res.json({ success: true, messageId: waMessageId });

  } catch (err) {
    const waError = err.response?.data?.error;
    console.error('❌ Send failed!');
    console.error('   Code:',    waError?.code    || 'N/A');
    console.error('   Message:', waError?.message || err.message);
    console.error('   Details:', JSON.stringify(err.response?.data || {}));

    res.status(500).json({
      error:   waError?.message || err.message,
      code:    waError?.code,
      details: err.response?.data || null
    });
  }
});

module.exports = router;