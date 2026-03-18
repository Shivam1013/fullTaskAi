// ============================================================
// src/utils/socket.js — MongoDB version
// Real-time WebSocket layer using Socket.io.
// ============================================================

const jwt = require('jsonwebtoken')
const { User, Message, Channel, Task } = require('../config/db')

function initSocket(io) {

  // ---- JWT Authentication for Socket connections ----
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token
      if (!token) return next(new Error('Authentication required'))

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user    = await User.findById(decoded.userId).select('name avatar color status')
      if (!user) return next(new Error('User not found'))

      socket.user = { id: user._id, name: user.name, avatar: user.avatar, color: user.color }
      next()
    } catch (err) {
      next(new Error('Invalid token'))
    }
  })

  // ---- Connection handler ----
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.user.name} (${socket.id})`)

    // Update user status to online
    User.findByIdAndUpdate(socket.user.id, { status: 'online' }).catch(console.error)

    // ---- EVENT: Join project room ----
    socket.on('join_project', ({ project_id }) => {
      const room = `project_${project_id}`
      socket.join(room)
      console.log(`  ${socket.user.name} joined room: ${room}`)

      socket.to(room).emit('user_online', {
        user_id: socket.user.id,
        name:    socket.user.name,
        avatar:  socket.user.avatar,
        status:  'online',
      })
    })

    // ---- EVENT: Leave project room ----
    socket.on('leave_project', ({ project_id }) => {
      socket.leave(`project_${project_id}`)
    })

    // ---- EVENT: Send chat message ----
    socket.on('send_message', async ({ channel_id, text, type = 'text' }) => {
      try {
        if (!text?.trim()) return

        const msg = await Message.create({
          channelId: channel_id,
          senderId:  socket.user.id,
          text:      text.trim(),
          type,
        })

        const channel = await Channel.findById(channel_id).select('projectId')

        const fullMessage = {
          ...msg.toObject(),
          id:            msg._id,
          sender_name:   socket.user.name,
          sender_avatar: socket.user.avatar,
          sender_color:  socket.user.color,
        }

        const room = `project_${channel.projectId}`
        io.to(room).emit('new_message', fullMessage)

      } catch (err) {
        console.error('Socket send_message error:', err)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // ---- EVENT: Typing indicator ----
    socket.on('typing', ({ channel_id, project_id }) => {
      socket.to(`project_${project_id}`).emit('user_typing', {
        user_id:    socket.user.id,
        name:       socket.user.name,
        channel_id,
      })
    })

    socket.on('stop_typing', ({ channel_id, project_id }) => {
      socket.to(`project_${project_id}`).emit('user_stop_typing', {
        user_id: socket.user.id,
        channel_id,
      })
    })

    // ---- EVENT: Task moved (Kanban drag-drop) ----
    socket.on('task_moved', async ({ task_id, new_status, project_id }) => {
      try {
        await Task.findByIdAndUpdate(task_id, { status: new_status })

        io.to(`project_${project_id}`).emit('task_updated', {
          task_id,
          changes:  { status: new_status },
          moved_by: socket.user.name,
        })
      } catch (err) {
        console.error('Socket task_moved error:', err)
      }
    })

    // ---- EVENT: Task created ----
    socket.on('task_created', ({ task, project_id }) => {
      socket.to(`project_${project_id}`).emit('new_task', {
        task,
        created_by: socket.user.name,
      })
    })

    // ---- EVENT: Disconnect ----
    socket.on('disconnect', async (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.user.name} (${reason})`)

      setTimeout(async () => {
        const sockets       = await io.fetchSockets()
        const stillConnected = sockets.some(s => s.user?.id?.toString() === socket.user.id.toString())

        if (!stillConnected) {
          await User.findByIdAndUpdate(socket.user.id, { status: 'offline' }).catch(console.error)
          io.emit('user_offline', { user_id: socket.user.id })
        }
      }, 3000)
    })

  })

  console.log('✅ Socket.io initialized')
}

module.exports = initSocket
