// ============================================================
// src/models/User.js
// Drop-in replacement — works with existing TaskAI + new auth
// ============================================================
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true, maxlength: 100 },
  email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:       { type: String, minlength: 6 },       // null for Google users
  passwordHash:   { type: String },                      // legacy field kept for compatibility
  provider:       { type: String, enum: ['local', 'google'], default: 'local' },
  googleId:       { type: String, sparse: true },
  role:           { type: String, default: 'Member' },
  avatar:         { type: String, default: 'U' },
  avatarInitials: { type: String, default: 'U' },
  avatarColor:    { type: String, default: '#6c63ff' },
  color:          { type: String, default: '#6c63ff' },  // legacy field kept for compatibility
  status:         { type: String, enum: ['online', 'away', 'offline'], default: 'offline' },
  refreshTokens:  [{ type: String }],
}, { timestamps: true })

// Auto-hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Compare plain password with hash
userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password || this.passwordHash || '')
}

// Safe public object
userSchema.methods.toSafeObject = function() {
  return {
    id:             this._id,
    name:           this.name,
    email:          this.email,
    provider:       this.provider,
    role:           this.role,
    avatar:         this.avatar || this.avatarInitials,
    avatarInitials: this.avatarInitials || this.avatar,
    avatarColor:    this.avatarColor || this.color,
    color:          this.color || this.avatarColor,
    status:         this.status,
    createdAt:      this.createdAt,
  }
}

module.exports = mongoose.model('User', userSchema)
