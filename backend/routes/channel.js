const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Channel = require("../models/Channel");
const User = require("../models/User");

/* =======================================================
    CREATE CHANNEL
======================================================= */
router.post("/", auth, async (req, res) => {
  try {
    const { name, isPrivate } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Channel name is required" });
    }

    // Check duplicate in same department
    const exists = await Channel.findOne({
      name,
      department: req.user.department,
    });

    if (exists) {
      return res.status(400).json({
        error: "Channel already exists in your department",
      });
    }

    const channel = await Channel.create({
      name,
      isPrivate: isPrivate || false,
      createdBy: req.user.id,
      members: [req.user.id],
      department: req.user.department,
    });

    res.json(channel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create channel" });
  }
});

/* =======================================================
    GET ALL CHANNELS (By Department) - FINAL MERGED VERSION
======================================================= */
router.get("/", auth, async (req, res) => {
  try {
    const channels = await Channel.find({
      department: req.user.department,
    })
      .populate("members", "username email")
      .lean();

    const formatted = channels.map((c) => ({
      ...c,
      memberCount: c.members.length,
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error loading channels:", err);
    res.status(500).json({ error: "Failed to load channels" });
  }
});

/* =======================================================
    JOIN CHANNEL
======================================================= */
router.post("/:id/join", auth, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    channel.members.addToSet(req.user.id);
    await channel.save();

    res.json({ message: "Joined channel", channel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to join channel" });
  }
});

/* =======================================================
    LEAVE CHANNEL (Final Correct Version)
======================================================= */
router.post("/:id/leave", auth, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    // Creator cannot leave
    if (channel.createdBy.toString() === req.user.id) {
      return res.status(400).json({
        error: "Channel creator cannot leave the channel",
      });
    }

    // Not a member
    if (!channel.members.map(String).includes(req.user.id)) {
      return res
        .status(400)
        .json({ error: "You are not a member of this channel" });
    }

    // Remove user
    channel.members = channel.members.filter(
      (m) => m.toString() !== req.user.id
    );
    await channel.save();

    res.json({ message: "Left channel successfully" });
  } catch (err) {
    console.error("Error leaving channel:", err);
    res.status(500).json({ error: "Failed to leave channel" });
  }
});

/* =======================================================
    RENAME CHANNEL
======================================================= */
router.put("/:id", auth, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === "")
      return res.status(400).json({ error: "New name is required" });

    const channel = await Channel.findById(req.params.id);
    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    if (channel.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Only creator can rename channel" });
    }

    channel.name = name;
    await channel.save();

    res.json(channel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to rename channel" });
  }
});

/* =======================================================
    DELETE CHANNEL
======================================================= */
router.delete("/:id", auth, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    if (channel.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this channel" });
    }

    await channel.deleteOne();
    res.json({ message: "Channel deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete channel" });
  }
});

/* =======================================================
    ADD MEMBER (Private Channels Only)
======================================================= */
router.post("/:id/member", auth, async (req, res) => {
  try {
    const { userId } = req.body;

    const channel = await Channel.findById(req.params.id);
    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    if (channel.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Only creator can add members" });
    }

    channel.members.addToSet(userId);
    await channel.save();

    res.json(channel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add member" });
  }
});

/* =======================================================
    GET CHANNEL MEMBERS
======================================================= */
router.get("/:id/members", auth, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id).populate(
      "members",
      "email username department"
    );

    if (!channel)
      return res.status(404).json({ error: "Channel not found" });

    res.json(channel.members);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load members" });
  }
});

module.exports = router;
