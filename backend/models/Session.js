const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: String,
  category: String,
  userAnswer: String,
  score: Number,
  strengths: [String],
  weaknesses: [String],
  improvement: String,
  idealAnswer: String
});

const sessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: String,
  experience: String,
  difficulty: String,
  topics: [String],
  score: Number,
  totalQuestions: Number,
  date: {
    type: Date,
    default: Date.now
  },
  questions: [questionSchema]
});

module.exports = mongoose.model('Session', sessionSchema);
