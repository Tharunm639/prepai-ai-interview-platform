const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Roadmap = require('../models/Roadmap');

// @route   GET api/roadmaps
// @desc    Get all roadmaps for logged in user
router.get('/', auth, async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(roadmaps);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message || 'Server Error' });
  }
});

// @route   POST api/roadmaps
// @desc    Create a new roadmap
router.post('/', auth, async (req, res) => {
  try {
    const newRoadmap = new Roadmap({
      ...req.body,
      user: req.user.id
    });

    const roadmap = await newRoadmap.save();
    res.json(roadmap);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message || 'Server Error' });
  }
});

module.exports = router;
