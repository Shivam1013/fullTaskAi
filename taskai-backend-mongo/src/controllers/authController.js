// ============================================================
// src/controllers/authController.js — Upgraded version
// register / login / refresh / logout / me
// ============================================================
const User = require('../models/User')
const { generateTokens, verifyRefreshToken, hashToken, verifyTokenHash, createToken } = require('../services/tokenService')

const COOKIE_OPTS = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge:   7 * 24 * 60 * 60 * 1000,
}

function sendTokens(res, user, statusCode = 200) {
  const { accessToken, refreshToken } = generateTokens(user)

  res.cookie('accessToken',  accessToken,  { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 })
  res.cookie('refreshToken', refreshToken, COOKIE_OPTS)

  return res.status(statusCode).json({
    accessToken,
    refreshToken,
    token: accessToken,   // legacy field for existing frontend
    user:  user.toSafeObject ? user.toSafeObject() : {
      id:     user._id,
      name:   user.name,
      email:  user.email,
      role:   user.role,
      avatar: user.avatar,
      color:  user.color,
      status: user.status,
    },
  })
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const initials = name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    const colors   = ['#6c63ff','#3ecfcf','#ff6b75','#f5c842','#4ade80','#f97316']
    const color    = colors[Math.floor(Math.random() * colors.length)]

    const user = await User.create({
      name:           name.trim(),
      email,
      password,
      provider:       'local',
      role:           role || 'Member',
      avatar:         initials,
      avatarInitials: initials,
      avatarColor:    color,
      color,
    })

    return sendTokens(res, user, 201)
  } catch (err) {
    next(err)
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const valid = await user.comparePassword(password)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    await User.findByIdAndUpdate(user._id, { status: 'online' })
    user.status = 'online'

    return sendTokens(res, user)
  } catch (err) {
    next(err)
  }
}

// POST /api/auth/refresh
async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken

    if (!token) {
      return res.status(401).json({ error: 'Refresh token required.' })
    }

    let decoded
    try {
      decoded = verifyRefreshToken(token)
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token.' })
    }

    const user = await User.findById(decoded.userId)
    if (!user) return res.status(401).json({ error: 'User not found.' })

    // If user has stored refresh tokens, verify against them
    if (user.refreshTokens && user.refreshTokens.length > 0) {
      let tokenValid = false
      for (const stored of user.refreshTokens) {
        if (await verifyTokenHash(token, stored)) {
          tokenValid = true
          break
        }
      }
      if (!tokenValid) {
        await User.findByIdAndUpdate(user._id, { refreshTokens: [] })
        return res.status(401).json({ error: 'Refresh token reuse detected. Please log in again.' })
      }
    }

    const { accessToken, refreshToken: newRefresh } = generateTokens(user)
    const newHash = await hashToken(newRefresh)

    await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: newHash } })

    res.cookie('accessToken',  accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 })
    res.cookie('refreshToken', newRefresh,  COOKIE_OPTS)

    return res.json({
      accessToken,
      refreshToken: newRefresh,
      token: accessToken,
      user: user.toSafeObject ? user.toSafeObject() : user,
    })
  } catch (err) {
    next(err)
  }
}

// POST /api/auth/logout
async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken

    if (token && req.user) {
      const user = await User.findById(req.user.id || req.user._id)
      if (user && user.refreshTokens?.length > 0) {
        const remaining = []
        for (const stored of user.refreshTokens) {
          if (!(await verifyTokenHash(token, stored))) {
            remaining.push(stored)
          }
        }
        await User.findByIdAndUpdate(user._id, { refreshTokens: remaining, status: 'offline' })
      }
    } else if (req.user) {
      await User.findByIdAndUpdate(req.user.id || req.user._id, { status: 'offline' })
    }

    res.clearCookie('accessToken')
    res.clearCookie('refreshToken')
    return res.json({ message: 'Logged out successfully.' })
  } catch (err) {
    next(err)
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id || req.user._id)
      .select('-password -passwordHash -refreshTokens')
    if (!user) return res.status(404).json({ error: 'User not found.' })
    return res.json({ user: user.toSafeObject ? user.toSafeObject() : user })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch profile.' })
  }
}

// PUT /api/auth/me
async function updateMe(req, res) {
  try {
    const { name, role, status, color } = req.body
    const updates = {}
    if (name   !== undefined) updates.name   = name
    if (role   !== undefined) updates.role   = role
    if (status !== undefined) updates.status = status
    if (color  !== undefined) { updates.color = color; updates.avatarColor = color }

    const user = await User.findByIdAndUpdate(
      req.user.id || req.user._id,
      updates,
      { new: true }
    ).select('-password -passwordHash -refreshTokens')

    return res.json({ user: user.toSafeObject ? user.toSafeObject() : user })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile.' })
  }
}

module.exports = { register, login, refresh, logout, getMe, updateMe, sendTokens }
