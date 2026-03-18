// ============================================================
// src/config/db.js
// MongoDB connection using Mongoose.
// ============================================================

const mongoose = require('mongoose')
const User = require('../models/User')

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskai'
    await mongoose.connect(uri)
    console.log('✅ MongoDB connected successfully')
    console.log(`   Database: ${mongoose.connection.name}`)
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message)
    console.error('   Check your MONGODB_URI in .env')
    process.exit(1)
  }
}

mongoose.connection.on('disconnected', () => console.warn('⚠ MongoDB disconnected'))
mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message))

const { Schema, model, Types } = mongoose

// ---- Project ----
const projectSchema = new Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String },
  color:       { type: String, default: '#6c63ff' },
  ownerId:     { type: Types.ObjectId, ref: 'User' },
  members:     [{ type: Types.ObjectId, ref: 'User' }],
  dueDate:     { type: Date },
}, { timestamps: true })

// ---- Subtask (embedded in Task) ----
const subtaskSchema = new Schema({
  title:    { type: String, required: true },
  done:     { type: Boolean, default: false },
  position: { type: Number, default: 0 },
}, { timestamps: { createdAt: true, updatedAt: false } })

// ---- Comment (embedded in Task) ----
const commentSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User' },
  text:   { type: String, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } })

// ---- Task ----
const taskSchema = new Schema({
  title:        { type: String, required: true, trim: true },
  description:  { type: String },
  priority:     { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  status:       { type: String, enum: ['backlog', 'todo', 'inprogress', 'review', 'done'], default: 'todo' },
  progress:     { type: Number, default: 0, min: 0, max: 100 },
  dueDate:      { type: Date },
  projectId:    { type: Types.ObjectId, ref: 'Project', required: true },
  createdBy:    { type: Types.ObjectId, ref: 'User' },
  assignees:    [{ type: Types.ObjectId, ref: 'User' }],
  aiGenerated:  { type: Boolean, default: false },
  tags:         [{ type: String }],
  position:     { type: Number, default: 0 },
  subtasks:     [subtaskSchema],
  comments:     [commentSchema],
}, { timestamps: true })

taskSchema.index({ projectId: 1 })
taskSchema.index({ status: 1 })
taskSchema.index({ priority: 1 })

// ---- Channel ----
const channelSchema = new Schema({
  name:        { type: String, required: true },
  description: { type: String },
  type:        { type: String, enum: ['channel', 'dm'], default: 'channel' },
  projectId:   { type: Types.ObjectId, ref: 'Project' },
}, { timestamps: true })

// ---- Message ----
const messageSchema = new Schema({
  channelId: { type: Types.ObjectId, ref: 'Channel', required: true },
  senderId:  { type: Types.ObjectId, ref: 'User' },
  text:      { type: String, required: true },
  type:      { type: String, enum: ['text', 'ai', 'system', 'file'], default: 'text' },
  metadata:  { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true })

messageSchema.index({ channelId: 1 })

// ---- Document ----
const documentSchema = new Schema({
  name:         { type: String, required: true },
  originalName: { type: String, required: true },
  filePath:     { type: String, required: true },
  fileSize:     { type: Number },
  mimeType:     { type: String },
  type:         { type: String, default: 'other' },
  projectId:    { type: Types.ObjectId, ref: 'Project' },
  uploadedBy:   { type: Types.ObjectId, ref: 'User' },
  analysed:     { type: Boolean, default: false },
  aiSummary:    { type: String },
  aiKeyPoints:  [{ type: String }],
}, { timestamps: true })

// ---- Notification ----
const notificationSchema = new Schema({
  userId:   { type: Types.ObjectId, ref: 'User', required: true },
  type:     { type: String, required: true },
  title:    { type: String, required: true },
  body:     { type: String },
  read:     { type: Boolean, default: false },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true })

notificationSchema.index({ userId: 1 })

const Project      = model('Project',      projectSchema)
const Task         = model('Task',         taskSchema)
const Channel      = model('Channel',      channelSchema)
const Message      = model('Message',      messageSchema)
const Document     = model('Document',     documentSchema)
const Notification = model('Notification', notificationSchema)

module.exports = { connectDB, User, Project, Task, Channel, Message, Document, Notification }
