// ============================================================
// src/server.js — MongoDB version with upgraded auth
// ============================================================

require('dotenv').config()

const express      = require('express')
const http         = require('http')
const { Server }   = require('socket.io')
const cors         = require('cors')
const helmet       = require('helmet')
const morgan       = require('morgan')
const rateLimit    = require('express-rate-limit')
const cookieParser = require('cookie-parser')
const path         = require('path')

// ---- Connect to MongoDB ----
const { connectDB } = require('./config/db')
connectDB()

// ---- Import route files ----
const authRoutes      = require('./routes/auth')
const taskRoutes      = require('./routes/tasks')
const teamRoutes      = require('./routes/team')
const projectRoutes   = require('./routes/projects')
const messageRoutes   = require('./routes/messages')
const documentRoutes  = require('./routes/documents')
const aiRoutes        = require('./routes/ai')
const analyticsRoutes = require('./routes/analytics')

const initSocket = require('./utils/socket')

const app    = express()
const server = http.createServer(app)

// ============================================================
// MIDDLEWARE
// ============================================================

app.use(helmet({ contentSecurityPolicy: false }))

app.use(cors({
  origin:      process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      200,
  message:  { error: 'Too many requests. Please try again later.' },
})
app.use('/api/', globalLimiter)

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      20,
  message:  { error: 'Too many auth attempts. Please try again in 15 minutes.' },
})
app.use('/api/auth/', authLimiter)

// ============================================================
// ROUTES
// ============================================================

app.use('/api/auth',      authRoutes)
app.use('/api/tasks',     taskRoutes)
app.use('/api/team',      teamRoutes)
app.use('/api/projects',  projectRoutes)
app.use('/api/messages',  messageRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/ai',        aiRoutes)
app.use('/api/analytics', analyticsRoutes)

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose')
  res.json({
    status:    'ok',
    timestamp: new Date().toISOString(),
    env:       process.env.NODE_ENV,
    db:        mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` })
})

app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.stack || err.message)
  const isDev = process.env.NODE_ENV !== 'production'

  if (err.name === 'ValidationError') {
    return res.status(422).json({ error: 'Validation failed', details: Object.values(err.errors).map(e => e.message) })
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Email already exists.' })
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(isDev && { stack: err.stack }),
  })
})

// ============================================================
// SOCKET.IO
// ============================================================
const io = new Server(server, {
  cors: {
    origin:  process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
})

initSocket(io)

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`
  ✦ TaskAI Backend running
  ─────────────────────────────
  🌐 API:    http://localhost:${PORT}/api
  💬 Socket: ws://localhost:${PORT}
  🔧 Mode:   ${process.env.NODE_ENV || 'development'}
  🍃 DB:     MongoDB (Mongoose)
  🔐 Auth:   JWT + Refresh Tokens
  ─────────────────────────────
  `)
})

module.exports = { app, server }
