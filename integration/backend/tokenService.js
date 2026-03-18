// ============================================================
// src/services/tokenService.js
// Access tokens (15min) + Refresh tokens (7d)
// ============================================================
const jwt    = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  || process.env.JWT_SECRET || 'access-secret-change-me'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'refresh-secret-change-me'

function signAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' })
}

function signRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' })
}

function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET)
}

function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET)
}

function generateTokens(user) {
  const payload = { userId: user._id, role: user.role }
  return {
    accessToken:  signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  }
}

async function hashToken(token) {
  return bcrypt.hash(token, 8)
}

async function verifyTokenHash(plain, hash) {
  return bcrypt.compare(plain, hash)
}

// Legacy: single token for existing routes
function createToken(userId) {
  return jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: '7d' })
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateTokens,
  hashToken,
  verifyTokenHash,
  createToken,
}
