const mongoose = require('mongoose');

const userStateSchema = new mongoose.Schema({
  phoneNumber: { type: String, required: true, unique: true, index: true },
  
  // User info
  name: { type: String, default: '' },
  language: { type: String, enum: ['english', 'hinglish'], default: 'hinglish' },
  
  // Current context
  currentProject: { type: String, default: '' },        // "Signature Paradise"
  currentInterest: { type: String, default: '' },       // "3 BHK", "Plot", etc.
  budget: { type: String, default: '' },
  
  // Conversation stage
  stage: { 
    type: String, 
    enum: ['new', 'browsing', 'interested', 'visit_pending', 'visit_scheduled', 'bdm_approved', 'closed'],
    default: 'new' 
  },
  budgetPushed: { 
    type: Boolean, 
    default: false 
  },   // budget wala jawab ek baar de diya
  
  // Flags
  bdmApproved: { type: Boolean, default: false },
  bdmApprovedAt: { type: Date, default: null },
  bdmOfferPending: { type: Boolean, default: false },
  
  // Site visit
  visitAsked: { type: Boolean, default: false },        // Bot ne visit puchha
  askingVisitDate: { type: Boolean, default: false },
  askingVisitTime: { type: Boolean, default: false },
  visitDay: { type: String, default: '' },
  visitDate: { type: String, default: '' },
  visitTime: { type: String, default: '' },
  
  // Media tracking (anti-duplicate)
  mediaSentHistory: [{
    projectKey: String,
    sentAt: { type: Date, default: Date.now }
  }],
  
  // Last bot reply (anti-duplicate)
  lastBotReply: { type: String, default: '' },
  lastBotReplyAt: { type: Date, default: null },
  
  // All discussed projects
  discussedProjects: [{ type: String }],
  
}, { timestamps: true });

// Helper: Check if media was sent recently (5 min cooldown)
userStateSchema.methods.wasMediaSentRecently = function(projectKey, minutes = 5) {
  const cooldownMs = minutes * 60 * 1000;
  const recent = this.mediaSentHistory.find(m => 
    m.projectKey === projectKey && 
    (Date.now() - m.sentAt.getTime()) < cooldownMs
  );
  return !!recent;
};

// Helper: Mark media as sent
userStateSchema.methods.markMediaSent = function(projectKey) {
  // Remove old entry if exists
  this.mediaSentHistory = this.mediaSentHistory.filter(m => m.projectKey !== projectKey);
  this.mediaSentHistory.push({ projectKey, sentAt: new Date() });
  // Keep only last 10
  if (this.mediaSentHistory.length > 10) {
    this.mediaSentHistory = this.mediaSentHistory.slice(-10);
  }
};

// Helper: Add discussed project
userStateSchema.methods.addProject = function(projectName) {
  if (!this.discussedProjects.includes(projectName)) {
    this.discussedProjects.push(projectName);
  }
  this.currentProject = projectName;
};

module.exports = mongoose.model('UserState', userStateSchema);