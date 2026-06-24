const mongoose = require('mongoose');

const weekSchema = new mongoose.Schema({
  week: String,
  goals: [String],
  dailyPlan: [{
    day: String,
    task: String,
    resources: [String]
  }]
});

const roadmapSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetRole: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  skillGaps: [String],
  weeks: [weekSchema]
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
