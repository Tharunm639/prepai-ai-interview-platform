const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  atsScore: Number,
  skills: [String],
  strengths: [String],
  weaknesses: [String],
  missingKeywords: [String],
  recommendedRoles: [String]
});

module.exports = mongoose.model('ResumeAnalysis', resumeSchema);
