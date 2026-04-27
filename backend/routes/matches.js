const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET /api/matches/get-matches
// @desc    Get matched users based on complementary skills
router.get('/get-matches', authMiddleware, async (req, res) => {
  try {
    const myId = req.user.id;

    // 1. Get my skills
    const mySkills = await Skill.find({ userId: myId });
    const myLearnSkills = mySkills.filter(s => s.type === 'learn').map(s => s.skillName);
    const myTeachSkills = mySkills.filter(s => s.type === 'teach').map(s => s.skillName);

    if (myLearnSkills.length === 0 || myTeachSkills.length === 0) {
      return res.json([]); // Need both to make a 2-way match
    }

    // 2. Find users who teach what I want to learn
    const potentialTeachers = await Skill.find({
      userId: { $ne: myId },
      type: 'teach',
      skillName: { $in: myLearnSkills }
    }).populate('userId', 'name email bio');

    // Group teachers by userId
    const teacherMap = new Map();
    potentialTeachers.forEach(t => {
      const uIdStr = t.userId._id.toString();
      if (!teacherMap.has(uIdStr)) {
        teacherMap.set(uIdStr, {
          user: t.userId,
          theyTeachIWant: [],
          theyWantITeach: []
        });
      }
      teacherMap.get(uIdStr).theyTeachIWant.push(t.skillName);
    });

    // 3. Among those users, find who wants to learn what I teach
    const teacherIds = Array.from(teacherMap.keys());
    const theyWantSkills = await Skill.find({
      userId: { $in: teacherIds },
      type: 'learn',
      skillName: { $in: myTeachSkills }
    });

    theyWantSkills.forEach(w => {
      const uIdStr = w.userId.toString();
      if (teacherMap.has(uIdStr)) {
        teacherMap.get(uIdStr).theyWantITeach.push(w.skillName);
      }
    });

    // 4. Filter for actual 2-way matches and format response
    const matches = [];
    teacherMap.forEach((data, userId) => {
      if (data.theyWantITeach.length > 0) {
        matches.push({
          userId: userId,
          name: data.user.name,
          email: data.user.email,
          bio: data.user.bio,
          theyTeachIWant: data.theyTeachIWant,
          theyWantITeach: data.theyWantITeach
        });
      }
    });

    res.json(matches);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
