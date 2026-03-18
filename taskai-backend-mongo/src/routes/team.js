// ============================================================
// src/routes/team.js — MongoDB version
// ============================================================
const router = require('express').Router()
const { User, Task, Project } = require('../config/db')
const { authenticate } = require('../middleware/auth')

// List all team members
router.get('/', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query

    let users
    if (project_id) {
      const project = await Project.findById(project_id)
      if (!project) return res.status(404).json({ error: 'Project not found.' })
      users = await User.find({ _id: { $in: project.members } }).select('-passwordHash').sort({ name: 1 })
    } else {
      users = await User.find({}).select('-passwordHash').sort({ name: 1 })
    }

    const team = users.map(u => ({ ...u.toObject(), id: u._id }))
    res.json({ team })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch team.' })
  }
})

// Get single member
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash')
    if (!user) return res.status(404).json({ error: 'User not found.' })
    res.json({ user: { ...user.toObject(), id: user._id } })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user.' })
  }
})

// Update member
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, role, status, color } = req.body
    const updates = {}
    if (name   !== undefined) updates.name   = name
    if (role   !== undefined) updates.role   = role
    if (status !== undefined) updates.status = status
    if (color  !== undefined) updates.color  = color

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash')
    if (!user) return res.status(404).json({ error: 'User not found.' })
    res.json({ user: { ...user.toObject(), id: user._id } })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user.' })
  }
})

module.exports = router
