// ============================================================
// src/routes/projects.js — MongoDB version
// ============================================================
const router = require('express').Router()
const { Project, Task, User } = require('../config/db')
const { authenticate }    = require('../middleware/auth')
const { validateProject } = require('../middleware/validate')

// List all projects for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user.id })
      .populate('ownerId', 'id name avatar color')
      .sort({ createdAt: -1 })

    // Attach counts
    const enriched = await Promise.all(projects.map(async (p) => {
      const taskCount = await Task.countDocuments({ projectId: p._id })
      return { ...p.toObject(), id: p._id, task_count: taskCount, member_count: p.members.length }
    }))

    res.json({ projects: enriched })
  } catch (err) { res.status(500).json({ error: 'Failed to fetch projects.' }) }
})

// Create project
router.post('/', authenticate, validateProject, async (req, res) => {
  try {
    const { name, description, color, due_date, member_ids = [] } = req.body

    const allMembers = [...new Set([String(req.user.id), ...member_ids])]

    const project = await Project.create({
      name,
      description,
      color:    color || '#6c63ff',
      ownerId:  req.user.id,
      members:  allMembers,
      dueDate:  due_date || null,
    })

    res.status(201).json({ project: { ...project.toObject(), id: project._id } })
  } catch (err) { res.status(500).json({ error: 'Failed to create project.' }) }
})

// Get single project
router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members', 'id name avatar color')
    if (!project) return res.status(404).json({ error: 'Project not found.' })
    res.json({ project: { ...project.toObject(), id: project._id } })
  } catch (err) { res.status(500).json({ error: 'Failed to fetch project.' }) }
})

// Update project
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, description, color, due_date } = req.body
    const updates = {}
    if (name        !== undefined) updates.name        = name
    if (description !== undefined) updates.description = description
    if (color       !== undefined) updates.color       = color
    if (due_date    !== undefined) updates.dueDate     = due_date

    const project = await Project.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.json({ project: { ...project.toObject(), id: project._id } })
  } catch (err) { res.status(500).json({ error: 'Failed to update project.' }) }
})

// Delete project
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await Project.findOneAndDelete({ _id: req.params.id, ownerId: req.user.id })
    res.json({ message: 'Project deleted.' })
  } catch (err) { res.status(500).json({ error: 'Failed to delete project.' }) }
})

module.exports = router
