const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  phoneNumber: { type: String, required: true },
  direction: { type: String, enum: ['inbound', 'outbound'], required: true },
  type: { type: String, default: 'text' }, // text, image, document etc
  content: { type: String, default: '' },
  mediaUrl: { type: String, default: '' },
  waMessageId: { type: String, default: '', index: true }, // WhatsApp ka original msg ID
  status: { type: String, default: 'sent' }, // sent, delivered, read, failed
  errorReason: { type: String, default: '' }, // status 'failed' ho to WhatsApp ki batayi wajah
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);