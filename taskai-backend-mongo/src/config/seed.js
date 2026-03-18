// ============================================================
// src/config/seed.js
// Populates MongoDB with realistic sample data.
// Run with: npm run db:seed
// ============================================================

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })
const bcrypt = require('bcryptjs')
const { connectDB, User, Project, Task, Channel, Message } = require('./db')

async function seed() {
  console.log('🌱 Seeding MongoDB with sample data...')
  await connectDB()

  const mongoose = require('mongoose')

  try {
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Channel.deleteMany({}),
      Message.deleteMany({}),
    ])
    console.log('  ✓ Cleared existing data')

    // ---- 1. Create users ----
    const passwordHash = await bcrypt.hash('password123', 12)

    const users = await User.insertMany([
      { name: 'Admin User',   email: 'admin@taskai.com', password: 'password123', role: 'Admin',      avatar: 'AD', avatarColor: '#3b82f6', status: 'online' },
      { name: 'Aryan Kumar',  email: 'aryan@taskai.com',  password: 'password123', role: 'Team Lead',      avatar: 'AK', avatarColor: '#3b82f6', status: 'online'  },
      { name: 'Meera Rathi',  email: 'meera@taskai.com',  password: 'password123', role: 'Frontend Dev',   avatar: 'MR', avatarColor: '#0891b2', status: 'online'  },
      { name: 'Jay Shah',     email: 'jay@taskai.com',    password: 'password123', role: 'Backend Dev',    avatar: 'JS', avatarColor: '#dc2626', status: 'away'    },
      { name: 'Priya Nair',   email: 'priya@taskai.com',  password: 'password123', role: 'AI/ML Engineer', avatar: 'PN', avatarColor: '#d97706', status: 'offline' },
      { name: 'Rahul Desai',  email: 'rahul@taskai.com',  password: 'password123', role: 'UI/UX Designer', avatar: 'RD', avatarColor: '#059669', status: 'online'  },
    ])
    console.log(`  ✓ ${users.length} users created`)

    const [admin, aryan, meera, jay, priya, rahul] = users

    // ---- 2. Create project ----
    const project = await Project.create({
      name:        'Final Year Project',
      description: 'AI-powered task management system using React and Claude API',
      color:       '#3b82f6',
      ownerId:     aryan._id,
      members:     users.map(u => u._id),
      dueDate:     new Date('2025-05-31'),
    })
    console.log('  ✓ Project created')

    // ---- 3. Create tasks ----
    const taskDefs = [
      { title: 'Literature Review — AI Systems',      description: 'Survey 20 papers on AI-assisted project management.',     priority: 'high',   status: 'inprogress', progress: 65,  dueDate: '2024-12-15', tags: ['research','ai'],       aiGenerated: true,  assignees: [aryan._id, meera._id],
        subtasks: [{ title: 'Collect 20 research papers', done: true }, { title: 'Summarize key findings', done: true }, { title: 'Write comparison matrix', done: false }, { title: 'Draft literature section', done: false }] },
      { title: 'Database Schema Design',              description: 'Design normalized schema for tasks, users, projects.',    priority: 'medium', status: 'inprogress', progress: 40,  dueDate: '2024-12-18', tags: ['backend','database'],   aiGenerated: false, assignees: [jay._id],
        subtasks: [{ title: 'Define entities', done: true }, { title: 'Draw ERD diagram', done: false }, { title: 'Write migrations', done: false }] },
      { title: 'Claude API Integration',              description: 'Integrate Anthropic Claude for smart suggestions.',       priority: 'high',   status: 'inprogress', progress: 80,  dueDate: '2024-12-10', tags: ['ai','backend','api'],   aiGenerated: true,  assignees: [aryan._id, priya._id],
        subtasks: [{ title: 'Setup API client', done: true }, { title: 'Task generation endpoint', done: true }, { title: 'Chat streaming', done: true }, { title: 'Document analysis', done: false }] },
      { title: 'UI/UX Wireframes v2',                 description: 'Create high-fidelity Figma wireframes for all 8 screens.',priority: 'medium', status: 'inprogress', progress: 30,  dueDate: '2024-12-20', tags: ['design','frontend'],    aiGenerated: false, assignees: [rahul._id],
        subtasks: [{ title: 'Dashboard wireframe', done: true }, { title: 'Board view wireframe', done: false }, { title: 'Team page wireframe', done: false }, { title: 'Mobile wireframes', done: false }] },
      { title: 'User Authentication Module',          description: 'Build JWT-based auth with login, register, reset.',       priority: 'high',   status: 'todo',       progress: 0,   dueDate: '2024-12-22', tags: ['backend','security'],   aiGenerated: false, assignees: [jay._id],              subtasks: [] },
      { title: 'Write Abstract & Introduction',       description: 'Draft the abstract (300w) and introduction (2000w).',     priority: 'medium', status: 'todo',       progress: 0,   dueDate: '2024-12-28', tags: ['writing','report'],     aiGenerated: true,  assignees: [aryan._id],            subtasks: [] },
      { title: 'Deployment Setup — Vercel + Railway', description: 'Configure CI/CD pipeline and production environment.',    priority: 'low',    status: 'todo',       progress: 0,   dueDate: '2025-01-05', tags: ['devops'],               aiGenerated: false, assignees: [jay._id, meera._id],   subtasks: [] },
      { title: 'Project Proposal Slide Deck',         description: '20-slide presentation for supervisor review.',            priority: 'high',   status: 'review',     progress: 95,  dueDate: '2024-12-08', tags: ['presentation'],         aiGenerated: false, assignees: [aryan._id, rahul._id], subtasks: [] },
      { title: 'Competitor Analysis',                 description: 'Analyse Notion, Asana, Monday.com vs our product.',      priority: 'medium', status: 'review',     progress: 90,  dueDate: '2024-12-12', tags: ['research'],             aiGenerated: true,  assignees: [meera._id],            subtasks: [] },
      { title: 'Initial Prototype',                   description: 'Working clickable prototype in React.',                   priority: 'high',   status: 'done',       progress: 100, dueDate: '2024-11-30', tags: ['frontend'],             aiGenerated: false, assignees: [aryan._id, meera._id, rahul._id], subtasks: [] },
      { title: 'Tech Stack Decision',                 description: 'Finalise React + Node + MongoDB + Anthropic.',            priority: 'medium', status: 'done',       progress: 100, dueDate: '2024-11-20', tags: ['planning'],             aiGenerated: false, assignees: [aryan._id],            subtasks: [] },
      { title: 'Define MVP Features',                 description: 'Agree on 10 core features for the MVP scope.',            priority: 'high',   status: 'done',       progress: 100, dueDate: '2024-11-18', tags: ['planning'],             aiGenerated: false, assignees: [aryan._id, jay._id],   subtasks: [] },
      { title: 'Performance Benchmarking',            description: 'Load test API with 500 concurrent users.',                priority: 'low',    status: 'backlog',    progress: 0,   dueDate: '2025-01-10', tags: ['testing'],              aiGenerated: false, assignees: [jay._id],              subtasks: [] },
      { title: 'User Testing Sessions',               description: 'Conduct 5 usability tests with target users.',            priority: 'high',   status: 'backlog',    progress: 0,   dueDate: '2025-01-15', tags: ['ux','research'],        aiGenerated: true,  assignees: [aryan._id, rahul._id], subtasks: [] },
      { title: 'Mobile Responsiveness',               description: 'Make all pages work on mobile (320px–768px).',            priority: 'medium', status: 'backlog',    progress: 0,   dueDate: '2025-01-08', tags: ['frontend','design'],    aiGenerated: false, assignees: [meera._id, rahul._id], subtasks: [] },
    ]

    for (const t of taskDefs) {
      await Task.create({ ...t, projectId: project._id, createdBy: aryan._id, dueDate: new Date(t.dueDate) })
    }
    console.log(`  ✓ ${taskDefs.length} tasks created`)

    // ---- 4. Create channels ----
    const generalChannel = await Channel.create({ name: 'general',    description: 'Team-wide announcements',      type: 'channel', projectId: project._id })
    const aiChannel      = await Channel.create({ name: 'ai-updates', description: 'AI-generated project insights', type: 'channel', projectId: project._id })

    // ---- 5. Seed messages ----
    const generalMessages = [
      { senderId: meera._id,  text: 'Hey team! UI wireframes v2 are 30% done 🎨' },
      { senderId: aryan._id,  text: 'Great Meera! Can you share the Figma link when ready?' },
      { senderId: jay._id,    text: 'Database schema PR is up for review — please check when you get a chance.' },
      { senderId: priya._id,  text: 'Claude API integration is almost done. Just document analysis left.' },
      { senderId: rahul._id,  text: 'Quick design question — what colour palette are we finalising?' },
      { senderId: aryan._id,  text: 'Going with the navy theme — #0d1117 base with #3b82f6 accent. Check the Figma file.' },
    ]
    for (const m of generalMessages) {
      await Message.create({ channelId: generalChannel._id, ...m, type: 'text' })
    }
    await Message.create({
      channelId: aiChannel._id,
      senderId:  null,
      text:      'Good morning team! AI analysis complete:\n• "Claude API Integration" is 80% done and overdue — assign extra resource?\n• Jay has 1 task, capacity available.\n• 2 tasks need review sign-off before end of week.',
      type:      'ai',
    })
    console.log('  ✓ Channels and messages created')

    console.log('\n✅ MongoDB seeded successfully!')
    console.log('   Login with: aryan@taskai.com / password123\n')
    console.log('   Open MongoDB Compass and connect to:')
    console.log(`   ${process.env.MONGODB_URI || 'mongodb://localhost:27017/taskai'}\n`)

  } catch (err) {
    console.error('❌ Seed failed:', err.message)
    throw err
  } finally {
    await mongoose.connection.close()
  }
}

seed().catch(err => { console.error(err); process.exit(1) })
