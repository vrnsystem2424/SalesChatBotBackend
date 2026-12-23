const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  phoneNumber: { type: String, required: true, unique: true },
  contactName: { type: String, default: '' },
  lastMessage: { type: String, default: '' },
  lastMessageTime: { type: Date, default: Date.now },
  unreadCount: { type: Number, default: 0 },
  profilePic: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Conversation', conversationSchema);