// ============================================================
// src/utils/aiService.js
// All Claude AI API calls live here.
// Import this service in any component that needs AI features.
//
// HOW TO USE:
//   import { generateTaskFromDescription, getAIInsights } from '../utils/aiService'
//   const task = await generateTaskFromDescription("build login page")
//
// SETUP: Add your Anthropic API key to .env file:
//   VITE_ANTHROPIC_API_KEY=sk-ant-...
// ============================================================

// ---- Constants ----
const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL   = 'claude-sonnet-4-20250514'   // Best balance of speed + quality
const MAX_TOKENS = 1024

// Get API key from environment variable (.env file)
// Never hardcode API keys in source code!
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY

// ---- Core API call function ----
// This is the base function all others use
async function callClaude(systemPrompt, userMessage, maxTokens = MAX_TOKENS) {
  if (!API_KEY) {
    console.warn('No Anthropic API key found. Using mock responses.')
    return null   // Will fall back to mock responses below
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      // Required header for browser-side API calls
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Claude API error: ${err}`)
  }

  const data = await response.json()
  return data.content[0].text
}

// ---- FEATURE 1: Natural Language Task Creation ----
// User types: "Build login page with JWT auth by next Friday"
// AI returns: structured task object with title, desc, priority, etc.
export async function generateTaskFromDescription(description, teamMembers = []) {
  const teamNames = teamMembers.map(m => `${m.name} (${m.role})`).join(', ')

  const systemPrompt = `You are a project management AI. Convert task descriptions into structured JSON task objects.
Always respond with ONLY valid JSON, no markdown, no explanation.`

  const userMessage = `Convert this task description into a structured task JSON object.
Description: "${description}"
Team members available: ${teamNames || 'Not specified'}

Return JSON with these fields:
{
  "title": "clear concise task title (max 60 chars)",
  "desc": "detailed description (2-3 sentences)",
  "priority": "high|medium|low",
  "estimatedHours": number,
  "tags": ["tag1", "tag2"],
  "suggestedAssignee": "name from team or null",
  "subtasks": ["subtask 1", "subtask 2", "subtask 3"],
  "suggestedDueDays": number (days from today)
}`

  try {
    const result = await callClaude(systemPrompt, userMessage)
    if (!result) return getMockTask(description)

    const clean = result.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch (err) {
    console.error('Task generation error:', err)
    return getMockTask(description)
  }
}

// ---- FEATURE 2: Smart Prioritisation & Risk Detection ----
// Analyses all tasks and returns insights, risks, recommendations
export async function getAIInsights(tasks, team) {
  const taskSummary = tasks.map(t => ({
    title: t.title,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate,
    progress: t.progress,
    assignees: t.assignees?.length || 0,
  }))

  const systemPrompt = `You are a project management AI analyst. Analyse task data and provide actionable insights.
Respond with ONLY valid JSON.`

  const userMessage = `Analyse these project tasks and identify risks, bottlenecks, and recommendations.
Tasks: ${JSON.stringify(taskSummary)}
Team size: ${team.length}
Today: ${new Date().toISOString().slice(0, 10)}

Return JSON:
{
  "riskLevel": "low|medium|high",
  "overdueTasks": ["task title"],
  "blockers": ["blocker description"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "teamUtilization": {"memberId": workloadPercent},
  "weekSummary": "2-3 sentence project health summary"
}`

  try {
    const result = await callClaude(systemPrompt, userMessage, 800)
    if (!result) return getMockInsights(tasks)

    const clean = result.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch (err) {
    console.error('Insights error:', err)
    return getMockInsights(tasks)
  }
}

// ---- FEATURE 3: AI Chat Assistant (multi-turn conversation) ----
// Sends full conversation history to maintain context
export async function chatWithAI(conversation, tasks, team) {
  const context = `You are TaskAI, an intelligent project management assistant.
Current project stats:
- Total tasks: ${tasks.length}
- In progress: ${tasks.filter(t => t.status === 'inprogress').length}
- Done: ${tasks.filter(t => t.status === 'done').length}
- Overdue: ${tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length}
- Team size: ${team.length} members

Be concise, helpful, and action-oriented. Use bullet points for lists.
If asked to create/modify tasks, describe the action clearly.`

  if (!API_KEY) return getMockChatResponse(conversation[conversation.length - 1]?.content || '')

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: context,
      messages: conversation,  // Full history for multi-turn context
    }),
  })

  if (!response.ok) throw new Error('Chat API failed')
  const data = await response.json()
  return data.content[0].text
}

// ---- FEATURE 4: Auto Subtask Generation ----
// Given a task title + description, generates a checklist of subtasks
export async function generateSubtasks(taskTitle, taskDesc) {
  const systemPrompt = `You are a project planning AI. Break down tasks into actionable subtasks.
Respond with ONLY a JSON array of strings.`

  const userMessage = `Break down this task into 4-6 specific, actionable subtasks.
Task: "${taskTitle}"
Description: "${taskDesc}"

Return a JSON array like: ["Subtask 1", "Subtask 2", "Subtask 3"]
Each subtask should be specific and completable in 1-4 hours.`

  try {
    const result = await callClaude(systemPrompt, userMessage, 400)
    if (!result) return getMockSubtasks(taskTitle)

    const clean = result.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch (err) {
    console.error('Subtask generation error:', err)
    return getMockSubtasks(taskTitle)
  }
}

// ---- FEATURE 5: AI Task Distributor ----
// Given tasks and team members, suggests optimal assignment
export async function distributeTasksAI(tasks, team) {
  const unassigned = tasks.filter(t => !t.assignees || t.assignees.length === 0)
  const teamInfo = team.map(m => ({ id: m.id, name: m.name, role: m.role,
    currentTasks: tasks.filter(t => t.assignees?.includes(m.id) && t.status !== 'done').length
  }))

  const systemPrompt = `You are a team resource allocation AI. Assign tasks to team members based on their roles and current workload.
Respond with ONLY valid JSON.`

  const userMessage = `Assign these tasks to team members optimally.
Unassigned tasks: ${JSON.stringify(unassigned.map(t => ({ id: t.id, title: t.title, priority: t.priority, tags: t.tags })))}
Team: ${JSON.stringify(teamInfo)}

Return JSON array:
[{ "taskId": number, "assigneeId": number, "reason": "brief reason" }]`

  try {
    const result = await callClaude(systemPrompt, userMessage, 600)
    if (!result) return getMockDistribution(unassigned, team)

    const clean = result.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch (err) {
    console.error('Distribution error:', err)
    return getMockDistribution(unassigned, team)
  }
}

// ---- FEATURE 6: Document Analysis ----
// Analyses uploaded document text and extracts tasks/summaries
export async function analyseDocument(documentText, documentName) {
  const systemPrompt = `You are a document analysis AI for a project management system.
Respond with ONLY valid JSON.`

  const userMessage = `Analyse this document and extract key information.
Document: "${documentName}"
Content: ${documentText.slice(0, 3000)}

Return JSON:
{
  "summary": "2-3 sentence summary",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "suggestedTasks": [{ "title": "task", "priority": "high|medium|low" }],
  "documentType": "report|proposal|spec|other"
}`

  try {
    const result = await callClaude(systemPrompt, userMessage, 600)
    if (!result) return getMockDocAnalysis(documentName)

    const clean = result.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch (err) {
    console.error('Doc analysis error:', err)
    return getMockDocAnalysis(documentName)
  }
}


// ==============================================================
// MOCK RESPONSES — used when API key is not set (development/demo)
// These simulate realistic AI responses so the UI still works
// ==============================================================

function getMockTask(description) {
  return {
    title: description.slice(0, 60),
    desc: `Complete the following: ${description}. Ensure quality and timely delivery.`,
    priority: 'medium',
    estimatedHours: 4,
    tags: ['development'],
    suggestedAssignee: null,
    subtasks: ['Plan the implementation', 'Write the code', 'Test thoroughly', 'Document the work'],
    suggestedDueDays: 7,
  }
}

function getMockInsights(tasks) {
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done')
  return {
    riskLevel: overdue.length > 2 ? 'high' : overdue.length > 0 ? 'medium' : 'low',
    overdueTasks: overdue.map(t => t.title),
    blockers: ['API Integration blocking deployment', 'Review sign-off needed on 2 tasks'],
    recommendations: [
      'Prioritise the 2 overdue tasks immediately',
      'Assign User Testing to Priya given her current low workload',
      'Break down "Mobile Responsiveness" into smaller subtasks',
    ],
    weekSummary: 'Project is progressing well with 42% task completion. Two tasks are overdue and require immediate attention. Team utilisation is balanced with Jay having capacity for more work.',
  }
}

function getMockChatResponse(lastMessage) {
  const msg = lastMessage.toLowerCase()
  if (msg.includes('overdue'))    return '2 tasks are currently overdue:\n\n• **Claude API Integration** — due Dec 10 (High priority)\n• **Project Proposal Slide Deck** — due Dec 8 (in Review)\n\nI recommend finishing the API Integration first since it unblocks deployment.'
  if (msg.includes('summar'))     return 'Here\'s your project summary:\n\n• **12 total tasks** across 5 columns\n• **4 in progress**, 2 due this week\n• **42% completion rate**\n• Team of 5 — Jay has capacity for 1 more task\n\nOverall project health: **Medium risk** due to 2 overdue tasks.'
  if (msg.includes('priorit'))    return 'Recommended priority order for today:\n\n1. API Integration (overdue + blocks deployment)\n2. Slide Deck sign-off (overdue, quick win)\n3. Competitor Analysis (in review, due Dec 12)\n4. Database Schema (due Dec 18)\n\nWant me to auto-assign any of these?'
  if (msg.includes('assign') || msg.includes('distribut')) return 'Based on current workload:\n\n• **Jay Shah** has only 1 task — assign him User Auth Module\n• **Priya Nair** is free — ideal for AI-heavy tasks\n• **Meera** is at 60% capacity — can take 1 more task\n\nShall I auto-distribute the unassigned backlog tasks?'
  return 'I\'m your AI project assistant! I can help you:\n\n• **Analyse** task priorities and risks\n• **Generate** subtasks from descriptions\n• **Distribute** work across your team\n• **Summarise** project progress\n\nTry asking: "What\'s overdue?" or "Summarise the project"'
}

function getMockSubtasks(taskTitle) {
  return [
    `Research and plan approach for: ${taskTitle}`,
    'Set up development environment and dependencies',
    'Implement core functionality',
    'Write unit tests',
    'Review and refine implementation',
    'Update documentation',
  ]
}

function getMockDistribution(tasks, team) {
  return tasks.map((task, i) => ({
    taskId: task.id,
    assigneeId: team[i % team.length].id,
    reason: `Assigned based on role match and current workload balance`,
  }))
}

function getMockDocAnalysis(documentName) {
  return {
    summary: `${documentName} contains project-relevant content. Key sections cover objectives, methodology, and implementation details.`,
    keyPoints: [
      'Project scope is well-defined with clear deliverables',
      'Timeline appears feasible given team capacity',
      'Technical architecture aligns with chosen tech stack',
    ],
    suggestedTasks: [
      { title: 'Implement feedback from document review', priority: 'medium' },
      { title: 'Update project timeline based on findings', priority: 'high' },
    ],
    documentType: 'report',
  }
}
