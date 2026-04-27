const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST /api/skills/add-skill
// @desc    Add a skill to teach or learn
router.post('/add-skill', authMiddleware, async (req, res) => {
  try {
    const { skillName, type } = req.body;

    if (!['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Type must be teach or learn' });
    }

    let skill = new Skill({
      userId: req.user.id,
      skillName: skillName.toLowerCase().trim(),
      type
    });

    await skill.save();
    res.json(skill);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/skills/my-skills
// @desc    Get logged in user's skills
router.get('/my-skills', authMiddleware, async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user.id });
    res.json(skills);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
