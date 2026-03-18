// ============================================================
// src/controllers/tasksController.js
// Full CRUD for tasks, subtasks, and comments (MongoDB).
// ============================================================

const { Task, User } = require('../config/db')

// ---- Helper: populate assignees for response ----
function populateTask(q) {
  return q
    .populate('assignees', 'id name avatar color')
    .populate('createdBy', 'id name avatar color')
    .populate('comments.userId', 'id name avatar color')
}

// ---- GET ALL TASKS ----
async function getAll(req, res) {
  try {
    const { project_id, status, priority, assignee_id } = req.query

    const filter = {}
    if (project_id)  filter.projectId = project_id
    if (status)      filter.status    = status
    if (priority)    filter.priority  = priority
    if (assignee_id) filter.assignees = assignee_id

    const tasks = await populateTask(Task.find(filter).sort({ createdAt: -1 }))

    // Add subtask counts
    const formatted = tasks.map(t => {
      const obj = t.toObject({ virtuals: true })
      obj.id              = obj._id
      obj.subtask_count      = obj.subtasks.length
      obj.subtask_done_count = obj.subtasks.filter(s => s.done).length
      return obj
    })

    res.json({ tasks: formatted, count: formatted.length })
  } catch (err) {
    console.error('getAll tasks error:', err)
    res.status(500).json({ error: 'Failed to fetch tasks.' })
  }
}

// ---- GET SINGLE TASK ----
async function getOne(req, res) {
  try {
    const task = await populateTask(Task.findById(req.params.id))
    if (!task) return res.status(404).json({ error: 'Task not found.' })
    res.json({ task: { ...task.toObject(), id: task._id } })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task.' })
  }
}

// ---- CREATE TASK ----
async function create(req, res) {
  try {
    const {
      title, description, priority = 'medium', status = 'todo',
      due_date, project_id, tags = [], assignee_ids = [],
      ai_generated = false, subtask_titles = [],
    } = req.body

    const subtasks = subtask_titles.map((t, i) => ({ title: t, done: false, position: i }))

    const task = await Task.create({
      title, description, priority, status,
      dueDate:      due_date || null,
      projectId:    project_id,
      createdBy:    req.user.id,
      assignees:    assignee_ids,
      aiGenerated:  ai_generated,
      tags,
      subtasks,
    })

    const populated = await populateTask(Task.findById(task._id))
    res.status(201).json({ task: { ...populated.toObject(), id: populated._id }, message: 'Task created successfully!' })
  } catch (err) {
    console.error('Create task error:', err)
    res.status(500).json({ error: 'Failed to create task.' })
  }
}

// ---- UPDATE TASK ----
async function update(req, res) {
  try {
    const { title, description, priority, status, progress, due_date, tags, assignee_ids } = req.body

    const updates = {}
    if (title       !== undefined) updates.title       = title
    if (description !== undefined) updates.description = description
    if (priority    !== undefined) updates.priority    = priority
    if (status      !== undefined) updates.status      = status
    if (progress    !== undefined) updates.progress    = progress
    if (due_date    !== undefined) updates.dueDate     = due_date || null
    if (tags        !== undefined) updates.tags        = tags
    if (assignee_ids !== undefined) updates.assignees  = assignee_ids

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update.' })
    }

    const task = await populateTask(
      Task.findByIdAndUpdate(req.params.id, updates, { new: true })
    )
    if (!task) return res.status(404).json({ error: 'Task not found.' })

    res.json({ task: { ...task.toObject(), id: task._id }, message: 'Task updated.' })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task.' })
  }
}

// ---- DELETE TASK ----
async function remove(req, res) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id)
    if (!task) return res.status(404).json({ error: 'Task not found.' })
    res.json({ message: 'Task deleted.', id: req.params.id })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task.' })
  }
}

// ---- MOVE TASK (drag-drop) ----
async function move(req, res) {
  try {
    const { status } = req.body
    const updates = { status }
    if (status === 'done') updates.progress = 100

    const task = await populateTask(
      Task.findByIdAndUpdate(req.params.id, updates, { new: true })
    )
    if (!task) return res.status(404).json({ error: 'Task not found.' })

    res.json({ task: { ...task.toObject(), id: task._id } })
  } catch (err) {
    res.status(500).json({ error: 'Failed to move task.' })
  }
}

// ---- ADD SUBTASK ----
async function addSubtask(req, res) {
  try {
    const { title } = req.body

    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ error: 'Task not found.' })

    task.subtasks.push({ title, done: false, position: task.subtasks.length })
    await task.save()

    const newSubtask = task.subtasks[task.subtasks.length - 1]
    res.status(201).json({ subtask: { ...newSubtask.toObject(), id: newSubtask._id } })
  } catch (err) {
    res.status(500).json({ error: 'Failed to add subtask.' })
  }
}

// ---- TOGGLE SUBTASK ----
async function toggleSubtask(req, res) {
  try {
    const { id, sid } = req.params

    const task = await Task.findById(id)
    if (!task) return res.status(404).json({ error: 'Task not found.' })

    const subtask = task.subtasks.id(sid)
    if (!subtask) return res.status(404).json({ error: 'Subtask not found.' })

    subtask.done = !subtask.done

    // Recalculate progress
    const total    = task.subtasks.length
    const doneCount = task.subtasks.filter(s => s.done).length
    task.progress  = total > 0 ? Math.round((doneCount / total) * 100) : task.progress

    await task.save()

    res.json({ subtask: { ...subtask.toObject(), id: subtask._id }, progress: task.progress })
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle subtask.' })
  }
}

// ---- ADD COMMENT ----
async function addComment(req, res) {
  try {
    const { text } = req.body

    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ error: 'Task not found.' })

    task.comments.push({ userId: req.user.id, text })
    await task.save()

    // Populate the newly added comment's user
    const savedTask = await Task.findById(task._id).populate('comments.userId', 'id name avatar color')
    const comment   = savedTask.comments[savedTask.comments.length - 1]
    const u         = comment.userId

    res.status(201).json({
      comment: {
        id:           comment._id,
        text:         comment.text,
        createdAt:    comment.createdAt,
        author_name:  u?.name,
        author_avatar:u?.avatar,
        author_color: u?.color,
      },
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to add comment.' })
  }
}

module.exports = { getAll, getOne, create, update, remove, move, addSubtask, toggleSubtask, addComment }
