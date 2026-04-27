const express = require('express');
const router = express.Router();
const Connection = require('../models/Connection');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST /api/connections/send-request
// @desc    Send a connection request
router.post('/send-request', authMiddleware, async (req, res) => {
  try {
    const { receiverId, matchedSkills } = req.body;
    
    // Check if connection already exists
    let existing = await Connection.findOne({
      $or: [
        { senderId: req.user.id, receiverId },
        { senderId: receiverId, receiverId: req.user.id }
      ]
    });

    if (existing) {
      return res.status(400).json({ message: 'Connection or request already exists' });
    }

    const newConnection = new Connection({
      senderId: req.user.id,
      receiverId,
      matchedSkills
    });

    await newConnection.save();
    res.json(newConnection);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/connections/update-status
// @desc    Accept or reject a request
router.post('/update-status', authMiddleware, async (req, res) => {
  try {
    const { connectionId, status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const connection = await Connection.findById(connectionId);
    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    // Only receiver can accept/reject
    if (connection.receiverId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    connection.status = status;
    await connection.save();

    res.json(connection);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/connections/my-connections
// @desc    Get all connections for user
router.get('/my-connections', authMiddleware, async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }]
    }).populate('senderId', 'name email').populate('receiverId', 'name email');

    res.json(connections);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
