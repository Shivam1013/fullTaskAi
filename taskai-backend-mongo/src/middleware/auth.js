// ============================================================
// src/middleware/auth.js — Upgraded version
// Works with both old JWT_SECRET and new access/refresh tokens
// ============================================================
const { verifyAccessToken, createToken } = require('../services/tokenService')
const User = require('../models/User')

// Main authentication middleware
async function authenticate(req, res, next) {
  try {
    let token = null

    // Try Authorization header first
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    }
    // Fallback: httpOnly cookie
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken
    }

    if (!token) {
      return res.status(401).json({ error: 'No token provided. Please log in.' })
    }

    const decoded = verifyAccessToken(token)
    const user    = await User.findById(decoded.userId).select('-password -passwordHash -refreshTokens')
    if (!user) return res.status(401).json({ error: 'User no longer exists.' })

    req.user = { id: user._id, ...user.toObject() }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.', code: 'TOKEN_EXPIRED' })
    }
    return res.status(401).json({ error: 'Invalid token. Please log in again.' })
  }
}

// Optional auth — attaches user if token valid, doesn't block if missing
async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ') && !req.cookies?.accessToken) {
    req.user = null
    return next()
  }
  return authenticate(req, res, next)
}

// Role-based access control
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated.' })
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied. Required role: ${roles.join(' or ')}` })
    }
    next()
  }
}

module.exports = { authenticate, optionalAuth, authorizeRoles, createToken }
