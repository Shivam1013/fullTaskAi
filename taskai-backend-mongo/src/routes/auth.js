// ============================================================
// src/routes/auth.js — Upgraded version with refresh tokens
// ============================================================
const router    = require('express').Router()
const rateLimit = require('express-rate-limit')
const { body, validationResult } = require('express-validator')
const ctrl      = require('../controllers/authController')
const { authenticate } = require('../middleware/auth')

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      20,
  message:  { error: 'Too many attempts. Please try again in 15 minutes.' },
})

function validate(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(422).json({
      error:   'Validation failed',
      details: errors.array().map(e => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}

const registerRules = [
  body('name').trim().notEmpty().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 chars'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
]

const loginRules = [
  body('email').trim().isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
  validate,
]

router.post('/register', authLimiter, registerRules, ctrl.register)
router.post('/login',    authLimiter, loginRules,    ctrl.login)
router.post('/refresh',  ctrl.refresh)
router.post('/logout',   authenticate, ctrl.logout)
router.get ('/me',       authenticate, ctrl.getMe)
router.put ('/me',       authenticate, ctrl.updateMe)

module.exports = router
