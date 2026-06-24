const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ResumeAnalysis = require('../models/Resume');

// @route   GET api/resumes
// @desc    Get all resume analyses for logged in user
router.get('/', auth, async (req, res) => {
  try {
    const analyses = await ResumeAnalysis.find({ user: req.user.id }).sort({ date: -1 });
    res.json(analyses);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message || 'Server Error' });
  }
});

// @route   POST api/resumes
// @desc    Create a new resume analysis
router.post('/', auth, async (req, res) => {
  try {
    const newAnalysis = new ResumeAnalysis({
      ...req.body,
      user: req.user.id
    });

    const analysis = await newAnalysis.save();
    res.json(analysis);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message || 'Server Error' });
  }
});

module.exports = router;
