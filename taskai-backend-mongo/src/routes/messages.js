// ============================================================
// src/routes/messages.js — MongoDB version
// ============================================================
const router = require('express').Router()
const { Message, Channel } = require('../config/db')
const { authenticate }    = require('../middleware/auth')
const { validateMessage } = require('../middleware/validate')

// Get messages for a channel
router.get('/', authenticate, async (req, res) => {
  try {
    const { channel_id, limit = 50, before } = req.query
    if (!channel_id) return res.status(400).json({ error: 'channel_id required' })

    const filter = { channelId: channel_id }
    if (before) filter._id = { $lt: before }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('senderId', 'id name avatar color')

    const formatted = messages.reverse().map(m => ({
      ...m.toObject(),
      id:           m._id,
      sender_name:  m.senderId?.name,
      sender_avatar:m.senderId?.avatar,
      sender_color: m.senderId?.color,
    }))

    res.json({ messages: formatted })
  } catch (err) { res.status(500).json({ error: 'Failed to fetch messages.' }) }
})

// Get all channels for a project
router.get('/channels', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query
    const channels = await Channel.find({ projectId: project_id }).sort({ createdAt: 1 })
    res.json({ channels: channels.map(c => ({ ...c.toObject(), id: c._id })) })
  } catch (err) { res.status(500).json({ error: 'Failed to fetch channels.' }) }
})

// Send a message (REST fallback)
router.post('/', authenticate, validateMessage, async (req, res) => {
  try {
    const { channel_id, text, type = 'text' } = req.body
    const msg = await Message.create({ channelId: channel_id, senderId: req.user.id, text, type })
    res.status(201).json({ message: { ...msg.toObject(), id: msg._id } })
  } catch (err) { res.status(500).json({ error: 'Failed to send message.' }) }
})

module.exports = router
