// ============================================================
// src/middleware/validate.js — MongoDB version
// Input validation middleware using express-validator.
// ============================================================

const { body, param, validationResult } = require('express-validator')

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

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
  body('email').trim().notEmpty().isEmail().withMessage('Invalid email address').normalizeEmail(),
  body('password').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
]

const validateLogin = [
  body('email').trim().notEmpty().isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
]

const validateTask = [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 300 }),
  body('priority').optional().isIn(['high', 'medium', 'low']),
  body('status').optional().isIn(['backlog', 'todo', 'inprogress', 'review', 'done']),
  body('progress').optional().isInt({ min: 0, max: 100 }),
  body('due_date').optional({ nullable: true }).isISO8601(),
  validate,
]

// MongoDB uses ObjectId strings — validate as non-empty string
const validateId = [
  param('id').notEmpty().withMessage('Invalid ID'),
  validate,
]

const validateMessage = [
  body('text').trim().notEmpty().withMessage('Message text is required'),
  body('channel_id').notEmpty().withMessage('channel_id is required'),
  validate,
]

const validateProject = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 200 }),
  validate,
]

module.exports = { validateRegister, validateLogin, validateTask, validateId, validateMessage, validateProject, validate }
