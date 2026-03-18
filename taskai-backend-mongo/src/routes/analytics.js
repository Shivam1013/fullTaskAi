// ============================================================
// src/routes/analytics.js — MongoDB version
// ============================================================
const router = require('express').Router()
const { Task, User, Project } = require('../config/db')
const { authenticate } = require('../middleware/auth')
const mongoose = require('mongoose')

router.get('/overview', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query
    const pId = new mongoose.Types.ObjectId(project_id)

    // Tasks by status
    const byStatus = await Task.aggregate([
      { $match: { projectId: pId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { status: '$_id', count: 1, _id: 0 } },
    ])

    // Tasks by priority
    const byPriority = await Task.aggregate([
      { $match: { projectId: pId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $project: { priority: '$_id', count: 1, _id: 0 } },
    ])

    // Tasks per team member
    const project = await Project.findById(pId)
    const memberIds = project?.members || []
    const members = await User.find({ _id: { $in: memberIds } }).select('name avatar color')

    const byMember = await Promise.all(members.map(async (u) => {
      const task_count = await Task.countDocuments({ projectId: pId, assignees: u._id })
      return { name: u.name, avatar: u.avatar, color: u.color, task_count }
    }))
    byMember.sort((a, b) => b.task_count - a.task_count)

    // Totals
    const total      = await Task.countDocuments({ projectId: pId })
    const done       = await Task.countDocuments({ projectId: pId, status: 'done' })
    const inProgress = await Task.countDocuments({ projectId: pId, status: 'inprogress' })
    const overdue    = await Task.countDocuments({ projectId: pId, dueDate: { $lt: new Date() }, status: { $ne: 'done' } })

    const progressAgg = await Task.aggregate([
      { $match: { projectId: pId } },
      { $group: { _id: null, avg: { $avg: '$progress' } } },
    ])
    const avgProgress = Math.round(progressAgg[0]?.avg || 0)

    // Weekly (last 6 weeks)
    const sixWeeksAgo = new Date()
    sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42)

    const weekly = await Task.aggregate([
      { $match: { projectId: pId, createdAt: { $gte: sixWeeksAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: { $dateTrunc: { date: '$createdAt', unit: 'week' } } }
          },
          created:   { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { week: '$_id', created: 1, completed: 1, _id: 0 } },
    ])

    res.json({
      by_status:   byStatus,
      by_priority: byPriority,
      by_member:   byMember,
      totals: {
        total,
        done,
        in_progress:     inProgress,
        overdue,
        completion_rate: total > 0 ? Math.round(done / total * 100) : 0,
        avg_progress:    avgProgress,
      },
      weekly,
    })
  } catch (err) {
    console.error('Analytics error:', err)
    res.status(500).json({ error: 'Failed to load analytics.' })
  }
})

module.exports = router
