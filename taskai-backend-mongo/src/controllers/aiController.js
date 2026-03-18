// ============================================================
// src/controllers/aiController.js — MongoDB + Gemini version
// ============================================================

const { GoogleGenerativeAI } = require('@google/generative-ai')
const { Task, User, Project, Document } = require('../config/db')
const mongoose = require('mongoose')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const MODEL = 'gemini-2.0-flash'

async function callClaude(systemPrompt, userMessage) {
  const model = genAI.getGenerativeModel({ model: MODEL, systemInstruction: systemPrompt })
  const result = await model.generateContent(userMessage)
  return result.response.text()
}

function parseJSON(text) {
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean)
}

// ============================================================
// ENDPOINT 1: Natural Language → Structured Task
// ============================================================
async function createTaskFromNL(req, res) {
  try {
    const { description, project_id } = req.body
    if (!description?.trim()) return res.status(400).json({ error: 'Description is required.' })

    let teamContext = ''
    if (project_id) {
      const project = await Project.findById(project_id).populate('members', 'name role')
      teamContext = (project?.members || []).map(m => `${m.name} (${m.role})`).join(', ')
    }

    const result = await callClaude(
      'You are a project management AI. Convert task descriptions to structured JSON. Respond ONLY with valid JSON, no markdown, no explanation.',
      `Convert this task description to a structured task.
Description: "${description}"
Team: ${teamContext || 'Not specified'}

Return JSON:
{
  "title": "clear task title (max 60 chars)",
  "description": "detailed 2-3 sentence description",
  "priority": "high|medium|low",
  "estimated_hours": number,
  "tags": ["tag1", "tag2"],
  "suggested_assignee_name": "team member name or null",
  "subtask_titles": ["subtask 1", "subtask 2"],
  "suggested_due_days": number
}`
    )

    const taskData = parseJSON(result)

    if (taskData.suggested_due_days) {
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + taskData.suggested_due_days)
      taskData.suggested_due_date = dueDate.toISOString().slice(0, 10)
    }

    res.json({ task: taskData, ai_generated: true })
  } catch (err) {
    console.error('AI create task error:', err)
    res.status(500).json({ error: 'AI task creation failed. Check your API key.' })
  }
}

// ============================================================
// ENDPOINT 2: Project Health Insights
// ============================================================
async function getInsights(req, res) {
  try {
    const { project_id } = req.body
    const pId = new mongoose.Types.ObjectId(project_id)

    const tasks = await Task.find({ projectId: pId }).select('title status priority dueDate progress assignees')
    const project = await Project.findById(pId).populate('members', 'name role')

    const teamWorkload = await Promise.all((project?.members || []).map(async (u) => {
      const active = await Task.countDocuments({ projectId: pId, assignees: u._id, status: { $ne: 'done' } })
      return { name: u.name, role: u.role, active_tasks: active }
    }))

    const result = await callClaude(
      'You are a project management AI analyst. Respond ONLY with valid JSON.',
      `Analyse this project and provide insights.
Tasks: ${JSON.stringify(tasks.map(t => ({ title: t.title, status: t.status, priority: t.priority, due: t.dueDate, progress: t.progress })))}
Team workload: ${JSON.stringify(teamWorkload)}
Today: ${new Date().toISOString().slice(0, 10)}

Return JSON:
{
  "risk_level": "low|medium|high",
  "overdue_tasks": ["task title"],
  "blockers": ["blocker"],
  "recommendations": ["rec1", "rec2", "rec3"],
  "week_summary": "2-3 sentence summary",
  "completion_forecast": "estimated completion assessment"
}`
    )

    res.json({ insights: parseJSON(result) })
  } catch (err) {
    console.error('AI insights error:', err)
    res.status(500).json({ error: 'AI insights failed.' })
  }
}

// ============================================================
// ENDPOINT 3: AI Chat
// ============================================================
async function chat(req, res) {
  try {
    const { messages, project_id } = req.body
    if (!messages || messages.length === 0) return res.status(400).json({ error: 'Messages array is required.' })

    let context = `You are TaskAI, an intelligent project management assistant. Be concise and action-oriented.`

    if (project_id) {
      const pId = new mongoose.Types.ObjectId(project_id)
      const total = await Task.countDocuments({ projectId: pId })
      const inProgress = await Task.countDocuments({ projectId: pId, status: 'inprogress' })
      const done = await Task.countDocuments({ projectId: pId, status: 'done' })
      const overdue = await Task.countDocuments({ projectId: pId, dueDate: { $lt: new Date() }, status: { $ne: 'done' } })
      context += `\nProject stats: ${total} total tasks, ${inProgress} in progress, ${done} done, ${overdue} overdue.`
    }

    const model = genAI.getGenerativeModel({ model: MODEL, systemInstruction: context })
    const history = messages.slice(0, -1).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))
    const chatSession = model.startChat({ history })
    const result = await chatSession.sendMessage(messages[messages.length - 1].content)

    res.json({ reply: result.response.text() })
  } catch (err) {
    console.error('AI chat error:', err)
    res.status(500).json({ error: 'AI chat failed.' })
  }
}

// ============================================================
// ENDPOINT 4: Generate Subtasks
// ============================================================
async function generateSubtasks(req, res) {
  try {
    const { task_id, title, description } = req.body

    const result = await callClaude(
      'You are a project planning AI. Respond ONLY with a JSON array of strings.',
      `Break down this task into 4-6 specific, actionable subtasks.
Task: "${title}"
Description: "${description || 'No description'}"

Return a JSON array: ["Subtask 1", "Subtask 2", "Subtask 3"]
Each subtask should be completable in 1-4 hours.`
    )

    const subtaskTitles = parseJSON(result)

    let savedSubtasks = []
    if (task_id) {
      const task = await Task.findById(task_id)
      if (task) {
        subtaskTitles.forEach((t, i) => task.subtasks.push({ title: t, done: false, position: i }))
        await task.save()
        savedSubtasks = task.subtasks.slice(-subtaskTitles.length)
      }
    }

    res.json({ subtasks: savedSubtasks.length > 0 ? savedSubtasks : subtaskTitles })
  } catch (err) {
    console.error('AI subtasks error:', err)
    res.status(500).json({ error: 'Subtask generation failed.' })
  }
}

// ============================================================
// ENDPOINT 5: AI Task Distributor
// ============================================================
async function distributeTasks(req, res) {
  try {
    const { project_id } = req.body
    const pId = new mongoose.Types.ObjectId(project_id)

    const unassigned = await Task.find({ projectId: pId, assignees: { $size: 0 }, status: { $ne: 'done' } })
      .select('_id title priority tags')

    if (unassigned.length === 0) {
      return res.json({ message: 'All tasks are already assigned!', assignments: [] })
    }

    const project = await Project.findById(pId).populate('members', 'name role')
    const team = await Promise.all((project?.members || []).map(async (u) => {
      const active = await Task.countDocuments({ projectId: pId, assignees: u._id, status: { $ne: 'done' } })
      return { id: u._id, name: u.name, role: u.role, active_tasks: active }
    }))
    team.sort((a, b) => a.active_tasks - b.active_tasks)

    const result = await callClaude(
      'You are a resource allocation AI. Respond ONLY with valid JSON.',
      `Assign these unassigned tasks to team members based on their roles and workload.

Unassigned tasks: ${JSON.stringify(unassigned.map(t => ({ id: t._id, title: t.title, priority: t.priority, tags: t.tags })))}
Team (sorted by workload): ${JSON.stringify(team.map(m => ({ id: m.id, name: m.name, role: m.role, active_tasks: m.active_tasks })))}

Return JSON array: [{ "task_id": "objectId", "user_id": "objectId", "reason": "brief reason" }]`
    )

    const assignments = parseJSON(result)

    let applied = 0
    for (const a of assignments) {
      try {
        await Task.findByIdAndUpdate(a.task_id, { $addToSet: { assignees: a.user_id } })
        applied++
      } catch (_) { /* skip invalid */ }
    }

    res.json({ message: `✦ AI assigned ${applied} tasks to team members`, assignments })
  } catch (err) {
    console.error('AI distribute error:', err)
    res.status(500).json({ error: 'Task distribution failed.' })
  }
}

// ============================================================
// ENDPOINT 6: Document Analysis
// ============================================================
async function analyseDocument(req, res) {
  try {
    const { document_id, text_content, document_name } = req.body

    const result = await callClaude(
      'You are a document analysis AI. Respond ONLY with valid JSON.',
      `Analyse this project document and extract key information.
Document: "${document_name}"
Content: ${text_content?.slice(0, 4000) || 'No content provided'}

Return JSON:
{
  "summary": "2-3 sentence summary",
  "key_points": ["point 1", "point 2", "point 3"],
  "suggested_tasks": [{ "title": "task title", "priority": "high|medium|low" }],
  "document_type": "report|proposal|spec|minutes|other"
}`
    )

    const analysis = parseJSON(result)

    if (document_id) {
      await Document.findByIdAndUpdate(document_id, {
        analysed: true,
        aiSummary: analysis.summary,
        aiKeyPoints: analysis.key_points,
      })
    }

    res.json({ analysis })
  } catch (err) {
    console.error('AI document analysis error:', err)
    res.status(500).json({ error: 'Document analysis failed.' })
  }
}

module.exports = { createTaskFromNL, getInsights, chat, generateSubtasks, distributeTasks, analyseDocument }