const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

// GET MESSAGES FOR ONE CHANNEL
router.get("/:channelId", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 20;

  const messages = await Message.find({ channel: req.params.channelId })
    .sort({ timestamp: -1 })       // newest first
    .skip((page - 1) * limit)
    .limit(limit);

  res.json(messages.reverse());     // reverse to oldest → newest for UI
});


// SEND MESSAGE
router.post("/:channelId", async (req, res) => {
  try {
    const { sender, text } = req.body;
    const newMessage = new Message({ sender, text, channel: req.params.channelId });
    await newMessage.save();

    // Emit over socket.io
    const io = req.app.get("io");
    io.to(req.params.channelId).emit("receive-message", newMessage);

    res.json(newMessage);
  } catch (err) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

module.exports = router;
